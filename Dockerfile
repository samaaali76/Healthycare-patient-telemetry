FROM python:3.11-slim-bookworm

ENV DEBIAN_FRONTEND=noninteractive \
    JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 \
    PATH="/usr/lib/jvm/java-17-openjdk-amd64/bin:${PATH}" \
    PYSPARK_PYTHON=/usr/local/bin/python \
    PYSPARK_DRIVER_PYTHON=/usr/local/bin/python \
    SPARK_LOCAL_IP=127.0.0.1 \
    SPARK_LOCAL_HOSTNAME=localhost \
    HOST=0.0.0.0 \
    PYTHONUNBUFFERED=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends openjdk-17-jre-headless \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /srv/nbda

COPY requirements-api.txt ./requirements-api.txt
RUN pip install --no-cache-dir -r requirements-api.txt

COPY app.py ./app.py
COPY backend ./backend
COPY frontend ./frontend
COPY dashboard_data ./dashboard_data
COPY data/processed/cleaned_sample_100 ./data/processed/cleaned_sample_100
COPY models/model_config.json ./models/model_config.json
COPY models/random_forest ./models/random_forest
COPY models/standard_scaler ./models/standard_scaler

EXPOSE 8000
CMD ["python", "app.py"]
