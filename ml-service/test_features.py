
from feature_extractor import extract_features

test_url = "https://secure-login.example.com/verify"

features = extract_features(test_url)

print("URL:", test_url)
print("\nExtracted Features:")

for name, value in features.items():
    print(f"{name}: {value}")

print("\nTotal Features:", len(features))

