import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import rateLimit from "express-rate-limit";
import { pool } from "./db.js";
import authRouter from "./routes/auth.js";
import emailAuthRoutes from "./routes/emailAuth.js";
import runsRoutes from "./routes/runs.js";
import leaderboardRoutes from "./routes/leaderboard.js";
import rainRoutes from "./routes/rain.js";
import { registerSocketHandlers } from "./socket.js";

const app = express();
const FRONTEND = process.env.FRONTEND_URL ?? "http://localhost:5173";

// Render sits behind a proxy; without this every user looks like the same IP
app.set("trust proxy", 1);

app.use(cors({ origin: FRONTEND }));
app.use(express.json());

const minutes = (n: number) => n * 60 * 1000;

// everything under /api: 300 requests per 15 min per IP
const apiLimiter = rateLimit({
  windowMs: minutes(15),
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, slow down." },
});

// login/register: 20 per 15 min per IP (stops password guessing)
const authLimiter = rateLimit({
  windowMs: minutes(15),
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again in a few minutes." },
});

// anything that sends an email: 5 per hour per IP (protects your Brevo quota)
const mailLimiter = rateLimit({
  windowMs: minutes(60),
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many email requests. Try again later." },
});

app.use("/api", apiLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/forgot", mailLimiter);
app.use("/api/auth/resend", mailLimiter);

app.use("/api/auth", authRouter);
app.use("/api/auth", emailAuthRoutes);
app.use("/api/runs", runsRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/rain", rainRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/db-health", async (req, res) => {
  const result = await pool.query("SELECT NOW()");
  res.json({ time: result.rows[0].now });
});

// Socket.IO needs the raw http server, not just the express app
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: FRONTEND } });
registerSocketHandlers(io);

const PORT = Number(process.env.PORT) || 4000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});