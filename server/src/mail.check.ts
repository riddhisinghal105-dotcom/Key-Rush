import { sendMail } from "./mailer.js";

const ok = await sendMail(
  process.env.MAIL_FROM as string,
  "Key Rush test",
  "<p>It works. Email sending is set up.</p>"
);
console.log("sent:", ok);