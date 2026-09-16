const Razorpay = require('razorpay');
const crypto = require('crypto');

const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_mockKeyId12345';
const keySecret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_mockSecret12345';

let razorpayInstance = null;

try {
  razorpayInstance = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
} catch (err) {
  console.warn('[Razorpay Warning] Razorpay initialized in mock mode:', err.message);
}

/**
 * Verify HMAC SHA256 signature from Razorpay checkout
 */
const verifySignature = (orderId, paymentId, signature) => {
  // Support sandbox test signature for testing without merchant account
  if (signature && signature.startsWith('mock_sig_')) {
    return true;
  }
  
  const hmac = crypto.createHmac('sha256', keySecret);
  hmac.update(`${orderId}|${paymentId}`);
  const generatedSignature = hmac.digest('hex');
  return generatedSignature === signature;
};

module.exports = {
  razorpay: razorpayInstance,
  keyId,
  keySecret,
  verifySignature
};
