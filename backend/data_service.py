from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data" / "processed" / "cleaned_sample_100"
DASHBOARD_DIR = ROOT / "dashboard_data"
MODELS_DIR = ROOT / "models"


def read_json(name: str, default):
    try:
        return json.loads((DASHBOARD_DIR / name).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return default


@lru_cache(maxsize=1)
def records() -> pd.DataFrame:
    files = sorted(DATA_DIR.glob("*.parquet"))
    if not files:
        return pd.DataFrame()
    frame = pd.concat([pd.read_parquet(path) for path in files], ignore_index=True)
    frame["Sepsis status"] = frame["SepsisLabel"].map({0: "Non-Sepsis", 1: "Sepsis"}).fillna("Unknown")
    frame["Gender label"] = frame["Gender"].map({0: "Female", 1: "Male"}).fillna("Unknown")
    frame["Age group"] = pd.cut(
        frame["Age"], bins=[-1, 39, 59, 79, 130],
        labels=["Under 40", "40–59", "60–79", "80+"],
    )
    return frame


@lru_cache(maxsize=1)
def model_config():
    try:
        return json.loads((MODELS_DIR / "model_config.json").read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {"features": []}


def serializable(frame: pd.DataFrame):
    return json.loads(frame.to_json(orient="records"))


def histogram(values: pd.Series, bins: int = 18):
    clean = pd.to_numeric(values, errors="coerce").dropna()
    if clean.empty:
        return {"labels": [], "values": []}
    counts, edges = np.histogram(clean, bins=min(bins, max(1, clean.nunique())))
    labels = [f"{edges[i]:.0f}–{edges[i + 1]:.0f}" for i in range(len(counts))]
    return {"labels": labels, "values": counts.astype(int).tolist()}


def overview_payload():
    frame = records()
    saved = read_json("dataset_overview.json", {})
    if frame.empty:
        return {"full_cohort": saved, "sample": {"patients": 0, "records": 0, "sepsis_records": 0, "sepsis_patients": 0}}
    patient = frame.groupby("Patient_ID", as_index=False).agg(Age=("Age", "first"), Gender=("Gender", "first"), Sepsis=("SepsisLabel", "max"))
    return {
        "full_cohort": saved,
        "sample": {
            "patients": int(frame["Patient_ID"].nunique()),
            "records": int(len(frame)),
            "sepsis_records": int(frame["SepsisLabel"].sum()),
            "sepsis_patients": int(frame.loc[frame["SepsisLabel"].eq(1), "Patient_ID"].nunique()),
            "positive_share": float(frame["SepsisLabel"].mean()),
            "labels": frame["Sepsis status"].value_counts().to_dict(),
            "age_histogram": histogram(patient["Age"]),
            "gender_counts": patient["Gender"].map({0: "Female", 1: "Male"}).fillna("Unknown").value_counts().to_dict(),
        },
    }


def exploration_payload(age_group: str = "All", gender: str = "All", sepsis: str = "All"):
    frame = records()
    if frame.empty:
        return {"records": 0, "age_histogram": {"labels": [], "values": []}, "gender_counts": {}, "missing": [], "correlation": {"features": [], "values": []}}
    view = frame
    if age_group != "All":
        view = view[view["Age group"].astype(str).eq(age_group)]
    if gender != "All":
        view = view[view["Gender label"].eq(gender)]
    if sepsis != "All":
        view = view[view["Sepsis status"].eq(sepsis)]
    patients = view.drop_duplicates("Patient_ID")
    numeric = view.select_dtypes(include="number")
    missing = numeric.isna().mean().mul(100).sort_values(ascending=False).head(14)
    features = [c for c in ["HR", "O2Sat", "SBP", "MAP", "DBP", "Resp", "Temp", "Glucose", "Age"] if c in view]
    corr = view[features].corr(numeric_only=True).fillna(0) if features else pd.DataFrame()
    genders = patients["Gender label"].value_counts().to_dict()
    return {
        "records": int(len(view)),
        "patients": int(view["Patient_ID"].nunique()),
        "age_histogram": histogram(patients["Age"]),
        "gender_counts": genders,
        "missing": [{"feature": str(k), "percent": round(float(v), 2)} for k, v in missing.items()],
        "correlation": {"features": corr.columns.tolist(), "values": corr.round(3).values.tolist()},
    }


VITALS = {
    "HR": {"label": "Heart rate", "unit": "bpm", "color": "#0f8b8d"},
    "O2Sat": {"label": "Oxygen saturation", "unit": "%", "color": "#2d6f8e"},
    "SBP": {"label": "Systolic pressure", "unit": "mmHg", "color": "#477d9b"},
    "MAP": {"label": "Mean arterial pressure", "unit": "mmHg", "color": "#398983"},
    "DBP": {"label": "Diastolic pressure", "unit": "mmHg", "color": "#537c9c"},
    "Resp": {"label": "Respiratory rate", "unit": "/min", "color": "#168d81"},
    "Temp": {"label": "Temperature", "unit": "°C", "color": "#3d9293"},
    "Glucose": {"label": "Glucose", "unit": "mg/dL", "color": "#58849b"},
}


def vitals_payload(patient_id: str | None = None, feature: str = "HR"):
    if feature not in VITALS:
        feature = "HR"
    frame = records()
    patient_frame = frame.iloc[0:0]
    label_ranges = []
    label_start = None
    if patient_id:
        patient_frame = frame[frame["Patient_ID"].eq(patient_id)].sort_values("ICULOS")
        trend = patient_frame[["ICULOS", feature, "SepsisLabel"]]
        positive_hours = sorted(
            patient_frame.loc[patient_frame["SepsisLabel"].eq(1), "ICULOS"]
            .dropna().astype(float).unique().tolist()
        )
        if positive_hours:
            label_start = positive_hours[0]
            start = end = positive_hours[0]
            for hour in positive_hours[1:]:
                if hour <= end + 1:
                    end = hour
                else:
                    label_ranges.append([start, end])
                    start = end = hour
            label_ranges.append([start, end])
    else:
        trend = pd.DataFrame()
    available = records().loc[records()[feature].notna(), "Patient_ID"].dropna().unique().tolist()
    sepsis_patients = set(
        records().loc[records()["SepsisLabel"].eq(1), "Patient_ID"].dropna().unique().tolist()
    )
    available_patients = sorted(available, key=lambda value: (value not in sepsis_patients, value))
    grouped = records().groupby("Sepsis status")[list(VITALS)].mean(numeric_only=True).round(2)
    return {
        "patients": available_patients,
        "feature": feature,
        "metadata": VITALS[feature],
        "sepsis_label_start_hour": label_start,
        "sepsis_label_ranges": label_ranges,
        "mean": round(float(records()[feature].mean()), 2),
        "median": round(float(records()[feature].median()), 2),
        "missing_percent": round(float(records()[feature].isna().mean() * 100), 2),
        "means_by_sepsis": {str(k): (None if pd.isna(v) else float(v)) for k, v in grouped[feature].items()},
        "trend": serializable(trend),
    }


def models_payload():
    return {
        "comparison": read_json("model_comparison.json", []),
        "feature_importance": read_json("feature_importance.json", []),
        "confusion_matrices": {
            "Logistic Regression": {"tn": 201460, "fp": 55348, "fn": 1168, "tp": 1611},
            "Random Forest": {"tn": 220995, "fp": 35813, "fn": 1291, "tp": 1488},
        },
        "config": model_config(),
    }


THRESHOLD_POINTS = [
    {"threshold": .10, "precision": .0107, "recall": 1.0000, "f1": .0212},
    {"threshold": .20, "precision": .0108, "recall": .9939, "f1": .0214},
    {"threshold": .30, "precision": .0120, "recall": .9334, "f1": .0238},
    {"threshold": .40, "precision": .0169, "recall": .7780, "f1": .0330},
    {"threshold": .50, "precision": .0283, "recall": .5797, "f1": .0539},
    {"threshold": .60, "precision": .0521, "recall": .4433, "f1": .0933},
    {"threshold": .70, "precision": .0675, "recall": .2875, "f1": .1094},
    {"threshold": .80, "precision": .0744, "recall": .1943, "f1": .1076},
    {"threshold": .90, "precision": .0741, "recall": .0979, "f1": .0844},
]
