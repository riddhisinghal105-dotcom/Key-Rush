import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import type { AuthRequest } from "../middleware/auth.js";
import { validateRun } from "../validateRun.js";
import { redis } from "../redis.js";

const router = Router();

// Save a run (must be logged in)
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { wpm, accuracy, durationMs, textLength, keystrokes, mode } = req.body;

    if (wpm == null || accuracy == null || !durationMs || !textLength) {
      return res.status(400).json({ error: "Missing fields" });
    }

    // recompute everything from the keystroke log
    const check = validateRun({
      wpm: Number(wpm),
      accuracy: Number(accuracy),
      durationMs: Number(durationMs),
      keystrokes: keystrokes ?? [],
    });

    if (!check.ok) {
      return res.status(400).json({ error: `Run rejected: ${check.reason}` });
    }

    // save the SERVER's numbers, not the client's
    const result = await pool.query(
      `INSERT INTO runs (user_id, wpm, accuracy, duration_ms, text_length, keystrokes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, wpm, accuracy, created_at`,
      [req.userId, check.wpm, check.accuracy, durationMs, textLength, JSON.stringify(keystrokes)]
    );

    // update the leaderboards
    try {
      const u = await pool.query("SELECT username FROM users WHERE id = $1", [req.userId]);
      if (u.rows[0]) {
        const name = u.rows[0].username;
        await redis.zadd("lb:alltime", "GT", check.wpm, name);

        if (mode === "daily") {
          const dailyKey = `lb:daily:${new Date().toISOString().slice(0, 10)}`;
          await redis.zadd(dailyKey, "GT", check.wpm, name);
          await redis.expire(dailyKey, 7 * 24 * 60 * 60);
        }
      }
    } catch (e) {
      console.error("Leaderboard update failed:", e);
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Get my runs (newest first)
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      `SELECT id, wpm, accuracy, duration_ms, text_length, created_at
       FROM runs WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// My best run (for ghost mode)
router.get("/best", requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      `SELECT wpm, keystrokes FROM runs
       WHERE user_id = $1 ORDER BY wpm DESC LIMIT 1`,
      [req.userId]
    );
    res.json(result.rows[0] ?? null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// consecutive-day streak (UTC days)
router.get("/streak", requireAuth, async (req: AuthRequest, res) => {
  try {
    const r = await pool.query(
      `SELECT DISTINCT to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS d
       FROM runs WHERE user_id = $1
       ORDER BY d DESC LIMIT 400`,
      [req.userId]
    );
    const days = new Set<string>(r.rows.map((x) => x.d));

    const dayBefore = (s: string) =>
      new Date(new Date(s + "T00:00:00Z").getTime() - 86_400_000).toISOString().slice(0, 10);

    const today = new Date().toISOString().slice(0, 10);
    const playedToday = days.has(today);
    let cursor = playedToday ? today : dayBefore(today);

    let streak = 0;
    while (days.has(cursor)) {
      streak++;
      cursor = dayBefore(cursor);
    }
    res.json({ streak, playedToday });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;