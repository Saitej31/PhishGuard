
import joblib
import pandas as pd

from pathlib import Path
from feature_extractor import extract_features


# Step 1: Define paths
BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "phishguard_model.pkl"
FEATURE_PATH = BASE_DIR / "feature_columns.pkl"


# Step 2: Load saved model
model = joblib.load(MODEL_PATH)
feature_columns = joblib.load(FEATURE_PATH)

print("Model loaded successfully!")
print("Expected features:", len(feature_columns))


# Step 3: Test URLs
test_urls = [
    "https://www.google.com",
    "http://192.168.1.1/login",
    "https://secure-login.example.com/verify"
]


# Step 4: Extract features and predict
for url in test_urls:

    features = extract_features(url)

    input_data = pd.DataFrame(
        [[features[column] for column in feature_columns]],
        columns=feature_columns
    )

    prediction = int(model.predict(input_data)[0])

    probabilities = model.predict_proba(input_data)[0]

    probability_by_class = {
        int(label): float(probability)
        for label, probability in zip(
            model.classes_,
            probabilities
        )
    }

    phishing_probability = probability_by_class.get(0, 0.0)
    legitimate_probability = probability_by_class.get(1, 0.0)

    print("\n" + "=" * 45)
    print("URL:", url)

    print(
        "Prediction:",
        "Phishing" if prediction == 0 else "Legitimate"
    )

    print(
        f"Phishing probability: {phishing_probability * 100:.2f}%"
    )

    print(
        f"Legitimate probability: {legitimate_probability * 100:.2f}%"
    )
