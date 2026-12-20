import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { pool } from "./db.js";
import authRouter from "./routes/auth.js";
import runsRoutes from "./routes/runs.js";
import leaderboardRoutes from "./routes/leaderboard.js";
import { registerSocketHandlers } from "./socket.js";
import rainRoutes from "./routes/rain.js";
import emailAuthRoutes from "./routes/emailAuth.js";

const app = express();
const FRONTEND = process.env.FRONTEND_URL ?? "http://localhost:5173";

app.use(cors({ origin: FRONTEND }));
app.use(express.json());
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