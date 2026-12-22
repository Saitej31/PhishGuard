
import pandas as pd
import joblib
import tldextract

from pathlib import Path
from urllib.parse import urlparse
from feature_extractor import extract_features

from sklearn.ensemble import RandomForestClassifier


# Step 1: Define project paths
BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "data" / "url_features_extracted1.csv"

MODEL_PATH = BASE_DIR / "phishguard_model.pkl"
FEATURE_PATH = BASE_DIR / "feature_columns.pkl"


# Step 2: Load and clean dataset
df = pd.read_csv(DATASET_PATH)

df = df.dropna(subset=["URL", "ClassLabel"])
df = df.drop_duplicates(subset=["URL"]).reset_index(drop=True)

df["URL"] = df["URL"].astype(str)

y = df["ClassLabel"].astype(int)

print("Cleaned dataset:", df.shape)


# Step 3: Extract features using our extractor
features_list = []

for url in df["URL"]:
    features_list.append(extract_features(url))

X = pd.DataFrame(features_list)

feature_columns = X.columns.tolist()

print("Total features:", len(feature_columns))


# Step 4: Create final Random Forest model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    n_jobs=-1
)


# Step 5: Train on the complete dataset
print("\nTraining final Random Forest model...")

model.fit(X, y)

print("Training completed!")


# Step 6: Save trained model
joblib.dump(model, MODEL_PATH)

joblib.dump(feature_columns, FEATURE_PATH)


# Step 7: Display model information
print("\n" + "=" * 50)
print("FINAL MODEL SAVED")
print("=" * 50)

print("Training records:", len(X))
print("Features:", len(feature_columns))
print("Model: Random Forest")
print("Model file:", MODEL_PATH.name)
print("Feature file:", FEATURE_PATH.name)

print("\nPhishGuard final model training completed!")
