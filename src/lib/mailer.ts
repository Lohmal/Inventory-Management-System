import nodemailer from "nodemailer";

export const mailConfigured = () => !!(process.env.EMAIL_HOST && process.env.APP_URL);

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const sendPasswordReset = async (to: string, name: string, token: string) => {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD, EMAIL_FROM, APP_URL } = process.env;
  const port = Number(EMAIL_PORT) || 587;
  const transport = nodemailer.createTransport({
    host: EMAIL_HOST,
    port,
    secure: port === 465,
    ...(EMAIL_USER && { auth: { user: EMAIL_USER, pass: EMAIL_PASSWORD } }),
  });

  // APP_URL, never the request's Host header: that one can be forged to steal the token.
  const link = new URL(`/reset-password?token=${encodeURIComponent(token)}`, APP_URL).href;
  const text = `Merhaba ${name},

IMS hesabınız için şifre sıfırlama istendi. Yeni şifrenizi belirlemek için 30 dakika içinde şu bağlantıyı açın:

${link}

Bu isteği siz yapmadıysanız bir şey yapmanız gerekmez, şifreniz değişmez.`;

  await transport.sendMail({
    from: EMAIL_FROM || EMAIL_USER,
    to: { name: "", address: to }, // an object skips address parsing of user input
    subject: "IMS şifre sıfırlama",
    text,
    html: `<!doctype html><html lang="tr"><body style="margin:0;padding:32px 16px;background:#f6f8f7;font-family:Arial,sans-serif;color:#12211c">
<table role="presentation" align="center" width="480" style="max-width:480px;width:100%;background:#ffffff;border:1px solid #d8dfdc" cellpadding="0" cellspacing="0">
<tr><td style="padding:20px 28px;background:#113229;color:#ffffff;font-size:18px;font-weight:bold">IMS</td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">
<p style="margin:0 0 16px">Merhaba ${escapeHtml(name)},</p>
<p style="margin:0 0 24px">IMS hesabınız için şifre sıfırlama istendi. Bağlantı 30 dakika geçerli ve bir kez kullanılabilir.</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#165542" style="padding:12px 24px"><a href="${link}" style="color:#ffffff;text-decoration:none;font-weight:bold">Yeni şifre belirle</a></td></tr></table>
<p style="margin:24px 0 0;font-size:13px;color:#56665f">Bu isteği siz yapmadıysanız bir şey yapmanız gerekmez, şifreniz değişmez.</p>
</td></tr></table></body></html>`,
  });
};
