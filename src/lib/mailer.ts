import nodemailer from 'nodemailer';
import { prisma } from './prisma';
import { decryptSecret } from './crypto';

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>;
}

export async function getSmtpTransporter() {
  const settings = await prisma.studioSettings.findUnique({ where: { id: 'default' } });
  if (!settings || !settings.smtpHost || !settings.smtpUser || !settings.smtpPassEncrypted) {
    return null;
  }

  const password = decryptSecret(settings.smtpPassEncrypted);
  if (!password) return null;

  const transporter = nodemailer.createTransport({
    host: settings.smtpHost,
    port: settings.smtpPort || 587,
    secure: Boolean(settings.smtpSecure),
    auth: {
      user: settings.smtpUser,
      pass: password,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });

  const fromEmail = settings.smtpFromEmail || settings.smtpUser;
  const fromName = settings.smtpFromName || settings.studioName || 'Aurelia Interiors';

  return { transporter, fromEmail, fromName, settings };
}

export async function sendStudioEmail(options: SendMailOptions): Promise<{ sent: boolean; messageId?: string; reason?: string }> {
  const mailSetup = await getSmtpTransporter();
  if (!mailSetup) {
    return { sent: false, reason: 'SMTP gateway is not configured in Admin Settings.' };
  }

  const info = await mailSetup.transporter.sendMail({
    from: `"${mailSetup.fromName}" <${mailSetup.fromEmail}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
    attachments: options.attachments,
  });

  return { sent: true, messageId: info.messageId };
}
