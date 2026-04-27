// c:\Users\hp\Desktop\S2creation\backend\utils\emailTemplates.js
const brandColors = {
  primary: '#6C63FF',
  bgDark: '#0D0D1A',
  cardDark: '#13132A',
  textLight: '#E2E8F0'
};

const baseTemplate = (title, content, senderName, senderTitle) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Inter', sans-serif; background-color: ${brandColors.bgDark}; color: ${brandColors.textLight}; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background-color: ${brandColors.cardDark}; border-radius: 8px; overflow: hidden; border: 1px solid #2A2A4A; }
    .header { background-color: ${brandColors.primary}; padding: 20px; text-align: center; }
    .header h1 { margin: 0; color: white; font-size: 24px; }
    .content { padding: 30px; line-height: 1.6; }
    .footer { padding: 20px; text-align: center; font-size: 12px; color: #888; border-top: 1px solid #2A2A4A; }
    .button { display: inline-block; padding: 10px 20px; background-color: ${brandColors.primary}; color: white; text-decoration: none; border-radius: 4px; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>S2 Creative Solutions</h1>
    </div>
    <div class="content">
      <h2>${title}</h2>
      ${content}
      <br><br>
      Best regards,<br>
      ${senderName || 'The S2 Creative Solutions Team'}<br>
      ${senderTitle || ''}
    </div>
    <div class="footer">
      <p>S2 Creative Solutions</p>
      <p>Shashidhar Biradar — Full Stack Developer & Social Media Manager</p>
      <p>Samruddhi Katkar — Data Analyst, Developer & Social Media Manager</p>
    </div>
  </div>
</body>
</html>
`;

exports.welcomeEmail = (name, email, password, loginUrl, adminName, adminTitle) => {
  const content = `
    <p>Hi ${name},</p>
    <p>Welcome to the S2 Creative Solutions Client Portal! Your account has been created successfully.</p>
    <p>Here are your login credentials:</p>
    <ul>
      <li><strong>Email:</strong> ${email}</li>
      <li><strong>Temporary Password:</strong> ${password}</li>
    </ul>
    <p>Please log in and change your password as soon as possible.</p>
    <a href="${loginUrl}" class="button">Log In to Portal</a>
  `;
  return baseTemplate('Welcome to Your Client Portal', content, adminName, adminTitle);
};

exports.resetPasswordEmail = (resetUrl) => {
  const content = `
    <p>You requested a password reset. Click the button below to reset your password. This link is valid for 1 hour.</p>
    <a href="${resetUrl}" class="button">Reset Password</a>
    <p>If you didn't request this, you can safely ignore this email.</p>
  `;
  return baseTemplate('Password Reset Request', content);
};
