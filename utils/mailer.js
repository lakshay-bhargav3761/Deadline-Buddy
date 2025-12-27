const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.office365.com",
  port: 587,
  secure: false, // must be false for STARTTLS
  auth: {
    user: process.env.EMAIL_USER, // outlook email
    pass: process.env.EMAIL_PASS  // APP PASSWORD (not normal password)
  },
  tls: {
    rejectUnauthorized: false
  }
});

// ✅ Verify connection on startup
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Outlook SMTP error:", error.message);
  } else {
    console.log("✅ Outlook email ready");
  }
});

const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({
    from: `"Deadline Buddy" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  });
};

module.exports = { sendEmail };
