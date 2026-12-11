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
  vercel.json       Vercel static hosting and API proxy settings
data/processed/     Processed sample used by dashboard charts
dashboard_data/     Saved project summary and model metrics
models/             Saved Spark models and model configuration
notebooks/          Project analysis notebook
app.py              Local and Docker API launcher
```

## Run locally

From the `Healthycare-patient-telemetry` project directory:

```powershell
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
..\.venv\Scripts\python.exe app.py
```

Open `http://127.0.0.1:8000`. The API reference is at `/api/docs`.

## Deployment

The interface is deployed as a static site on Vercel. The FastAPI service and saved PySpark model run separately in a Docker service with Java installed.

### 1. Deploy the API service

Push this project directory to a GitHub repository, then create a Docker Web Service from that repository using the included `Dockerfile`. Set its health-check path to `/api/health` and select an instance with at least 2 GB RAM for Java and Spark. Copy the service's public HTTPS URL after deployment.

The Docker image includes the processed sample, dashboard summaries, and the Random Forest and scaler files used by the API. It excludes the raw dataset and notebook.

### 2. Point Vercel to the API

In `frontend/vercel.json`, replace `https://nbda-api.onrender.com` in the `/api/:path*` rewrite with the actual public URL of the API service. This Render hostname is a placeholder until the service exists.

### 3. Deploy the interface

Import the same GitHub repository into Vercel and set the project root directory to `frontend`. The Vercel configuration serves the static interface and proxies `/api/*` requests to the API service. No frontend build command or environment variable is needed.

After deployment, check `/api/health` and try Prediction Demo with hypothetical values only. Do not enter real patient data.

## Project background

Project work includes data cleaning and PySpark processing, exploratory analysis, model training and evaluation, and an interactive dashboard. The notebook compares Logistic Regression and Random Forest. Dashboard headline metrics, feature importance, and threshold results are based on saved project outputs. The PhysioNet dataset remains subject to its original terms of use.

The broader project uses Python, Apache Spark/PySpark, Pandas, NumPy, Matplotlib, Seaborn, scikit-learn, Jupyter, and Plotly. It was developed as a university Big Data Analytics course project.
