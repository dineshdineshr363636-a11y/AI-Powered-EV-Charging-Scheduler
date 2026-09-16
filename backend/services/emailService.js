const transporter = require('../config/email');

class EmailService {
  /**
   * Send Booking Confirmation Email
   */
  static async sendBookingConfirmation(user, booking, station) {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <div style="background-color: #059669; padding: 15px; border-radius: 6px; text-align: center; color: white;">
          <h2>EV Charging Booking Confirmed!</h2>
        </div>
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>Your EV charging slot has been reserved and confirmed successfully. Here are your booking details:</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <tr style="border-bottom: 1px solid #edf2f7;"><td style="padding: 8px; color: #718096;">Booking Reference:</td><td style="padding: 8px; font-weight: bold;">${booking.bookingReference}</td></tr>
          <tr style="border-bottom: 1px solid #edf2f7;"><td style="padding: 8px; color: #718096;">Station:</td><td style="padding: 8px; font-weight: bold;">${station ? station.name : 'EV Hub'}</td></tr>
          <tr style="border-bottom: 1px solid #edf2f7;"><td style="padding: 8px; color: #718096;">Date:</td><td style="padding: 8px;">${booking.bookingDate}</td></tr>
          <tr style="border-bottom: 1px solid #edf2f7;"><td style="padding: 8px; color: #718096;">Slot Time:</td><td style="padding: 8px;">${booking.startTime} - ${booking.endTime}</td></tr>
          <tr style="border-bottom: 1px solid #edf2f7;"><td style="padding: 8px; color: #718096;">Amount Paid:</td><td style="padding: 8px; color: #059669; font-weight: bold;">₹${booking.amount}</td></tr>
        </table>
        <p style="margin-top: 20px; font-size: 13px; color: #718096;">Please arrive 5 minutes before your scheduled slot. Show the QR pass in your dashboard to plug in.</p>
      </div>
    `;

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || '"AI EV Charging Scheduler" <noreply@evscheduler.com>',
        to: user.email,
        subject: `Booking Confirmed: ${booking.bookingReference} - ${station ? station.name : 'EV Station'}`,
        html: htmlContent
      });
    } catch (err) {
      console.warn(`[Email Service Warning] Failed to send email to ${user.email}: ${err.message}`);
    }
  }

  /**
   * Send Booking Cancellation Email
   */
  static async sendBookingCancellation(user, booking, reason) {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <div style="background-color: #e53e3e; padding: 15px; border-radius: 6px; text-align: center; color: white;">
          <h2>EV Slot Booking Cancelled</h2>
        </div>
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>Your booking <strong>${booking.bookingReference}</strong> for ${booking.bookingDate} (${booking.startTime}) has been cancelled.</p>
        <p>Reason: ${reason || 'User requested cancellation'}</p>
        <p>If applicable, any refund will be processed back to your original payment source within 3-5 business days.</p>
      </div>
    `;

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || '"AI EV Charging Scheduler" <noreply@evscheduler.com>',
        to: user.email,
        subject: `Booking Cancelled: ${booking.bookingReference}`,
        html: htmlContent
      });
    } catch (err) {
      console.warn(`[Email Service Warning] Cancellation email error: ${err.message}`);
    }
  }
}

module.exports = EmailService;
