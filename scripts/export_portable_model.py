"""Export the saved Spark Random Forest and StandardScaler to compact JSON."""

from collections import defaultdict
import json
from pathlib import Path

import pyarrow.parquet as pq


ROOT = Path(__file__).resolve().parents[1]
MODELS = ROOT / "models"


def only_part(directory: Path) -> Path:
    files = sorted(directory.glob("part-*.parquet"))
    if len(files) != 1:
        raise ValueError(f"Expected one Parquet part in {directory}, found {len(files)}")
    return files[0]


def main():
    config = json.loads((MODELS / "model_config.json").read_text(encoding="utf-8"))
    model_metadata = json.loads(next((MODELS / "random_forest" / "metadata").glob("part-*.txt")).read_text(encoding="utf-8"))
    scaler = pq.read_table(only_part(MODELS / "standard_scaler" / "data")).to_pylist()[0]
    means = scaler["mean"]["values"]
    stds = scaler["std"]["values"]
    if len(means) != len(config["features"]) or len(stds) != len(means):
        raise ValueError("Scaler vectors do not match the configured model features")

    grouped = defaultdict(dict)
    rows = pq.read_table(only_part(MODELS / "random_forest" / "data")).to_pylist()
    for record in rows:
        tree_id = record["treeID"]
        source = record["nodeData"]
        split = source["split"]
        if source["leftChild"] >= 0 and split["numCategories"] != -1:
            raise ValueError("Exporter currently expects continuous split thresholds")
        threshold = split["leftCategoriesOrThreshold"][0] if source["leftChild"] >= 0 else 0.0
        stats = source["impurityStats"]
        grouped[tree_id][source["id"]] = [
            source["id"], source["leftChild"], source["rightChild"],
            split["featureIndex"], threshold, stats[0], stats[1],
        ]

    trees = []
    for tree_id in sorted(grouped):
        indexed = grouped[tree_id]
        if sorted(indexed) != list(range(len(indexed))):
            raise ValueError(f"Tree {tree_id} has missing or non-contiguous node IDs")
        trees.append([indexed[i] for i in range(len(indexed))])

    artifact = {
        "format": "nbda-spark-rf-v1",
        "source_spark_version": model_metadata["sparkVersion"],
        "features": config["features"],
        "mean": means,
        "std": stds,
        "trees": trees,
    }
    destination = MODELS / "random_forest_portable.json"
    destination.write_text(json.dumps(artifact, separators=(",", ":")), encoding="utf-8")
    print(f"Exported {len(trees)} trees to {destination} ({destination.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
