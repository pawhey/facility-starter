import { testEmailConnection } from '../services/emailService.js';

export async function getEmailStatus(req, res) {
  try {
    const status = await testEmailConnection();
    res.json(status);
  } catch (error) {
    res.status(500).json({ connected: false, message: error.message });
  }
}