\# PhishGuard – AI-Powered Phishing Detection Platform



PhishGuard is a full-stack web application that analyses URLs using a machine-learning model and displays phishing predictions, risk probabilities, and scan history through an interactive dashboard.



\## Features



\- \*\*URL Scanning:\*\* Analyse HTTP and HTTPS URLs.

\- \*\*Machine Learning:\*\* Random Forest classifier predicts phishing or legitimate URLs.

\- \*\*Risk Analysis:\*\* Displays phishing and legitimate probability scores.

\- \*\*Feature Extraction:\*\* Extracts 16 URL-based features for model inference.

\- \*\*Scan History:\*\* Stores scan results and extracted features in PostgreSQL.

\- \*\*Dashboard Analytics:\*\* Displays total scans, safe URLs, and detected threats.

\- \*\*API Security:\*\* URL validation, security headers, request-size limits, CORS configuration, and rate limiting on the scan endpoint.
## Screenshots

### Dashboard

![PhishGuard Dashboard](docs/screenshots/dashboard.png)


\## Tech Stack



| Layer | Technologies |

|---|---|

| Frontend | React 19, TypeScript, Vite, Tailwind CSS |

| Backend | Node.js, Express 5, TypeScript |

| Database | PostgreSQL, Prisma ORM |

| ML API | Python, FastAPI |

| Machine Learning | scikit-learn, Random Forest, pandas, joblib |



\## Architecture



```text

React + TypeScript Frontend

&#x20;         |

&#x20;         v

Express + TypeScript Backend

&#x20;         |

&#x20;         +------> PostgreSQL

&#x20;         |         (Prisma ORM)

&#x20;         |

&#x20;         v

FastAPI ML Service

&#x20;         |

&#x20;         +------> URL Feature Extraction

&#x20;         |

&#x20;         +------> Random Forest Model

&#x20;         |

&#x20;         v

Prediction + Probability Scores

&#x20;         |

&#x20;         v

Backend saves scan results

&#x20;         |

&#x20;         v

Frontend Dashboard and History

```



\## Project Structure



```text

PhishGuard/

├── backend/

│   ├── prisma/

│   │   ├── migrations/

│   │   └── schema.prisma

│   └── src/

│       ├── lib/

│       └── server.ts

├── frontend/

│   └── src/

│       ├── components/

│       ├── App.tsx

│       └── main.tsx

├── ml-service/

│   ├── feature\_extractor.py

│   ├── main.py

│   ├── prepare\_dataset.py

│   ├── train\_model.py

│   └── test and validation scripts

├── package.json

└── README.md

```



\## How It Works



1\. The user submits a URL through the React interface.

2\. The Express backend validates the URL.

3\. The backend sends the URL to the FastAPI prediction service.

4\. The ML service extracts 16 URL features.

5\. The Random Forest model predicts whether the URL is phishing or legitimate.

6\. The ML service returns the prediction, probabilities, and extracted features.

7\. The backend stores the result in PostgreSQL using Prisma.

8\. The frontend displays the result and updates dashboard analytics and scan history.



\### Model Class Mapping



\- `0` – Phishing

\- `1` – Legitimate



\## Installation and Setup



\### Prerequisites



\- Node.js and npm

\- Python 3.10+

\- PostgreSQL

\- Git



\### 1. Clone the Repository



```bash

git clone https://github.com/Saitej31/PhishGuard.git

cd PhishGuard

```



\### 2. Backend Setup



```bash

cd backend

npm install

```



Create a `backend/.env` file:



```env

DATABASE\_URL="postgresql://USERNAME:PASSWORD@localhost:5432/phishguard"

ML\_SERVICE\_URL="http://localhost:8000"

```



Replace the database credentials with your local PostgreSQL credentials. Create a database named `phishguard`.



Generate Prisma Client and apply migrations:



```bash

npx prisma generate

npx prisma migrate deploy

```



Start the backend:



```bash

npm run dev

```



Backend URL: `http://localhost:5000`



\### 3. Machine Learning Service Setup



Open a separate terminal:



```bash

cd ml-service

python -m venv .venv

```



Activate the environment.



Windows PowerShell:



```powershell

.venv\\Scripts\\Activate.ps1

```



Linux/macOS:



```bash

source .venv/bin/activate

```



Install dependencies:



```bash

pip install fastapi uvicorn pandas scikit-learn joblib

```



\#### Required Model Files



The following generated model files are excluded from GitHub:



\- `phishguard\_model.pkl`

\- `feature\_columns.pkl`



Place both files inside `ml-service/` before starting the ML API. They must be generated using the project's feature extraction implementation.



\#### Optional: Train the Model



The training script expects the dataset at:



`ml-service/data/url\_features\_extracted1.csv`



The dataset is not included in this repository. Obtain it separately and place it at the expected path.



Install the additional dependency:



```bash

pip install tldextract

```



Run training:



```bash

python train\_model.py

```



This generates the two model files in the `ml-service/` directory.



Start the ML service:



```bash

uvicorn main:app --host 0.0.0.0 --port 8000

```



ML API documentation: `http://localhost:8000/docs`



\### 4. Frontend Setup



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



Open the local URL shown by Vite, normally:



`http://localhost:5173`



Keep all three services running while using the application.



\## API Endpoints



\### Backend API



| Method | Endpoint | Description |

|---|---|---|

| GET | `/api/health` | Backend health check |

| GET | `/api/analytics` | Dashboard analytics |

| GET | `/api/scans` | Retrieve latest 50 scans |

| POST | `/api/scans` | Analyse and save a URL scan |



Example request:



```json

{

&#x20; "url": "https://example.com"

}

```



\### Machine Learning API



| Method | Endpoint | Description |

|---|---|---|

| GET | `/health` | ML service health check |

| POST | `/predict` | URL phishing prediction |



Swagger documentation: `http://localhost:8000/docs`



\## Database



The PostgreSQL database is managed through Prisma ORM.



Each scan stores:



\- Submitted URL

\- Prediction and predicted class

\- Risk score

\- Phishing probability

\- Legitimate probability

\- Extracted URL features

\- Creation timestamp



\## Important Notes



\- Never commit `.env` files, credentials, datasets, or generated model files.

\- The ML model and dataset must be obtained or generated separately before running the ML service.

\- Predictions are indicators, not guarantees. Always verify suspicious links using trusted security tools.

\- The current CORS configuration is intended for local development and should be updated before deployment.



\## Author



\*\*Saitej\*\*



\- GitHub: \[@Saitej31](https://github.com/Saitej31)

\- Project: \[PhishGuard](https://github.com/Saitej31/PhishGuard)
