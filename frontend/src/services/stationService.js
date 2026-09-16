import api from './api';

export const stationService = {
  getStations: async (params = {}) => {
    const res = await api.get('/stations', { params });
    return res.data;
  },

  getNearbyStations: async (lat, lng, radius = 50) => {
    const res = await api.get('/stations/nearby', {
      params: { lat, lng, radius }
    });
    return res.data;
  },

  createNearbyStations: async (latitude, longitude, locationName = 'My Location') => {
    const res = await api.post('/stations/create-nearby', {
      latitude,
      longitude,
      locationName
    });
    return res.data;
  },

  getStationById: async (id) => {
    const res = await api.get(`/stations/${id}`);
    return res.data;
  },

  getStationSlots: async (stationId, date) => {
    const res = await api.get(`/stations/${stationId}/slots`, {
      params: { date }
    });
    return res.data;
  },

  createStation: async (stationData) => {
    const res = await api.post('/stations', stationData);
    return res.data;
  },

  updateStation: async (id, stationData) => {
    const res = await api.put(`/stations/${id}`, stationData);
    return res.data;
  },

  deleteStation: async (id) => {
    const res = await api.delete(`/stations/${id}`);
    return res.data;
  },

  addPort: async (stationId, portData) => {
    const res = await api.post(`/stations/${stationId}/ports`, portData);
    return res.data;
  },

  updatePort: async (portId, portData) => {
    const res = await api.put(`/ports/${portId}`, portData);
    return res.data;
  },

  deletePort: async (portId) => {
    const res = await api.delete(`/ports/${portId}`);
    return res.data;
  },

  createReview: async (stationId, reviewData) => {
    const res = await api.post(`/stations/${stationId}/reviews`, reviewData);
    return res.data;
  }
};
