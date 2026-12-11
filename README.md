# NBDA · HealthyCare Patient Telemetry

NBDA is a bilingual research dashboard for the Healthcare Patient Telemetry project. It explores hourly ICU vital signs and compares machine-learning models for a six-hour early-sepsis prediction horizon.

The project uses the PhysioNet Computing in Cardiology Challenge 2019 dataset. See the [PhysioNet dataset page](https://physionet.org/content/challenge-2019/1.0.0/) for source and dataset terms. NBDA is an academic demonstration and is not validated for clinical use.

## Project contents

```text
backend/
  data_service.py   Parquet loading, project summaries, analytics
  main.py           FastAPI routes and saved-model prediction
frontend/
  index.html        Application shell
  styles.css        Responsive visual system and components
  app.js            Navigation, localization, charts, and API calls
data/processed/     Processed sample used by dashboard charts
dashboard_data/     Saved project summary and model metrics
models/             Saved Spark models, portable model, and configuration
scripts/            Export tools for creating the portable scorer
notebooks/          Project analysis notebook
app.py              FastAPI entrypoint and local launcher
```

## Run locally

From the `Healthycare-patient-telemetry` project directory, install the notebook and modeling tools with:

```powershell
..\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
..\.venv\Scripts\python.exe app.py
```

Open `http://127.0.0.1:8000`. The API reference is at `/api/docs`. `requirements.txt` contains only web runtime dependencies; `requirements-dev.txt` adds PySpark and notebook tools.

## Deployment

The complete app is deployed to Vercel as one FastAPI project. Its Python function serves the interface and dashboard APIs. Prediction uses a compact JSON export of the saved Spark Random Forest, so the deployed app does not start Java or PySpark.

### Deploy on Vercel

1. Push the repository to GitHub.
2. In Vercel, choose **Add New → Project** and import `Healthycare-patient-telemetry`.
3. Keep the project root at `.` (repository root), then deploy. Vercel detects `app.py` as the FastAPI entrypoint and reads runtime packages from `requirements.txt`.

The Python version is set to 3.12 in `.python-version`. `vercel.json` includes the dashboard sample, saved summaries, and exported model while excluding the notebook, raw data, and original Spark model folders.

When the source Spark model changes, install development requirements and run `python scripts/export_portable_model.py` to refresh `models/random_forest_portable.json` before pushing. The exported scorer was compared with Spark on 20 hypothetical inputs; the maximum probability difference was below `2.3e-16`.

After deployment, check `/api/health` and try Prediction Demo with hypothetical values only. Do not enter real patient data.

## Project background

Project work includes data cleaning and PySpark processing, exploratory analysis, model training and evaluation, and an interactive dashboard. The notebook compares Logistic Regression and Random Forest. Dashboard headline metrics, feature importance, and threshold results are based on saved project outputs. The PhysioNet dataset remains subject to its original terms of use.

The broader project uses Python, Apache Spark/PySpark, Pandas, NumPy, Matplotlib, Seaborn, scikit-learn, Jupyter, and Plotly. The notebook compares Logistic Regression and Random Forest. The API scorer implements the saved Spark Random Forest and StandardScaler. The project was developed as a university Big Data Analytics course project.
