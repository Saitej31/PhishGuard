
import pandas as pd
from feature_extractor import extract_features

# Load dataset
df = pd.read_csv("data/url_features_extracted1.csv")

# Features we need to investigate
check_features = [
    "URL",
    "token_count",
    "query_param_count",
    "domain_name_length"
]

print("Comparing original dataset values across 10 URLs\n")

for index, row in df.head(10).iterrows():

    url = row["URL"]
    extracted = extract_features(url)

    print("=" * 70)
    print("URL:", url)

    print(
        "Token count:",
        "Dataset =", row["token_count"],
        "| Extractor =", extracted["token_count"]
    )

    print(
        "Query parameter count:",
        "Dataset =", row["query_param_count"],
        "| Extractor =", extracted["query_param_count"]
    )

    print(
        "Domain name length:",
        "Dataset =", row["domain_name_length"],
        "| Extractor =", extracted["domain_name_length"]
    )
