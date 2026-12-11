"""Small, JVM-free scorer for the saved Spark Random Forest model."""

from functools import lru_cache
import json
from pathlib import Path

from backend import data_service as data


MODEL_PATH = data.MODELS_DIR / "random_forest_portable.json"


@lru_cache(maxsize=1)
def _load_model():
    return json.loads(MODEL_PATH.read_text(encoding="utf-8"))


def predict_probability(values: dict[str, float]) -> float:
    """Return Spark's averaged positive-class leaf probability."""
    model = _load_model()
    features = model["features"]
    scaled = [
        (float(values[name]) - mean) / std
        for name, mean, std in zip(features, model["mean"], model["std"])
    ]

    positive_probabilities = []
    for nodes in model["trees"]:
        node_id = 0
        while True:
            node = nodes[node_id]
            left_child, right_child, feature_index, threshold = node[1:5]
            if left_child < 0:
                negatives, positives = node[5:7]
                positive_probabilities.append(positives / (negatives + positives))
                break
            node_id = left_child if scaled[feature_index] <= threshold else right_child

    if not positive_probabilities:
        raise ValueError("Portable model contains no trees")
    return sum(positive_probabilities) / len(positive_probabilities)
