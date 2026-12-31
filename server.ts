import cors from "cors";
import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from "./server/routes/authRoutes";
import campaignRoutes from "./server/routes/campaignRoutes";
import donationRoutes from "./server/routes/donationRoutes";
import reportRoutes from "./server/routes/reportRoutes";
import volunteerRoutes from "./server/routes/volunteerRoutes";

async function startServer() {
  const app = express();
  app.use(cors({
  origin: [
    "https://kind-bridge-nine.vercel.app",
    "https://kind-bridge-git-main-ngo-4e6c.vercel.app",
    "http://localhost:5173"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
  const PORT = Number(process.env.PORT) || 3000;

  // Global middlewares
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API logging middleware
  app.use((req, res, next) => {
    console.log(`[API Request] ${req.method} ${req.url}`);
    next();
  });

  // REST API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/campaigns", campaignRoutes);
  app.use("/api/donations", donationRoutes);
  app.use("/api/reports", reportRoutes);
  app.use("/api/volunteers", volunteerRoutes);

  // Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Serve static UI or Vite Dev Middleware
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting backend in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting backend in production mode serving static dist folder...");
    const distPath = path.join(process.cwd(), "dist");
    
    // Serve static files
    app.use(express.static(distPath));
    
    // SPA Fallback: send index.html for all non-API paths
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`===================================================`);
    console.log(` NGO Donation Management System is fully operational!`);
    console.log(` Server is running on: http://localhost:${PORT}`);
    console.log(` Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`===================================================`);
  });
}

startServer().catch((error) => {
  console.error("Critical failure during server startup:", error);
});
