const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  // Fallback to console logger for testing and development
  return {
    sendMail: async (mailOptions) => {
      console.log('----------------------------------------------------');
      console.log(`[Email Simulation] To: ${mailOptions.to}`);
      console.log(`[Email Simulation] Subject: ${mailOptions.subject}`);
      console.log(`[Email Simulation] Text: ${mailOptions.text || '(HTML email)'}`);
      console.log('----------------------------------------------------');
      return { messageId: `mock_${Date.now()}` };
    }
  };
};

const transporter = createTransporter();

module.exports = transporter;
