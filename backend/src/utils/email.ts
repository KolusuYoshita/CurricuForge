import nodemailer from 'nodemailer';
import { config } from '../config/config';

const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  secure: false,
  auth: { user: config.email.user, pass: config.email.pass },
});

export const sendEmail = async (to: string, subject: string, html: string): Promise<void> => {
  await transporter.sendMail({ from: config.email.from, to, subject, html });
};

export const passwordResetEmail = (resetUrl: string): string => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0d0f1a;color:#fff;padding:40px;border-radius:12px">
    <div style="text-align:center;margin-bottom:32px">
      <div style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);padding:12px 16px;border-radius:12px">
        <span style="color:#fff;font-weight:800;font-size:18px">CurricuForge</span>
      </div>
    </div>
    <h2 style="color:#a78bfa;margin-bottom:16px">Reset Your Password</h2>
    <p style="color:#9ca3af;line-height:1.6">You requested a password reset. Click the button below (expires in 1 hour):</p>
    <div style="text-align:center;margin:32px 0">
      <a href="${resetUrl}" style="background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;padding:14px 32px;text-decoration:none;border-radius:10px;display:inline-block;font-weight:700">Reset Password</a>
    </div>
    <p style="color:#4b5563;font-size:12px;text-align:center">If you did not request this, please ignore this email.</p>
  </div>
`;

export const verificationEmail = (verifyUrl: string, fullName: string): string => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0d0f1a;color:#fff;padding:40px;border-radius:12px">
    <div style="text-align:center;margin-bottom:32px">
      <div style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);padding:12px 16px;border-radius:12px">
        <span style="color:#fff;font-weight:800;font-size:18px">CurricuForge</span>
      </div>
    </div>
    <h2 style="color:#a78bfa;margin-bottom:8px">Verify your email address</h2>
    <p style="color:#9ca3af;line-height:1.6">Hi ${fullName}, thanks for signing up! Please verify your email to activate your account.</p>
    <div style="text-align:center;margin:32px 0">
      <a href="${verifyUrl}" style="background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;padding:14px 32px;text-decoration:none;border-radius:10px;display:inline-block;font-weight:700">Verify Email Address</a>
    </div>
    <p style="color:#6b7280;font-size:13px">This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.</p>
    <p style="color:#4b5563;font-size:12px;text-align:center;margin-top:24px">© ${new Date().getFullYear()} CurricuForge</p>
  </div>
`;
