"""Process a bounded batch of historical sample records for the replay demo."""

from time import perf_counter

import numpy as np
import pandas as pd

from backend import data_service


FIELDS = {"HR": (0, 300), "O2Sat": (0, 100), "SBP": (0, 350),
          "DBP": (0, 220), "Resp": (0, 100)}


def replay_batch(offset: int, batch_size: int) -> dict:
    frame = data_service.records()
    total = len(frame)
    start = min(offset, total)
    end = min(start + batch_size, total)
    # Measure batch processing separately from loading the cached dataset.
    began = perf_counter()
    batch = frame.iloc[start:end].reindex(columns=list(FIELDS))
    numeric = batch.apply(pd.to_numeric, errors="coerce")
    missing = batch.isna().any(axis=1)
    invalid = pd.Series(False, index=batch.index)
    for field, (low, high) in FIELDS.items():
        values = numeric[field]
        invalid |= batch[field].notna() & (~np.isfinite(values) | ~values.between(low, high))
    clean = ~(missing | invalid)
    elapsed = max(perf_counter() - began, 1e-9)
    count = end - start
    return {"source_records": total, "offset": start, "next_offset": end,
            "batch_records": count, "complete": end >= total,
            "clean_records": int(clean.sum()), "missing_records": int(missing.sum()),
            "invalid_records": int(invalid.sum()),
            "processing_ms": round(elapsed * 1000, 3),
            "events_per_second": round(count / elapsed, 1),
            "quality_percent": round(100 * int(clean.sum()) / count, 2) if count else None}
