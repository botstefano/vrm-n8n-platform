import React, { useRef, useState } from 'react';
import { Bot, MessageCircle, Mic, Send, Volume2, X } from 'lucide-react';
import { apiRequest } from '../services/api';

type Language = 'es' | 'en';
type ChatMessage = { id: number; role: 'user' | 'assistant'; text: string };

const ENGINE_URL = ((import.meta.env.VITE_PYTHON_ENGINE_URL as string | undefined) || '').replace(/\/$/, '');

function localAnswer(question: string, language: Language): string {
  const q = question.toLowerCase();
  if (language === 'en') {
    if (/risk|score|scorecard|rating/.test(q)) return 'The vendor scorecard starts at 100 points and applies severity deductions, adjusted by criticality and finding status. Review the scorecard in Vendors and verify each finding before changing its status.';
    if (/cve|finding|vulnerab/.test(q)) return 'Findings consolidate vulnerability and security evidence by vendor. Check the source, CVE reference, severity, status and evidence before attributing a vulnerability to a supplier.';
    if (/audit|log|history/.test(q)) return 'The Audit section records system actions, the acting account, affected entity and event details. Use its search and JSON export to review activity.';
    if (/workflow|n8n|automation/.test(q)) return 'The Workflows section lists WF-00 through WF-10. A manual run is only confirmed after the configured n8n webhook accepts the request and reports its result.';
    return 'I can help you navigate the VRM dashboard, vendors, findings, assessments, alerts, workflows and audit history. Ask a question about one of those areas.';
  }
  if (/riesgo|scorecard|puntuaci|puntaje/.test(q)) return 'La scorecard del proveedor comienza en 100 puntos y aplica descuentos por severidad, ajustados por criticidad y estado del hallazgo. Revisa la puntuación en Proveedores y verifica cada hallazgo antes de cambiar su estado.';
  if (/cve|hallazgo|vulnerab/.test(q)) return 'Los hallazgos reúnen evidencia de seguridad por proveedor. Verifica la fuente, referencia CVE, severidad, estado y evidencia antes de atribuir una vulnerabilidad a un tercero.';
  if (/auditor|bitácora|bitacora|registro/.test(q)) return 'La sección Auditoría registra acciones del sistema, cuenta responsable, entidad afectada y detalles del evento. Puedes filtrar los registros y exportarlos en JSON.';
  if (/workflow|n8n|automatiz/.test(q)) return 'La sección Automatización muestra los workflows WF-00 a WF-10. Una ejecución manual solo se confirma cuando el webhook configurado en n8n acepta la solicitud y comunica su resultado.';
  return 'Puedo ayudarte a navegar por el tablero VRM, proveedores, hallazgos, evaluaciones, alertas, workflows y auditoría. Pregúntame por cualquiera de esos módulos.';
}

export const ChatAssistant: React.FC<{ language: Language }> = ({ language }) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, role: 'assistant', text: language === 'es' ? 'Hola. Soy el asistente VRM. Puedes escribirme o usar el micrófono para consultar sobre el sistema.' : 'Hello. I am the VRM assistant. Type or use the microphone to ask about the system.' }
  ]);
  const recognitionRef = useRef<any>(null);
  const nextId = useRef(2);

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'es' ? 'es-PE' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const send = async () => {
    const question = input.trim();
    if (!question || busy) return;
    setInput('');
    const userMessage: ChatMessage = { id: nextId.current++, role: 'user', text: question };
    setMessages((items) => [...items, userMessage]);
    setBusy(true);
    let answer = localAnswer(question, language);
    try {
      if (ENGINE_URL) {
        const response = await fetch(ENGINE_URL + '/api/v1/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: question, language })
        });
        if (response.ok) {
          const payload = await response.json();
          if (typeof payload.answer === 'string' && payload.answer.trim()) answer = payload.answer;
        }
      }
    } catch {
      // Keep the local guidance available when the Python engine is sleeping or offline.
    }
    setMessages((items) => [...items, { id: nextId.current++, role: 'assistant', text: answer }]);
    void apiRequest('/api/audit', {
      method: 'POST',
      body: { action: 'assistant_message', entity: 'system', entity_id: 'vrm_assistant', details: { language, channel: 'text_or_voice' } }
    }).catch(() => undefined);
    setBusy(false);
    speak(answer);
  };

  const startListening = () => {
    const speechWindow = window as any;
    const SpeechRecognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages((items) => [...items, { id: nextId.current++, role: 'assistant', text: language === 'es' ? 'Tu navegador no ofrece reconocimiento de voz. Puedes escribir tu consulta.' : 'Your browser does not support speech recognition. You can type your question instead.' }]);
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'es' ? 'es-PE' : 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setInput((current) => (current ? current + ' ' : '') + transcript);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-cyan-950/40 hover:bg-cyan-500"
        aria-label={language === 'es' ? 'Abrir asistente VRM' : 'Open VRM assistant'}
      >
        <MessageCircle className="h-4 w-4" />
        <span>{language === 'es' ? 'Asistente VRM' : 'VRM Assistant'}</span>
      </button>
      {open && (
        <section className="fixed bottom-20 right-5 z-50 flex h-[min(620px,75vh)] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
          <header className="flex items-center justify-between border-b border-slate-700 bg-slate-950 px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white"><Bot className="h-4 w-4 text-cyan-400" />{language === 'es' ? 'Asistente VRM' : 'VRM Assistant'}</div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label={language === 'es' ? 'Cerrar' : 'Close'}><X className="h-4 w-4" /></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={message.role === 'user' ? 'ml-8 rounded-xl bg-cyan-900/50 p-3 text-sm text-cyan-50' : 'mr-8 rounded-xl bg-slate-800 p-3 text-sm text-slate-100'}>
                {message.text}
                {message.role === 'assistant' && <button type="button" onClick={() => speak(message.text)} className="ml-2 inline-flex text-cyan-300" title={language === 'es' ? 'Escuchar respuesta' : 'Listen to response'}><Volume2 className="h-3.5 w-3.5" /></button>}
              </div>
            ))}
            {busy && <p className="text-xs text-slate-400">{language === 'es' ? 'Preparando respuesta…' : 'Preparing answer…'}</p>}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); void send(); }} className="flex items-center gap-2 border-t border-slate-700 p-3">
            <button type="button" onClick={startListening} className={listening ? 'rounded-lg bg-rose-600 p-2 text-white' : 'rounded-lg bg-slate-800 p-2 text-slate-200 hover:bg-slate-700'} title={language === 'es' ? 'Dictar consulta' : 'Speak a question'}><Mic className="h-4 w-4" /></button>
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder={language === 'es' ? 'Escribe tu consulta…' : 'Type your question…'} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500" />
            <button type="submit" disabled={!input.trim() || busy} className="rounded-lg bg-cyan-600 p-2 text-white disabled:opacity-40" aria-label={language === 'es' ? 'Enviar' : 'Send'}><Send className="h-4 w-4" /></button>
          </form>
        </section>
      )}
    </>
  );
};
