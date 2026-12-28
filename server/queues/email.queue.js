import nodemailer from 'nodemailer';
import logger from '../utils/logger.js';

// ---------------------------------------------------------------------------
// Transport — configured from environment variables.
// Supports any SMTP provider (Gmail, Resend SMTP, SendGrid, Mailgun, etc.)
// If SMTP credentials are not provided, falls back to Ethereal (a test inbox)
// and logs the preview URL so you can still see emails during development.
// ---------------------------------------------------------------------------

let _transporter = null;

async function getTransporter() {
  if (_transporter) return _transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    _transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    logger.info({ host: process.env.SMTP_HOST }, 'Email transport configured via SMTP');
  } else {
    // Create an Ethereal test account so emails are captured and viewable
    const testAccount = await nodemailer.createTestAccount();
    _transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
    logger.info(
      { user: testAccount.user },
      'No SMTP credentials found — using Ethereal test inbox. Set SMTP_HOST, SMTP_USER, SMTP_PASS to send real emails.'
    );
  }

  return _transporter;
}

// ---------------------------------------------------------------------------
// Email templates
// ---------------------------------------------------------------------------

function buildSubjectAndHtml(jobName, data) {
  const appName = 'SupportFlow';
  const appUrl  = process.env.CLIENT_URL || 'http://localhost:5173';

  switch (jobName) {
    case 'email:invitation':
      return {
        subject: `You've been invited to join ${appName}`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px 24px">
            <h2 style="color:#4f46e5;margin-bottom:8px">${appName}</h2>
            <p style="color:#374151;font-size:15px">You've been invited to join an organization on SupportFlow.</p>
            <p style="color:#374151;font-size:15px">Click the button below to accept your invitation. It expires in 7 days.</p>
            <a href="${appUrl}/accept-invite?token=${data.token}"
               style="display:inline-block;margin:24px 0;padding:12px 28px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px">
              Accept Invitation
            </a>
            <p style="color:#9ca3af;font-size:13px">If you didn't expect this email, you can safely ignore it.</p>
            <p style="color:#9ca3af;font-size:12px">Or copy this link: ${appUrl}/accept-invite?token=${data.token}</p>
          </div>`,
      };

    case 'email:password_reset':
      return {
        subject: `Reset your ${appName} password`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px 24px">
            <h2 style="color:#4f46e5;margin-bottom:8px">${appName}</h2>
            <p style="color:#374151;font-size:15px">Hi ${data.name || ''},</p>
            <p style="color:#374151;font-size:15px">We received a request to reset your password. Click below — this link expires in 1 hour.</p>
            <a href="${appUrl}/reset-password?token=${data.token}"
               style="display:inline-block;margin:24px 0;padding:12px 28px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px">
              Reset Password
            </a>
            <p style="color:#9ca3af;font-size:13px">If you didn't request this, ignore this email — your password won't change.</p>
          </div>`,
      };

    case 'email:welcome':
      return {
        subject: `Welcome to ${appName}!`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px 24px">
            <h2 style="color:#4f46e5;margin-bottom:8px">Welcome, ${data.name || 'there'}! 👋</h2>
            <p style="color:#374151;font-size:15px">Your account is ready. Create or join an organization to start managing support tickets.</p>
            <a href="${appUrl}"
               style="display:inline-block;margin:24px 0;padding:12px 28px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px">
              Go to SupportFlow
            </a>
          </div>`,
      };

    case 'email:ticket_created':
      return {
        subject: `Your support ticket has been received — ${appName}`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px 24px">
            <h2 style="color:#4f46e5;margin-bottom:8px">${appName}</h2>
            <p style="color:#374151;font-size:15px">We've received your support request and our team will get back to you shortly.</p>
            <a href="${appUrl}/tickets"
               style="display:inline-block;margin:24px 0;padding:12px 28px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px">
              View Ticket
            </a>
          </div>`,
      };

    case 'email:ticket_assigned':
      return {
        subject: `A ticket has been assigned to you — ${appName}`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px 24px">
            <h2 style="color:#4f46e5;margin-bottom:8px">${appName}</h2>
            <p style="color:#374151;font-size:15px">A support ticket has been assigned to you. Please review it and respond as soon as possible.</p>
            <a href="${appUrl}/tickets"
               style="display:inline-block;margin:24px 0;padding:12px 28px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px">
              View Ticket
            </a>
          </div>`,
      };

    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Public API — same interface as the old no-op stub
// ---------------------------------------------------------------------------

export const enqueueEmail = async (jobName, data) => {
  const template = buildSubjectAndHtml(jobName, data);
  if (!template) {
    logger.warn({ jobName }, 'Unknown email job type — skipped');
    return;
  }

  const to = data.email || data.to;
  if (!to) {
    logger.warn({ jobName, data }, 'Email job has no recipient — skipped');
    return;
  }

  try {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_FROM_NAME || 'SupportFlow'}" <${process.env.EMAIL_FROM || 'noreply@supportflow.app'}>`,
      to,
      subject: template.subject,
      html: template.html,
    });

    // Ethereal preview URL — visible in dev logs
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) {
      logger.info({ jobName, to, preview }, 'Email sent (Ethereal) — open preview URL to view');
    } else {
      logger.info({ jobName, to, messageId: info.messageId }, 'Email sent');
    }
  } catch (err) {
    // Email failures must never crash the main request flow
    logger.error({ jobName, to: data.email, err: err.message }, 'Failed to send email');
  }
};
