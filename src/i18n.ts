const phrases: Record<string, string> = {
  "Resumen Ejecutivo": "Executive Dashboard",
  "Proveedores": "Vendors",
  "Hallazgos & CVEs": "Findings & CVEs",
  "Automatización n8n (11)": "n8n Automation (11)",
  "Evaluaciones": "Assessments",
  "Centro de Alertas": "Alert Center",
  "Salud de Jobs": "Job Health",
  "Auditoría & Limpieza": "Audit & Cleanup",
  "Ejecutar Escaneos": "Run Scans",
  "Cerrar sesión": "Sign out",
  "Automatización Continua de Riesgo de Proveedores": "Continuous Third-Party Risk Management",
  "Pistas de Auditoría & Motor de Limpieza (WF-10)": "Audit Trail & Cleanup Engine (WF-10)",
  "Trazabilidad inmutable de acciones, resolución de hallazgos vencidos y archivado regulatorio SOC 2 / ISO": "Immutable action traceability, overdue finding resolution, and SOC 2 / ISO audit archiving",
  "Exportar JSON": "Export JSON",
  "Ejecutar WF-10 Limpieza": "Run WF-10 Cleanup",
  "Solicitud de WF-10 aceptada": "WF-10 request accepted",
  "n8n recibió la solicitud. Los cambios aparecerán en auditoría cuando el workflow termine.": "n8n received the request. Changes will appear in the audit log when the workflow finishes.",
  "Cerrar": "Close",
  "audit_log Activo": "Active audit_log",
  "audit_log_archive": "Archived audit_log",
  "Filtrar por acción o actor...": "Filter by action or actor...",
  "Timestamp": "Timestamp",
  "Actor": "Actor",
  "Acción": "Action",
  "Entidad": "Entity",
  "ID Entidad": "Entity ID",
  "Detalles": "Details",
  "No hay registros de auditoría en esta vista.": "There are no audit records in this view.",
  "Comprobando sesión…": "Checking session…",
  "Conectando con Supabase…": "Connecting to Supabase…",
  "No se pudo cargar VRM": "Could not load VRM",
  "Error al guardar cambios": "Error saving changes",
  "Rol:": "Role:",
  "Ejecutar Escaneos": "Run Scans",
  "Ver proveedores": "View vendors",
  "Ver hallazgos": "View findings",
  "Guardar": "Save",
  "Cancelar": "Cancel",
  "Eliminar": "Delete",
  "Editar": "Edit",
  "Buscar": "Search",
  "Filtrar": "Filter",
  "Todos": "All",
  "Todo": "All",
  "Activo": "Active",
  "Activa": "Active",
  "Inactivo": "Inactive",
  "Pendiente": "Pending",
  "Completado": "Completed",
  "Completada": "Completed",
  "En progreso": "In progress",
  "Abierto": "Open",
  "Abierta": "Open",
  "Cerrado": "Closed",
  "Cerrada": "Closed",
  "Crítico": "Critical",
  "Crítica": "Critical",
  "Alto": "High",
  "Alta": "High",
  "Medio": "Medium",
  "Media": "Medium",
  "Bajo": "Low",
  "Baja": "Low",
  "Riesgo": "Risk",
  "Proveedor": "Vendor",
  "Tecnología": "Technology",
  "Hallazgo": "Finding",
  "Hallazgos": "Findings",
  "Evaluación": "Assessment",
  "Alerta": "Alert",
  "Alertas": "Alerts",
  "Estado": "Status",
  "Fecha": "Date",
  "Nombre": "Name",
  "Descripción": "Description",
  "Categoría": "Category",
  "Criticidad": "Criticality",
  "Puntuación": "Score",
  "Puntaje": "Score",
  "Frecuencia": "Frequency",
  "Última ejecución": "Last execution",
  "Sin datos": "No data",
  "No disponible": "Unavailable",
  "Cargando...": "Loading...",
  "Cargando…": "Loading…",
  "Ver detalles": "View details",
  "Volver": "Back",
  "Exportar": "Export",
  "Importar": "Import",
  "Sistema": "System",
  "Administración": "Administration",
  "Usuario": "User",
  "Usuarios": "Users",
  "Auditoría": "Audit",
  "Limpieza": "Cleanup"
};

const words: Record<string, string> = {
  "proveedores": "vendors",
  "proveedor": "vendor",
  "hallazgos": "findings",
  "hallazgo": "finding",
  "evaluaciones": "assessments",
  "evaluación": "assessment",
  "evaluacion": "assessment",
  "alertas": "alerts",
  "alerta": "alert",
  "riesgo": "risk",
  "riesgos": "risks",
  "criticidad": "criticality",
  "puntuación": "score",
  "puntaje": "score",
  "estado": "status",
  "fecha": "date",
  "nombre": "name",
  "descripción": "description",
  "descripcion": "description",
  "detalles": "details",
  "detalle": "detail",
  "buscar": "search",
  "filtrar": "filter",
  "guardar": "save",
  "cancelar": "cancel",
  "eliminar": "delete",
  "editar": "edit",
  "activo": "active",
  "activa": "active",
  "inactivo": "inactive",
  "pendiente": "pending",
  "completado": "completed",
  "completada": "completed",
  "abierto": "open",
  "abierta": "open",
  "cerrado": "closed",
  "cerrada": "closed",
  "crítico": "critical",
  "crítica": "critical",
  "alto": "high",
  "alta": "high",
  "medio": "medium",
  "media": "medium",
  "bajo": "low",
  "baja": "low",
  "auditoría": "audit",
  "limpieza": "cleanup",
  "resumen": "overview",
  "ejecutar": "run",
  "escaneos": "scans",
  "tecnologías": "technologies",
  "tecnología": "technology",
  "usuario": "user",
  "usuarios": "users",
  "sistema": "system",
  "sin": "without",
  "datos": "data"
};

const originalText = new WeakMap<Text, string>();
const translatedText = new WeakMap<Text, string>();
const originalAttributes = new WeakMap<Element, Map<string, { source: string; last: string }>>();

export function translateString(value: string, language: "es" | "en"): string {
  if (language === "es" || !value.trim()) return value;
  const leading = value.match(/^\s*/)?.[0] || "";
  const trailing = value.match(/\s*$/)?.[0] || "";
  const core = value.slice(leading.length, value.length - trailing.length);
  if (phrases[core]) return leading + phrases[core] + trailing;

  let result = core;
  const entries = Object.entries(words).sort((a, b) => b[0].length - a[0].length);
  for (const [source, target] of entries) {
    const escaped = source.replace(/[.*+?^\x24{}()|[\]\\]/g, "\\$&");
    result = result.replace(new RegExp("(^|[^\\p{L}\\p{N}])(" + escaped + ")(?=$|[^\\p{L}\\p{N}])", "giu"),
      (_match, prefix: string, found: string) => prefix + (found[0] === found[0].toUpperCase() ? target[0].toUpperCase() + target.slice(1) : target));
  }
  return leading + result + trailing;
}

export function translateDom(root: HTMLElement, language: "es" | "en"): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const textNode = node as Text;
    const current = textNode.nodeValue || "";
    if (!current.trim()) continue;
    const previousTranslation = translatedText.get(textNode);
    if (previousTranslation === current) continue;
    if (!originalText.has(textNode) || (previousTranslation !== undefined && previousTranslation !== current)) {
      originalText.set(textNode, current);
    }
    const source = originalText.get(textNode) || current;
    const next = translateString(source, language);
    if (next !== current) textNode.nodeValue = next;
    translatedText.set(textNode, next);
  }

  const elements = root.querySelectorAll<HTMLElement>("input, textarea, [title], [aria-label]");
  elements.forEach((element) => {
    const values = originalAttributes.get(element) || new Map<string, { source: string; last: string }>();
    ["placeholder", "title", "aria-label"].forEach((attribute) => {
      const current = element.getAttribute(attribute);
      if (current === null) return;
      const old = values.get(attribute);
      const source = old && old.last === current ? old.source : current;
      const next = translateString(source, language);
      if (next !== current) element.setAttribute(attribute, next);
      values.set(attribute, { source, last: next });
    });
    originalAttributes.set(element, values);
  });
}
