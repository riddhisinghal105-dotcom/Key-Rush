import "dotenv/config";

// sends one email through Brevo's HTTP API (no extra package needed)
export async function sendMail(to: string, subject: string, html: string) {
  const key = process.env.BREVO_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) {
    console.error("Mail not configured (BREVO_API_KEY / MAIL_FROM missing)");
    return false;
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "Key Rush", email: from },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    console.error("Brevo error:", res.status, await res.text());
    return false;
  }
  return true;
}