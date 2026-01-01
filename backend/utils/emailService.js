const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendVerificationEmail = async (email, token) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Email Verification - Pizza App',
    html: `
      <h2>Email Verification</h2>
      <p>Thank you for registering with Pizza App!</p>
      <p>Please click the link below to verify your email:</p>
      <a href="http://localhost:5000/api/auth/verify-email/${token}">Verify Email</a>
      <p>This link will expire in 24 hours.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

const sendPasswordResetEmail = async (email, token) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Password Reset - Pizza App',
    html: `
      <h2>Password Reset</h2>
      <p>You requested a password reset for your Pizza App account.</p>
      <p>Please click the link below to reset your password:</p>
      <a href="http://localhost:3000/reset-password/${token}">Reset Password</a>
      <p>This link will expire in 1 hour.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

const sendLowStockEmail = async (productName, currentStock, threshold) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.ADMIN_EMAIL,
    subject: 'Low Stock Alert - Pizza App',
    html: `
      <h2>Low Stock Alert</h2>
      <p>The following product is running low on stock:</p>
      <ul>
        <li><strong>Product:</strong> ${productName}</li>
        <li><strong>Current Stock:</strong> ${currentStock}</li>
        <li><strong>Threshold:</strong> ${threshold}</li>
      </ul>
      <p>Please restock this item soon to avoid order disruptions.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendLowStockEmail,
};
