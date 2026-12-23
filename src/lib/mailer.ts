import nodemailer from "nodemailer";

export const mailConfigured = () => !!(process.env.EMAIL_HOST && process.env.APP_URL);

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type LinkMail = {
  to: string;
  greeting: string;
  subject: string;
  path: string;
  intro: string;
  button: string;
  footer: string;
};

const sendLink = async ({ to, greeting, subject, path, intro, button, footer }: LinkMail) => {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD, EMAIL_FROM, APP_URL } = process.env;
  const port = Number(EMAIL_PORT) || 587;
  const transport = nodemailer.createTransport({
    host: EMAIL_HOST,
    port,
    secure: port === 465,
    ...(EMAIL_USER && { auth: { user: EMAIL_USER, pass: EMAIL_PASSWORD } }),
  });

  // APP_URL, never the request's Host header: that one can be forged to steal the token.
  const link = new URL(path, APP_URL).href;

  await transport.sendMail({
    from: EMAIL_FROM || EMAIL_USER,
    to: { name: "", address: to }, // an object skips address parsing of user input
    subject,
    text: `${greeting}\n\n${intro}\n\n${link}\n\n${footer}`,
    html: `<!doctype html><html lang="tr"><body style="margin:0;padding:32px 16px;background:#f6f8f7;font-family:Arial,sans-serif;color:#12211c">
<table role="presentation" align="center" width="480" style="max-width:480px;width:100%;background:#ffffff;border:1px solid #d8dfdc" cellpadding="0" cellspacing="0">
<tr><td style="padding:20px 28px;background:#113229;color:#ffffff;font-size:18px;font-weight:bold">IMS</td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">
<p style="margin:0 0 16px">${escapeHtml(greeting)}</p>
<p style="margin:0 0 24px">${intro}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#165542" style="padding:12px 24px"><a href="${link}" style="color:#ffffff;text-decoration:none;font-weight:bold">${button}</a></td></tr></table>
<p style="margin:24px 0 0;font-size:13px;color:#56665f">${footer}</p>
</td></tr></table></body></html>`,
  });
};

export const sendPasswordReset = (to: string, name: string, token: string) =>
  sendLink({
    to,
    greeting: `Merhaba ${name},`,
    subject: "IMS şifre sıfırlama",
    path: `/reset-password?token=${encodeURIComponent(token)}`,
    intro:
      "IMS hesabınız için şifre sıfırlama istendi. Bağlantı 30 dakika geçerli ve bir kez kullanılabilir.",
    button: "Yeni şifre belirle",
    footer: "Bu isteği siz yapmadıysanız bir şey yapmanız gerekmez, şifreniz değişmez.",
  });

// No name here: anyone can sign up with someone else's address and put any text in it.
export const sendEmailVerification = (to: string, token: string) =>
  sendLink({
    to,
    greeting: "Merhaba,",
    subject: "IMS hesabınızı doğrulayın",
    path: `/verify-email?token=${encodeURIComponent(token)}`,
    intro:
      "Bu adresle bir IMS hesabı açıldı. Hesabı kullanmaya devam etmek için 7 gün içinde doğrulayın.",
    button: "Hesabımı doğrula",
    footer: "Bu hesabı siz açmadıysanız bir şey yapmanız gerekmez, doğrulanmayan hesap silinir.",
  });
