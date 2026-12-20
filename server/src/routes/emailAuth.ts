import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { sendTokenMail, consumeToken } from "../emailTokens.js";

const router = Router();

// click on the verify link
router.post("/verify", async (req, res) => {
  const token = String(req.body?.token ?? "");
  const userId = token ? await consumeToken(token, "verify") : undefined;
  if (!userId) return res.status(400).json({ error: "Link is invalid or expired" });
  await pool.query("UPDATE users SET email_verified = true WHERE id = $1", [userId]);
  res.json({ ok: true });
});

// send the verify mail again
router.post("/resend", async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const u = await pool.query("SELECT id, email_verified FROM users WHERE email = $1", [email]);
  if (u.rows[0] && !u.rows[0].email_verified) {
    await sendTokenMail(u.rows[0].id, email, "verify");
  }
  // same answer either way, so nobody can test which emails exist
  res.json({ ok: true });
});

// "forgot password"
router.post("/forgot", async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const u = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (u.rows[0]) await sendTokenMail(u.rows[0].id, email, "reset");
  res.json({ ok: true });
});

// set the new password
router.post("/reset", async (req, res) => {
  const token = String(req.body?.token ?? "");
  const password = String(req.body?.password ?? "");
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
  const userId = token ? await consumeToken(token, "reset") : undefined;
  if (!userId) return res.status(400).json({ error: "Link is invalid or expired" });
  const hash = await bcrypt.hash(password, 10);
  await pool.query("UPDATE users SET password_hash = $1, email_verified = true WHERE id = $2", [hash, userId]);
  res.json({ ok: true });
});

export default router;