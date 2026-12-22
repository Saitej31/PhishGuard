
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
from urllib.parse import urlparse
import pandas as pd
import joblib

from feature_extractor import extract_features

# Project directory
BASE_DIR = Path(__file__).resolve().parent

# Load trained model
model = joblib.load(BASE_DIR / "phishguard_model.pkl")

# Load expected feature columns
feature_columns = joblib.load(BASE_DIR / "feature_columns.pkl")

# Create FastAPI application
app = FastAPI(title="PhishGuard ML Service")

# Enable CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class URLRequest(BaseModel):
    url: str


@app.get("/health")
def health_check():
    return {
        "status": "success",
        "message": "PhishGuard ML service is running!",
        "model": "Random Forest"
    }


@app.post("/predict")
def predict_url(request: URLRequest):
    url = request.url.strip()
    parsed_url = urlparse(url)

    if (
        parsed_url.scheme not in ("http", "https")
        or not parsed_url.hostname
        or any(char.isspace() for char in url)
    ):
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid HTTP or HTTPS URL."
        )

    try:
        features = extract_features(url)

        missing_features = [
            column for column in feature_columns
            if column not in features
        ]

        if missing_features:
            raise HTTPException(
                status_code=500,
                detail="Model feature configuration mismatch."
            )

        input_data = pd.DataFrame(
            [[features[column] for column in feature_columns]],
            columns=feature_columns
        )

        prediction = int(model.predict(input_data)[0])
        probabilities = model.predict_proba(input_data)[0]

        probability_by_class = {
            int(label): float(probability)
            for label, probability in zip(
                model.classes_, probabilities
            )
        }

        phishing_probability = probability_by_class.get(0, 0.0)
        legitimate_probability = probability_by_class.get(1, 0.0)

        return {
            "status": "success",
            "url": url,
            "prediction": (
                "Phishing" if prediction == 0 else "Legitimate"
            ),
            "predicted_class": prediction,
            "phishing_probability": round(
                phishing_probability * 100, 2
            ),
            "legitimate_probability": round(
                legitimate_probability * 100, 2
            ),
            "features": features
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An internal prediction error occurred."
        )
