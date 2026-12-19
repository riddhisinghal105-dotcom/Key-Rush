import { Router } from "express";
import { pool } from "../db.js";
import { redis } from "../redis.js";
import { requireAuth } from "../middleware/auth.js";
import type { AuthRequest } from "../middleware/auth.js";

const router = Router();

// save a score (login required)
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const score = Number(req.body?.score);
  const durationMs = Number(req.body?.durationMs);

  if (!Number.isInteger(score) || score <= 0 || score % 10 !== 0) {
    return res.status(400).json({ error: "Invalid score" });
  }
  if (!(durationMs >= 3000) || durationMs > 30 * 60 * 1000) {
    return res.status(400).json({ error: "Invalid duration" });
  }
  // letters spawn at most every 450ms, so pops are capped
  const maxPops = Math.floor(durationMs / 450) + 3;
  if (score / 10 > maxPops) {
    return res.status(400).json({ error: "Score not plausible" });
  }

  try {
    const u = await pool.query("SELECT username FROM users WHERE id = $1", [req.userId]);
    if (!u.rows[0]) return res.status(404).json({ error: "User not found" });
    await redis.zadd("lb:rain", "GT", score, u.rows[0].username);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// top 10 (public)
router.get("/", async (_req, res) => {
  try {
    const flat = await redis.zrevrange("lb:rain", 0, 9, "WITHSCORES");
    const top = [];
    for (let i = 0; i < flat.length; i += 2) {
      top.push({ rank: i / 2 + 1, username: flat[i], score: Number(flat[i + 1]) });
    }
    res.json(top);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;