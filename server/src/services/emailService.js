import nodemailer from 'nodemailer';
import { getAllConfig } from '../repositories/usersRepo.js';

const getTransporter = async () => {
  const configs = getAllConfig.all();
  const config = {};
  configs.forEach(c => config[c.key] = c.value);

  return nodemailer.createTransport({
host: config.email_host || process.env.SMTP_HOST || 'smtp.gmail.com',
port: parseInt(config.email_port || process.env.SMTP_PORT || '587'),
secure: false, // For port 587, secure is false but `requireTLS` is true
requireTLS: true,
auth: {
  user: config.email_user || process.env.SMTP_USER,
  pass: config.email_pass || process.env.SMTP_PASS,
},
tls: {
  minVersion: 'TLSv1.2', // Ensure modern security
  rejectUnauthorized: false, // Keep existing setting for self-signed certs, if any
},
});
};

export async function sendEmail(to, subject, text) {
  try {
    const transporter = await getTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_USER || 'noreply@example.com',
      to,
      subject,
      text,
    });
    return { success: true };
  } catch (error) {
    console.error('Email send error:', error);
    throw new Error(`Failed to send email: ${error.message}`); // Throw a new error to be handled upstream
  }
}

export async function testEmailConnection() {
  try {
    const transporter = await getTransporter();
    await transporter.verify();
    return { connected: true, message: 'Email service is connected' };
  } catch (error) {
    return { connected: false, message: error.message };
  }
}