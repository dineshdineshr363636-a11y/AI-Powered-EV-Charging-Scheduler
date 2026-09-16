import api from './api';

export const paymentService = {
  createOrder: async (bookingId) => {
    const res = await api.post('/payments/create-order', { bookingId });
    return res.data;
  },

  verifyPayment: async (paymentData) => {
    const res = await api.post('/payments/verify', paymentData);
    return res.data;
  },

  getPaymentHistory: async () => {
    const res = await api.get('/payments/history');
    return res.data;
  }
};
