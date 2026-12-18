"""Synthetic ward replay for the Live ICU demonstration; no hospital feed."""

from datetime import datetime, timezone
from math import isfinite, sin
from random import Random

from pydantic import BaseModel, Field

from backend.portable_model import predict_probability


class PreviousBed(BaseModel):
    id: str
    vitals: dict[str, float]
    risk: float | None = None


class SnapshotRequest(BaseModel):
    count: int = Field(default=6, ge=6, le=12)
    session_id: str = Field(min_length=1, max_length=100)
    tick: int = Field(default=0, ge=0)
    previous: list[PreviousBed] | None = None


def _profile(session: str, bed: int) -> dict:
    rng = Random(f"{session}:{bed}")
    return {
        "HR": rng.randint(68, 105), "O2Sat": rng.randint(94, 99),
        "Resp": rng.randint(15, 23), "SBP": rng.randint(105, 135),
        "DBP": rng.randint(64, 85), "Age": rng.randint(35, 85),
        "Gender": rng.randint(0, 1), "phase": rng.uniform(0, 6.28),
    }


def _readings(profile: dict, tick: int) -> dict:
    phase = profile["phase"]
    return {
        "HR": round(profile["HR"] + 7 * sin(tick * .36 + phase)),
        "O2Sat": round(profile["O2Sat"] + 1.5 * sin(tick * .27 + phase)),
        "Resp": round(profile["Resp"] + 2 * sin(tick * .31 + phase)),
        "SBP": round(profile["SBP"] + 9 * sin(tick * .24 + phase)),
        "DBP": round(profile["DBP"] + 5 * sin(tick * .24 + phase)),
    }


def _risk(profile: dict, vitals: dict, tick: int) -> float | None:
    values = {
        **vitals, "MAP": (vitals["SBP"] + 2 * vitals["DBP"]) / 3,
        "Age": profile["Age"], "Gender": profile["Gender"],
        "HospAdmTime": -24, "ICULOS": min(300, 12 + tick),
        "Unit1": 0, "Unit2": 1, "Unit_Unknown": 0,
    }
    try:
        score = predict_probability(values)
        return round(score, 5) if isfinite(score) and 0 <= score <= 1 else None
    except (OSError, ValueError, KeyError, ZeroDivisionError):
        return None


def snapshot(request: SnapshotRequest) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    previous = {bed.id: bed for bed in request.previous or []}
    beds, alerts = [], []
    for index in range(1, request.count + 1):
        bed_id = f"SIM-{index:03d}"
        profile = _profile(request.session_id, index)
        vitals = _readings(profile, request.tick)
        risk = _risk(profile, vitals, request.tick)
        category = ("unavailable" if risk is None else "high" if risk >= .70
                    else "watch" if risk >= .35 else "low")
        baseline = _readings(profile, 0)
        stability = max(0, round(100 - 2 * abs(vitals["SBP"] - baseline["SBP"])
                                 - 2 * abs(vitals["DBP"] - baseline["DBP"])))
        status = ("attention" if category == "high" or stability < 75 else
                  "watch" if category == "watch" or stability < 90 else "stable")
        history = [_readings(profile, t) for t in range(max(0, request.tick - 11), request.tick + 1)]
        beds.append({"id": bed_id, "bed": index, "vitals": vitals, "history": history,
                     "risk": risk, "risk_category": category, "status": status,
                     "bp_stability": stability, "updated_at": now})
        prior = previous.get(bed_id)
        if prior and status != "stable":
            old_vitals = prior.vitals
            old_stability = max(0, round(100 - 2 * abs(old_vitals.get("SBP", baseline["SBP"]) - baseline["SBP"])
                                         - 2 * abs(old_vitals.get("DBP", baseline["DBP"]) - baseline["DBP"])))
            old_category = ("high" if prior.risk is not None and prior.risk >= .70 else
                            "watch" if prior.risk is not None and prior.risk >= .35 else "low")
            old_status = ("attention" if old_category == "high" or old_stability < 75 else
                          "watch" if old_category == "watch" or old_stability < 90 else "stable")
            if status != old_status:
                alerts.append({"id": bed_id, "timestamp": now, "severity": status,
                               "message": f"{bed_id}: synthetic monitoring status changed to {status}."})
    return {"count": request.count, "occupied": len(beds),
            "stable": sum(b["status"] == "stable" for b in beds),
            "attention": sum(b["status"] != "stable" for b in beds),
            "high_risk": sum(b["risk_category"] == "high" for b in beds),
            "model": "Random Forest" if any(b["risk"] is not None for b in beds) else None,
            "beds": beds, "alerts": alerts}
