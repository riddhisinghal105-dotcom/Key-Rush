import express from "express";
import cors from "cors";
import { pool } from "./db.js";
import authRouter from "./routes/auth.js";
import runsRoutes from "./routes/runs.js";
import leaderboardRoutes from "./routes/leaderboard.js";


const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/runs", runsRoutes);
app.use("/api/leaderboard", leaderboardRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/db-health", async (req, res) => {
  const result = await pool.query("SELECT NOW()");
  res.json({ time: result.rows[0].now });
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});