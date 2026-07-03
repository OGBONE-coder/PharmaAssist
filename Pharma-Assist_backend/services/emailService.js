// services/emailService.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

const sendInvitationEmail = async (to, token, pharmacieNom) => {
  const link = `${process.env.FRONTEND_URL}/register?token=${token}`;
  const mailOptions = {
    from: `PharmaAssist <${process.env.EMAIL_USER}>`,
    to,
    subject: `Invitation à gérer la pharmacie ${pharmacieNom}`,
    html: `
      <h1>Bienvenue sur PharmaAssist</h1>
      <p>Vous avez été invité à gérer la pharmacie <strong>${pharmacieNom}</strong>.</p>
      <p>Cliquez sur le lien ci-dessous pour créer votre compte et définir votre mot de passe :</p>
      <a href="${link}" style="display:inline-block; background:#009E60; color:white; padding:10px 20px; border-radius:6px; text-decoration:none;">Créer mon compte</a>
      <p>Ce lien expire dans 7 jours.</p>
      <p>Si vous n'avez pas demandé cette invitation, ignorez cet email.</p>
    `,
  };
  await transporter.sendMail(mailOptions);
};

module.exports = { sendInvitationEmail };