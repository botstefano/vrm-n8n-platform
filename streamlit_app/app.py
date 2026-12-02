import os
import requests
import streamlit as st

st.set_page_config(page_title="VRM Python Engine", page_icon="🛡️", layout="wide")

st.title("🛡️ VRM — Motor de riesgo en Python")
st.caption("Interfaz Streamlit del motor analítico FastAPI. La API principal del sistema conserva los registros oficiales.")

api_url = st.sidebar.text_input(
    "URL del motor FastAPI",
    value=os.getenv("VRM_ENGINE_API_URL", "https://vrm-python-engine.onrender.com"),
).strip().rstrip("/")

st.subheader("Evaluación de scorecard")
left, right = st.columns(2)
with left:
    vendor = st.text_input("Nombre del proveedor", value="Proveedor de prueba")
    criticality = st.slider("Criticidad del proveedor", min_value=1, max_value=5, value=3)
    overdue = st.checkbox("Evaluación vencida")
    pending = st.checkbox("Reevaluación pendiente")
with right:
    count = st.number_input("Cantidad de hallazgos", min_value=0, max_value=20, value=2)
    severity_options = ["critical", "high", "medium", "low", "info"]
    status_options = ["open", "in_progress", "accepted", "closed"]
    findings = []
    for i in range(int(count)):
        c1, c2 = st.columns(2)
        with c1:
            severity = st.selectbox("Severidad " + str(i + 1), severity_options, index=2, key="severity_" + str(i))
        with c2:
            status = st.selectbox("Estado " + str(i + 1), status_options, index=0, key="status_" + str(i))
        findings.append({"severity": severity, "status": status})

if st.button("Calcular scorecard", type="primary", use_container_width=True):
    payload = {
        "vendor_name": vendor,
        "criticality": criticality,
        "findings": findings,
        "overdue_evaluation": overdue,
        "pending_reevaluation": pending,
    }
    try:
        response = requests.post(api_url + "/api/v1/scorecard", json=payload, timeout=20)
        response.raise_for_status()
        result = response.json()
        st.session_state["last_scorecard"] = result
    except requests.RequestException as exc:
        st.error("No se pudo consultar FastAPI. Verifica la URL y que el servicio esté activo: " + str(exc))

result = st.session_state.get("last_scorecard")
if result:
    st.divider()
    st.subheader("Resultado")
    c1, c2, c3 = st.columns(3)
    c1.metric("Puntuación", str(result["score"]) + " / 100")
    c2.metric("Nivel de riesgo", result["risk"].upper())
    c3.metric("Hallazgos considerados", result["findings_count"])
    st.progress(int(result["score"]))
    st.dataframe(result["deductions"], use_container_width=True, hide_index=True)
    st.info(result["note"])

st.divider()
st.caption("El motor realiza cálculos de apoyo. Para conservar la integridad de la auditoría, esta interfaz no modifica directamente los registros de proveedores ni la base PostgreSQL.")
