import { Router } from "express";
import { redis } from "../redis.js";

const router = Router();

// GET /api/leaderboard?board=alltime|daily
router.get("/", async (req, res) => {
  try {
    const key =
      req.query.board === "daily"
        ? `lb:daily:${new Date().toISOString().slice(0, 10)}`
        : "lb:alltime";

    // returns [name, score, name, score, ...] highest first
    const flat = await redis.zrevrange(key, 0, 9, "WITHSCORES");

    const top = [];
    for (let i = 0; i < flat.length; i += 2) {
      top.push({
        rank: i / 2 + 1,
        username: flat[i],
        wpm: Number(flat[i + 1]),
      });
    }
    res.json(top);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;