import { Resend } from "resend";
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
export const sendMail = async ({ to, subject, html }) => {
  try {
    if (!resend) {
      console.warn("⚠️ SMTP/Resend not configured. Skipping email.");
      return null;
    }
    const response = await resend.emails.send({
      from: "LMS-SHNOOR@lms.shnoor.com",
      to,
      subject,
      html,
    });
    return response;
  } catch (error) {
    console.error("Resend Email Error:", error);
    throw error;
  }
};
