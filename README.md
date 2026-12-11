# NBDA · Patient Telemetry Analytics

NBDA is a bilingual research dashboard for the Healthcare Patient Telemetry project. The application separates the Python data/model service from its HTML, CSS, and JavaScript interface.

## Project layout

```text
backend/
  data_service.py   Parquet loading, project summaries, analytics
  main.py           FastAPI routes and saved-model prediction
frontend/
  index.html        Application shell
  styles.css        Responsive visual system and components
  app.js            Navigation, localization, charts, and API calls
app.py              Local application launcher
```

## Run locally

From the `Healthycare-patient-telemetry` project directory:

```powershell
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
..\.venv\Scripts\python.exe app.py
```

Open `http://127.0.0.1:8000`. The API is served from the same origin; its interactive reference is at `/api/docs`.

## Deploy

The project is prepared for a split deployment: the static interface goes to Vercel, while the FastAPI service and saved PySpark model run in a Docker service. This keeps the Spark Java runtime with the model instead of trying to start a JVM inside a short-lived frontend deployment.

### 1. Deploy the API service

Push this project directory to a GitHub repository, then create a Docker Web Service from that repository. Use the included `Dockerfile` and set the service health-check path to `/api/health`. The service needs enough memory for Java and Spark; use an instance with at least 2 GB RAM. After the first deploy, copy the service's public HTTPS URL.

The Docker image includes only the processed sample, dashboard summaries, and the Random Forest and scaler files used by the API. It does not include the raw dataset or notebook.

### 2. Point Vercel to the API

In `frontend/vercel.json`, replace `https://nbda-api.onrender.com` in the `/api/:path*` rewrite with the actual public URL of the API service. The current Render hostname is a placeholder until the service is created.

### 3. Deploy the interface

Import the same GitHub repository into Vercel and set the project root directory to `frontend`. The `frontend/vercel.json` file deploys the static site and proxies `/api/*` requests to the API service. No frontend build command or environment variable is required.

Once deployed, check `/api/health`, then open the dashboard and submit a hypothetical value in Prediction Demo. Do not enter real patient data; the dashboard is an academic demonstration, not a clinical tool.

## Data and model

- Full-cohort headline statistics are read from `dashboard_data/dataset_overview.json`.
- Patient-level charts use the processed Parquet sample under `data/processed/cleaned_sample_100`.
- Model comparison and feature importance are read from the saved dashboard JSON files.
- The prediction route lazily loads the saved Spark Random Forest and StandardScaler.

Threshold results and confusion-matrix counts are historical outputs from the saved notebook run. They are labeled as such in the interface. NBDA is an academic demonstration and is not validated for clinical use.
