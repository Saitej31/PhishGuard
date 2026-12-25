
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { prisma } from "./lib/prisma";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const ML_SERVICE_URL =
  process.env.ML_SERVICE_URL || "http://localhost:8000";

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 
    "http://localhost:5173",
  })
);

app.use(express.json({ limit: "10kb" }));

// Rate limiter for URL scanning
const scanLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many scan requests. Please try again after 15 minutes.",
  },
});
interface MLResponse {
  status: string;
  url: string;
  prediction: "Phishing" | "Legitimate";
  predicted_class: number;
  phishing_probability: number;
  legitimate_probability: number;
  features: Record<string, number>;
}

// Health check
app.get("/api/health", (req, res) => {
  return res.json({
    status: "success",
    message: "PhishGuard backend is running!",
  });
});

// Dashboard analytics
app.get("/api/analytics", async (req, res) => {
  try {
    const [totalScans, safeUrls, threatsDetected] =
      await Promise.all([
        prisma.scan.count(),
        prisma.scan.count({
          where: { prediction: "Legitimate" },
        }),
        prisma.scan.count({
          where: { prediction: "Phishing" },
        }),
      ]);

    return res.json({
      status: "success",
      data: {
        totalScans,
        safeUrls,
        threatsDetected,
      },
    });
  } catch (error) {
    console.error("Analytics error:", error);

    return res.status(500).json({
      status: "error",
      message: "Unable to retrieve dashboard analytics.",
    });
  }
});

// Scan history
app.get("/api/scans", async (req, res) => {
  try {
    const scans = await prisma.scan.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return res.json({
      status: "success",
      count: scans.length,
      data: scans,
    });
  } catch (error) {
    console.error("Scan history error:", error);

    return res.status(500).json({
      status: "error",
      message: "Unable to retrieve scan history.",
    });
  }
});

// URL scanning
app.post("/api/scans", scanLimiter, async (req, res) => {
  try {
    const { url } = req.body;

    if (typeof url !== "string" || !url.trim()) {
      return res.status(400).json({
        status: "error",
        message: "URL is required.",
      });
    }

    const cleanUrl = url.trim();

// Limit URL length
if (cleanUrl.length > 2048) {
  return res.status(400).json({
    status: "error",
    message: "URL must not exceed 2048 characters.",
  });
}

let parsedUrl: URL;

try {
  parsedUrl = new URL(cleanUrl);
} catch {
  return res.status(400).json({
    status: "error",
    message: "Please provide a valid URL.",
  });
}

// Allow only HTTP and HTTPS
if (!["http:", "https:"].includes(parsedUrl.protocol)) {
  return res.status(400).json({
    status: "error",
    message: "Only HTTP and HTTPS URLs are allowed.",
  });
}

// Require a hostname
if (!parsedUrl.hostname) {
  return res.status(400).json({
    status: "error",
    message: "URL must contain a valid hostname.",
  });
}

// Reject embedded credentials
if (parsedUrl.username || parsedUrl.password) {
  return res.status(400).json({
    status: "error",
    message: "URLs containing usernames or passwords are not allowed.",
  });
}

// Reject whitespace
if (/\s/.test(cleanUrl)) {
  return res.status(400).json({
    status: "error",
    message: "URL must not contain whitespace.",
  });
}

    // Call ML service
    let mlResponse: Response;

    try {
      mlResponse = await fetch(`${ML_SERVICE_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: cleanUrl }),
      });
    } catch (error) {
      console.error("ML connection error:", error);

      return res.status(503).json({
        status: "error",
        message: "Unable to connect to the ML service.",
      });
    }

    const mlData = await mlResponse.json() as MLResponse | {
      detail?: string;
    };

    if (!mlResponse.ok) {
      return res.status(
        mlResponse.status === 400 ? 400 : 502
      ).json({
        status: "error",
        message:
          ("detail" in mlData && mlData.detail) ||
          "ML prediction failed.",
      });
    }

    const result = mlData as MLResponse;

    // Save prediction to PostgreSQL
    const savedScan = await prisma.scan.create({
  data: {
    url: result.url,
    prediction: result.prediction,
    predictedClass: result.predicted_class,
    riskScore: result.phishing_probability,
    phishingProbability: result.phishing_probability,
    legitimateProbability: result.legitimate_probability,
    features: result.features
  }
});

    return res.json({
      status: "success",
      message: "URL scanned and saved successfully!",
      data: {
        id: savedScan.id,
        url: result.url,
        prediction: result.prediction,
        predictedClass: result.predicted_class,
        riskScore: result.phishing_probability,
        phishingProbability: result.phishing_probability,
        legitimateProbability: result.legitimate_probability,
        features: result.features,
        createdAt: savedScan.createdAt,
      },
    });
  } catch (error) {
    console.error("Scanning or database error:", error);

    return res.status(500).json({
      status: "error",
      message: "Unable to complete and save the scan.",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(
    `PhishGuard backend running on http://localhost:${PORT}`
  );
});
// Global error handling middleware
app.use((err: any, req: any, res: any, next: any) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      status: "error",
      message: "Invalid JSON request.",
    });
  }

  console.error("Server Error:", err.message);

  return res.status(500).json({
    status: "error",
    message: "Internal server error.",
  });
});
