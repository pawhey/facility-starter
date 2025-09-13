import twilio from 'twilio';
import { sendEmail } from './emailService.js';
import { getAllConfig } from '../repositories/usersRepo.js';

const getTwilioClient = () => {
  const configs = getAllConfig.all();
  const config = {};
  configs.forEach(c => config[c.key] = c.value);

  const sid = config.twilio_sid || process.env.TWILIO_ACCOUNT_SID;
  const token = config.twilio_token || process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) return null;
  return twilio(sid, token);
};

export async function sendWhatsApp(to, message) {
  try {
    const client = getTwilioClient();
    if (!client) {
      throw new Error('Twilio configuration incomplete. Please check environment variables.');
    }

    const configs = getAllConfig.all();
    const config = {};
    configs.forEach(c => config[c.key] = c.value);

    const from = `whatsapp:${config.twilio_phone || process.env.TWILIO_PHONE}`;
    const toNumber = `whatsapp:${to}`;

    await client.messages.create({
      body: message,
      from,
      to: toNumber,
    });
    return { success: true };
  } catch (error) {
    console.error('WhatsApp send error:', error);
    return { success: false, error: error.message };
  }
}

export async function sendNotification({ email, phone, subject, message }) {
  const results = { email: null, whatsapp: null };

  if (email && subject && message) {
    results.email = await sendEmail(email, subject, message);
  }

  if (phone && message) {
    results.whatsapp = await sendWhatsApp(phone, message);
  }

  return results;
}