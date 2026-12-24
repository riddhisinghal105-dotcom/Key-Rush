import { sendMail } from "./mailer.js";

const ok = await sendMail(
  "another_inbox@example.com",
  "Key Rush test 2",
  "<p>Second test.</p>"
);
console.log("sent:", ok);