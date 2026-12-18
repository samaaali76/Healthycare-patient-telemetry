"""Exploratory alert policy comparison on the processed research sample."""

from functools import lru_cache
from math import isfinite
from statistics import mean, median

import pandas as pd

from backend import data_service
from backend.portable_model import predict_probability


@lru_cache(maxsize=1)
def scored_series() -> tuple:
    frame = data_service.records().sort_values(["Patient_ID", "ICULOS"])
    features = ["HR", "O2Sat", "SBP", "MAP", "DBP", "Resp", "Age", "Gender",
                "HospAdmTime", "ICULOS"]
    patients, scored = [], 0
    for _, group in frame.groupby("Patient_ID", sort=False):
        positive = group.loc[group["SepsisLabel"].eq(1), "ICULOS"].dropna()
        onset = float(positive.min()) if not positive.empty else None
        rows = []
        for row in group.to_dict("records"):
            if any(pd.isna(row.get(name)) for name in features):
                continue
            values = {name: float(row[name]) for name in features}
            unit1, unit2 = row.get("Unit1"), row.get("Unit2")
            values.update(Unit1=0.0 if pd.isna(unit1) else float(unit1),
                          Unit2=0.0 if pd.isna(unit2) else float(unit2),
                          Unit_Unknown=float(pd.isna(unit1) and pd.isna(unit2)))
            if not all(isfinite(v) for v in values.values()):
                continue
            score = predict_probability(values)
            if isfinite(score) and 0 <= score <= 1:
                rows.append((values["ICULOS"], score))
                scored += 1
        if rows:
            patients.append((onset, tuple(rows)))
    return tuple(patients), scored, len(frame)


def policy_metrics(patients: tuple, threshold: float, dedup_hours: int, persistence: int) -> dict:
    alerts = matched = positive_patients = 0
    leads = []
    for onset, rows in patients:
        positive_patients += onset is not None
        streak = 0
        previous_hour = last_candidate = None
        matched_patient = False
        for hour, score in rows:
            if score < threshold:
                streak = 0
            else:
                streak = streak + 1 if previous_hour is not None and hour == previous_hour + 1 else 1
            previous_hour = hour
            if streak < persistence:
                continue
            suppressed = dedup_hours > 0 and last_candidate is not None and hour - last_candidate <= dedup_hours
            last_candidate = hour
            if suppressed:
                continue
            alerts += 1
            # Match at most one alert to each patient's first positive label.
            if not matched_patient and onset is not None and 0 <= onset - hour <= 6:
                matched_patient = True
                matched += 1
                leads.append(onset - hour)
    return {"alerts": alerts, "matched": matched, "unmatched": alerts - matched,
            "positive_patients": positive_patients,
            "precision": matched / alerts if alerts else None,
            "recall": matched / positive_patients if positive_patients else None,
            "mean_lead_hours": mean(leads) if leads else None,
            "median_lead_hours": median(leads) if leads else None}


def compare(threshold: float, dedup_hours: int, persistence: int) -> dict:
    patients, scored, total = scored_series()
    raw = policy_metrics(patients, threshold, 0, 1)
    filtered = policy_metrics(patients, threshold, dedup_hours, persistence)
    return {"threshold": threshold, "dedup_hours": dedup_hours, "persistence": persistence,
            "scored_records": scored, "source_records": total, "scored_patients": len(patients),
            "reference": policy_metrics(patients, .5, 0, 1), "raw": raw, "filtered": filtered,
            "reduction": 1 - filtered["alerts"] / raw["alerts"] if raw["alerts"] else None}
