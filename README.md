# HealthyCare – Patient Telemetry Analysis

## 📌 Project Overview
HealthyCare is a Big Data Analytics project focused on analyzing patient telemetry data to explore clinical patterns and support the identification of potential sepsis cases using data analysis and machine learning techniques.

The project uses Apache Spark (PySpark) for large-scale data processing and Python libraries for data analysis and visualization.

## 🎯 Project Objectives
- Analyze patient telemetry data.
- Explore clinical indicators and patient conditions.
- Handle missing values and preprocess the dataset.
- Apply Big Data processing techniques using PySpark.
- Perform Exploratory Data Analysis (EDA).
- Develop and evaluate suitable Machine Learning models.
- Present insights through an interactive dashboard.

## 📊 Dataset
**Dataset:** PhysioNet Computing in Cardiology Challenge 2019 – Training Set.

**Source:** [PhysioNet 2019 Challenge](https://physionet.org/content/challenge-2019/1.0.0/)

The dataset contains patient records with clinical measurements and vital signs collected over time.

Original data files are stored in `data/raw/`.

## 🛠️ Technologies & Tools
- Python
- Apache Spark / PySpark
- Pandas
- NumPy
- Matplotlib
- Seaborn
- Scikit-learn
- Jupyter Notebook
- Streamlit
- Plotly

## 📁 Project Structure

```text
Healthycare-patient-telemetry/
│
├── data/
│   ├── raw/
│   │   └── training/
│   │
│   └── processed/
│
├── notebooks/
│   └── HealthyCare_BigData_Project.ipynb
│
├── dashboard/
│   └── app.py
│
├── reports/
│
├── requirements.txt
├── .gitignore
└── README.md
```

## 🚀 Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/samaaali76/Healthycare-patient-telemetry.git
cd Healthycare-patient-telemetry
```

### 2. Create a virtual environment

```bash
python -m venv .venv
```

### 3. Activate the environment

**Windows:**

```bash
.venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Launch Jupyter Notebook

```bash
jupyter notebook
```

Open the project notebook inside the `notebooks` folder.

## 📌 Project Phases

| Phase | Description |
|---|---|
| Phase 1 | Project Introduction & Dataset Collection |
| Phase 2 | Data Cleaning & PySpark Processing |
| Phase 3 | EDA & Machine Learning |
| Phase 4 | Interactive Dashboard |
| Phase 5 | Final Integration & Documentation |

## 👥 Team
Developed as a university Big Data Analytics course project.

## 📄 License & Dataset Attribution
Dataset attribution belongs to the original PhysioNet Challenge 2019 dataset providers. Refer to the original dataset page for its terms of use.
