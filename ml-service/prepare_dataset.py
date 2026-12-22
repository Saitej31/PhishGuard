
import pandas as pd

from sklearn.model_selection import train_test_split
from feature_extractor import extract_features

# Step 1: Load original dataset
df = pd.read_csv("data/url_features_extracted1.csv")

print("Original dataset:", df.shape)

# Step 2: Remove missing labels
df = df.dropna(subset=["ClassLabel"])

# Step 3: Remove duplicate URLs
df = df.drop_duplicates(subset=["URL"])

# Step 4: Extract features from raw URLs
features_list = []

for url in df["URL"]:
    features = extract_features(url)
    features_list.append(features)

X = pd.DataFrame(features_list)

# Step 5: Prepare target labels
y = df["ClassLabel"].astype(int)

# Step 6: Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Step 7: Display results
print("\nFeature extraction completed!")

print("\nTotal features:", len(X.columns))
print("Feature names:", X.columns.tolist())

print("\nTotal dataset:", X.shape)
print("Training dataset:", X_train.shape)
print("Testing dataset:", X_test.shape)

print("\nTraining labels:")
print(y_train.value_counts())

print("\nTesting labels:")
print(y_test.value_counts())

print("\nFirst five extracted records:")
print(X.head())
