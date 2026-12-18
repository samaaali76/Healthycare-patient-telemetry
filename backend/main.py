from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend import data_service as data
from backend import icu_simulation
from backend import pipeline_replay
from backend import alert_evaluation
from backend.portable_model import predict_probability


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"
app = FastAPI(title="NBDA Patient Telemetry API", version="1.0.0", docs_url="/api/docs")
app.mount("/assets", StaticFiles(directory=FRONTEND), name="assets")


@app.get("/", include_in_schema=False)
def home():
    return FileResponse(FRONTEND / "index.html")


@app.get("/api/health")
def health():
    return {"status": "ok", "sample_ready": not data.records().empty}


@app.get("/api/pipeline/replay")
def pipeline_batch(offset: int = Query(0, ge=0), batch_size: int = Query(100, ge=1, le=1000)):
    return pipeline_replay.replay_batch(offset, batch_size)


@app.get("/api/alert-evaluation")
def alert_comparison(threshold: float = Query(.5, ge=.05, le=.95),
                     dedup_hours: int = Query(6, ge=0, le=24),
                     persistence: int = Query(2, ge=1, le=6)):
    try:
        return alert_evaluation.compare(threshold, dedup_hours, persistence)
    except (OSError, ValueError, KeyError, ZeroDivisionError) as exc:
        raise HTTPException(status_code=503, detail="Saved model or sample unavailable") from exc


@app.get("/api/overview")
def overview():
    return data.overview_payload()


@app.get("/api/explore")
def explore(
    age_group: str = Query("All"),
    gender: str = Query("All"),
    sepsis: str = Query("All"),
):
    return data.exploration_payload(age_group, gender, sepsis)


@app.get("/api/vitals")
def vitals(patient_id: str | None = None, feature: str = "HR"):
    return data.vitals_payload(patient_id, feature)


@app.get("/api/models")
def models():
    return data.models_payload()


@app.post("/api/icu/snapshot")
def icu_snapshot(payload: icu_simulation.SnapshotRequest):
    return icu_simulation.snapshot(payload)


@app.get("/api/threshold")
def threshold():
    return {"model": "Logistic Regression", "points": data.THRESHOLD_POINTS, "source": "Notebook test-set output; metrics are rounded."}


class PredictionInput(BaseModel):
    HR: float = Field(ge=0, le=300)
    O2Sat: float = Field(ge=0, le=100)
    SBP: float = Field(ge=0, le=350)
    MAP: float = Field(ge=0, le=250)
    DBP: float = Field(ge=0, le=220)
    Resp: float = Field(ge=0, le=100)
    Age: float = Field(ge=0, le=120)
    Gender: float = Field(ge=0, le=1)
    HospAdmTime: float = Field(ge=-3650, le=0)
    ICULOS: float = Field(ge=1, le=300)
    Unit1: float = Field(ge=0, le=1)
    Unit2: float = Field(ge=0, le=1)
    Unit_Unknown: float = Field(ge=0, le=1)
    threshold: float = Field(default=.5, ge=.05, le=.95)


@app.post("/api/predict")
def predict(payload: PredictionInput):
    values = payload.model_dump()
    threshold_value = values.pop("threshold")
    try:
        probability = predict_probability(values)
        return {
            "probability": probability,
            "threshold": threshold_value,
            "predicted_positive": probability >= threshold_value,
            "horizon_hours": int(data.model_config().get("prediction_horizon_hours", 6)),
            "model": "Random Forest",
        }
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Saved Spark model unavailable: {type(exc).__name__}: {exc}") from exc
