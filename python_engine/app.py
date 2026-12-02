import os
from typing import Literal
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="VRM Python Engine API",
    description="Motor de puntuación determinista y asistente de orientación para VRM.",
    version="1.0.0",
)

origins = [item.strip() for item in os.getenv("VRM_ALLOWED_ORIGINS", "*").split(",") if item.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

Severity = Literal["critical", "high", "medium", "low", "info"]
FindingStatus = Literal["open", "in_progress", "accepted", "closed"]


class FindingInput(BaseModel):
    severity: Severity
    status: FindingStatus = "open"


class ScorecardInput(BaseModel):
    vendor_name: str = Field(default="Proveedor", max_length=160)
    criticality: int = Field(default=3, ge=1, le=5)
    findings: list[FindingInput] = Field(default_factory=list, max_length=500)
    overdue_evaluation: bool = False
    pending_reevaluation: bool = False


class AssistantInput(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    language: Literal["es", "en"] = "es"


DEDUCTIONS = {"critical": 22, "high": 12, "medium": 5, "low": 2, "info": 0}


def calculate_scorecard(data: ScorecardInput) -> dict:
    multiplier = 0.7 + data.criticality * 0.12
    score = 100.0
    breakdown = []
    for index, finding in enumerate(data.findings, start=1):
        base = DEDUCTIONS[finding.severity]
        factor = 0.0 if finding.status == "closed" else 0.6 if finding.status == "in_progress" else 0.4 if finding.status == "accepted" else 1.0
        deduction = round(base * factor * multiplier, 2)
        score -= deduction
        breakdown.append({
            "item": index,
            "severity": finding.severity,
            "status": finding.status,
            "base_deduction": base,
            "criticality_multiplier": round(multiplier, 2),
            "deduction": deduction,
        })
    if data.overdue_evaluation:
        score -= 5
        breakdown.append({"item": "overdue_evaluation", "deduction": 5})
    if data.pending_reevaluation:
        score -= 3
        breakdown.append({"item": "pending_reevaluation", "deduction": 3})
    score = round(max(0.0, min(100.0, score)), 1)
    risk = "low"
    if score < 45:
        risk = "critical"
    elif score < 65:
        risk = "high"
    elif score < 80:
        risk = "medium"
    elif score >= 92 and data.criticality <= 3:
        risk = "minimal"
    return {
        "vendor_name": data.vendor_name,
        "score": score,
        "risk": risk,
        "criticality": data.criticality,
        "criticality_multiplier": round(multiplier, 2),
        "findings_count": len(data.findings),
        "deductions": breakdown,
        "engine_version": "1.0.0",
        "note": "Cálculo independiente; los cambios deben confirmarse en el registro principal de VRM."
    }


def assistant_answer(message: str, language: str) -> str:
    q = message.casefold()
    if language == "en":
        if any(term in q for term in ("risk", "score", "scorecard", "rating")):
            return "The risk scorecard starts at 100 points. It applies deductions based on finding severity, finding status and vendor criticality, plus overdue or pending reassessment adjustments. The Python engine calculates a preview; the main VRM API remains the system of record."
        if any(term in q for term in ("cve", "finding", "vulnerability")):
            return "Review the CVE reference, affected product and version, evidence source, severity and status before attributing a vulnerability to a vendor."
        if any(term in q for term in ("audit", "log", "history")):
            return "The Audit module records the actor, action, affected entity, timestamp and event details. Use its filters and JSON export for an activity review."
        if any(term in q for term in ("workflow", "n8n", "automation")):
            return "The Automation module lists WF-00 to WF-10. A request is not proof of a successful execution: verify the final workflow status in the execution log."
        return "I can guide you through vendors, findings, assessments, risk scorecards, alerts, workflows and the audit trail. Ask a question about any of those VRM modules."
    if any(term in q for term in ("riesgo", "score", "scorecard", "puntaje", "puntuación")):
        return "La scorecard comienza en 100 puntos y aplica descuentos según la severidad, el estado del hallazgo y la criticidad del proveedor, además de ajustes por reevaluaciones vencidas o pendientes. El motor Python calcula una vista previa; la API principal VRM sigue siendo el registro oficial."
    if any(term in q for term in ("cve", "hallazgo", "vulnerabilidad")):
        return "Antes de atribuir una vulnerabilidad a un proveedor, verifica la referencia CVE, producto y versión afectados, fuente de evidencia, severidad y estado."
    if any(term in q for term in ("auditoría", "auditoria", "bitácora", "bitacora", "historial")):
        return "El módulo Auditoría registra responsable, acción, entidad afectada, fecha y detalles del evento. Usa los filtros y la exportación JSON para revisar la actividad."
    if any(term in q for term in ("workflow", "n8n", "automatización", "automatizacion")):
        return "El módulo Automatización lista los workflows WF-00 a WF-10. Una solicitud no demuestra que la ejecución haya terminado correctamente: verifica el estado final en el historial."
    return "Puedo orientarte sobre proveedores, hallazgos, evaluaciones, scorecards de riesgo, alertas, workflows y bitácora de auditoría. Pregúntame por cualquiera de esos módulos VRM."


@app.get("/health")
def health():
    return {"status": "ok", "service": "vrm-python-engine", "version": app.version}


@app.post("/api/v1/scorecard")
def scorecard(payload: ScorecardInput):
    return calculate_scorecard(payload)


@app.post("/api/v1/assistant")
def assistant(payload: AssistantInput):
    return {"answer": assistant_answer(payload.message, payload.language), "language": payload.language}


@app.get("/")
def root():
    return {"service": "VRM Python Engine API", "docs": "/docs", "health": "/health"}
