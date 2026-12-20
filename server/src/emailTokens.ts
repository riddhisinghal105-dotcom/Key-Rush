import crypto from "crypto";
import { pool } from "./db.js";
import { sendMail } from "./mailer.js";

const FRONTEND = process.env.FRONTEND_URL ?? "http://localhost:5173";

function hash(t: string) {
  return crypto.createHash("sha256").update(t).digest("hex");
}

// creates a token, stores only its hash, emails the raw token in a link
export async function sendTokenMail(
  userId: number,
  email: string,
  kind: "verify" | "reset"
) {
  const token = crypto.randomBytes(32).toString("hex");
  const hours = kind === "verify" ? 24 : 1;
  await pool.query("DELETE FROM email_tokens WHERE user_id = $1 AND kind = $2", [userId, kind]);
  await pool.query(
    `INSERT INTO email_tokens (user_id, token_hash, kind, expires_at)
     VALUES ($1, $2, $3, now() + ($4 || ' hours')::interval)`,
    [userId, hash(token), kind, String(hours)]
  );

  const link = `${FRONTEND}/#${kind}=${token}`;
  const subject = kind === "verify" ? "Verify your Key Rush email" : "Reset your Key Rush password";
  const text =
    kind === "verify"
      ? "Click to verify your email and start racing."
      : "Click to choose a new password. If this wasn't you, ignore this email.";
  const button = kind === "verify" ? "Verify email" : "Reset password";
  return sendMail(
    email,
    subject,
    `<p>${text}</p><p><a href="${link}">${button}</a></p><p>This link expires in ${hours} hour(s).</p>`
  );
}

// checks a token; if valid, deletes it and returns the user id
export async function consumeToken(token: string, kind: "verify" | "reset") {
  const r = await pool.query(
    `DELETE FROM email_tokens
     WHERE token_hash = $1 AND kind = $2 AND expires_at > now()
     RETURNING user_id`,
    [hash(token), kind]
  );
  return r.rows[0]?.user_id as number | undefined;
}