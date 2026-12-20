import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/auth.js";
import type { AuthRequest } from "../middleware/auth.js";
import { sendTokenMail } from "../emailTokens.js";

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  const email = String(req.body.email ?? "").trim().toLowerCase();

  if (!username || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email" });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email",
      [username, email, passwordHash]
    );
    const newUser = result.rows[0];

    // send the verification email (don't block signup if it fails)
    sendTokenMail(newUser.id, email, "verify").catch(console.error);

    res.status(201).json(newUser);
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Email or username already taken" });
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { password } = req.body;
    const email = String(req.body.email ?? "").trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    // 1. find the user by email
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // 2. compare typed password with the stored hash
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // 3. email must be verified
    if (!user.email_verified) {
      return res
        .status(403)
        .json({ error: "Please verify your email first. Check your inbox." });
    }

    // 4. create the token (valid 7 days)
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, {
      expiresIn: "7d",
    });

    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/me", requireAuth, (req: AuthRequest, res) => {
  res.json({ userId: req.userId });
});

export default router;