
import ipaddress
import math
import re
from urllib.parse import urlparse


def extract_features(url: str) -> dict:
    """
    Extract the 16 URL features expected by the
    PhishGuard Random Forest model.
    """

    url = url.strip()

    # Add a default scheme if missing
    if not url.startswith(("http://", "https://")):
        url = "http://" + url

    parsed = urlparse(url)

    domain = parsed.netloc
    path = parsed.path
    query = parsed.query

    # Remove port from domain
    domain_without_port = domain.split(":")[0]

    # 1. URL length
    url_length = len(url)

    # 2. IP address detection
    try:
        ipaddress.ip_address(domain_without_port)
        has_ip_address = 1
    except ValueError:
        has_ip_address = 0

    # 3. Dot count
    dot_count = url.count(".")

    # 4. HTTPS indicator
    https_flag = int(parsed.scheme == "https")

    # 5. Shannon entropy
    if url:
        frequencies = {}

        for char in url:
            frequencies[char] = frequencies.get(char, 0) + 1

        url_entropy = 0.0

        for count in frequencies.values():
            probability = count / len(url)
            url_entropy -= probability * math.log2(probability)
    else:
        url_entropy = 0.0

    # 6. Token count
    tokens = [
        token
        for token in re.split(r"[/\-_.?=&:]+", url)
        if token
    ]

    token_count = len(tokens)

    # 7. Subdomain count
    domain_parts = domain_without_port.split(".")
    subdomain_count = max(len(domain_parts) - 2, 0)

    # 8. Query parameter count
    query_param_count = (
        0 if not query else len(query.split("&"))
    )

    # 9. TLD length
    tld = domain_parts[-1] if len(domain_parts) > 1 else ""
    tld_length = len(tld)

    # 10. Path length
    path_length = len(path)

    # 11. Hyphen in domain
    has_hyphen_in_domain = int("-" in domain_without_port)

    # 12. Number of digits
    number_of_digits = sum(char.isdigit() for char in url)

    # 13. Popular TLD indicator
    common_tlds = {
        "com", "org", "net", "edu", "gov",
        "in", "co", "uk", "de", "io"
    }

    tld_popularity = int(tld.lower() in common_tlds)

    # 14. Suspicious file extension
    suspicious_extensions = (
        ".exe", ".scr", ".zip", ".rar",
        ".bat", ".cmd", ".msi", ".apk"
    )

    suspicious_file_extension = int(
        any(path.lower().endswith(ext)
            for ext in suspicious_extensions)
    )

    # 15. Domain name length
    domain_name_length = len(domain_without_port)

    # 16. Percentage of numeric characters
    percentage_numeric_chars = (
        number_of_digits / len(url) * 100 if url else 0.0
    )

    # Return features in the model's expected format
    features = {
        "url_length": url_length,
        "has_ip_address": has_ip_address,
        "dot_count": dot_count,
        "https_flag": https_flag,
        "url_entropy": url_entropy,
        "token_count": token_count,
        "subdomain_count": subdomain_count,
        "query_param_count": query_param_count,
        "tld_length": tld_length,
        "path_length": path_length,
        "has_hyphen_in_domain": has_hyphen_in_domain,
        "number_of_digits": number_of_digits,
        "tld_popularity": tld_popularity,
        "suspicious_file_extension": suspicious_file_extension,
        "domain_name_length": domain_name_length,
        "percentage_numeric_chars": percentage_numeric_chars
    }

    return features
