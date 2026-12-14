import { sendMail, type Mail } from './mailer.js';

export async function sendWithoutFailing(mail: Mail) {
  try {
    await sendMail(mail);
  } catch (error) {
    console.error(error);
  }
}
