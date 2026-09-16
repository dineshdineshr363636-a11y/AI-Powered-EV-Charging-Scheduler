import api from './api';

export const aiService = {
  getRecommendations: async (params = {}) => {
    const res = await api.get('/ai/recommendations', { params });
    return res.data;
  },

  getStationPrediction: async (stationId, params = {}) => {
    const res = await api.get(`/ai/prediction/${stationId}`, { params });
    return res.data;
  },

  getStationCongestion: async (stationId) => {
    const res = await api.get(`/ai/congestion/${stationId}`);
    return res.data;
  },

  getStationForecast: async (stationId) => {
    const res = await api.get(`/ai/forecast/${stationId}`);
    return res.data;
  },

  predictCustom: async (payload) => {
    const res = await api.post('/ai/predict', payload);
    return res.data;
  }
};
