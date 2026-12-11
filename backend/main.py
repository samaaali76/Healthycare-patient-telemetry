from __future__ import annotations

from functools import lru_cache
from pathlib import Path
import os
import sys

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend import data_service as data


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


@lru_cache(maxsize=1)
def spark_assets():
    from pyspark.ml.classification import RandomForestClassificationModel
    from pyspark.ml.feature import StandardScalerModel, VectorAssembler
    from pyspark.sql import SparkSession

    os.environ["PYSPARK_PYTHON"] = sys.executable
    os.environ["PYSPARK_DRIVER_PYTHON"] = sys.executable
    os.environ["SPARK_LOCAL_IP"] = "127.0.0.1"
    spark = (SparkSession.builder.master("local[1]").appName("NBDA-API")
             .config("spark.ui.enabled", "false")
             .config("spark.driver.memory", "768m")
             .config("spark.executor.memory", "768m")
             .config("spark.sql.shuffle.partitions", "2")
             .config("spark.driver.host", "127.0.0.1")
             .config("spark.driver.bindAddress", "127.0.0.1")
             .config("spark.python.worker.reuse", "true")
             .config("spark.pyspark.python", sys.executable)
             .config("spark.pyspark.driver.python", sys.executable)
             .getOrCreate())
    spark.sparkContext.setLogLevel("ERROR")
    model = RandomForestClassificationModel.load(str(data.MODELS_DIR / "random_forest"))
    scaler = StandardScalerModel.load(str(data.MODELS_DIR / "standard_scaler"))
    assembler = VectorAssembler(inputCols=data.model_config().get("features", []), outputCol="features")
    return spark, model, scaler, assembler


@app.post("/api/predict")
def predict(payload: PredictionInput):
    values = payload.model_dump()
    threshold_value = values.pop("threshold")
    try:
        spark, model, scaler, assembler = spark_assets()
        row = spark.createDataFrame([values])
        scaled = scaler.transform(assembler.transform(row))
        probability = float(model.transform(scaled).select("probability").first()[0][1])
        return {
            "probability": probability,
            "threshold": threshold_value,
            "predicted_positive": probability >= threshold_value,
            "horizon_hours": int(data.model_config().get("prediction_horizon_hours", 6)),
            "model": "Random Forest",
        }
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Saved Spark model unavailable: {type(exc).__name__}: {exc}") from exc
