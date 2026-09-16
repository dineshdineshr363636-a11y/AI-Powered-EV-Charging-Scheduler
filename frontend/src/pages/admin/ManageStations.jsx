import React, { useState, useEffect } from 'react';
import { stationService } from '../../services/stationService';
import { Loader } from '../../components/common/Loader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Plus, Edit2, Trash2, MapPin, Search } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const ManageStations = () => {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    latitude: 12.9716,
    longitude: 77.5946,
    pricing: 14.5,
    totalPorts: 6,
    status: 'ACTIVE'
  });

  const fetchStations = async () => {
    try {
      const res = await stationService.getStations();
      setStations(res.data || []);
    } catch (err) {
      console.warn('Error fetching stations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStations();
  }, []);

  const handleOpenAdd = () => {
    setEditingStation(null);
    setFormData({
      name: '',
      address: '',
      latitude: 12.9716,
      longitude: 77.5946,
      pricing: 14.5,
      totalPorts: 6,
      status: 'ACTIVE'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (station) => {
    setEditingStation(station);
    setFormData({
      name: station.name,
      address: station.address,
      latitude: station.latitude,
      longitude: station.longitude,
      pricing: station.pricing,
      totalPorts: station.totalPorts,
      status: station.status
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStation) {
        await stationService.updateStation(editingStation._id, formData);
      } else {
        await stationService.createStation(formData);
      }
      setModalOpen(false);
      fetchStations();
    } catch (err) {
      alert(err.message || 'Error saving station');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this station? All associated ports will be deleted.')) return;
    try {
      await stationService.deleteStation(id);
      fetchStations();
    } catch (err) {
      alert(err.message || 'Error deleting station');
    }
  };

  const filtered = stations.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.address.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loader text="Loading station assets..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Manage Charging Stations
          </h1>
          <p className="text-xs text-slate-500">
            Configure geographic coordinates, port allocations, and electricity pricing
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search station..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs w-56"
            />
          </div>

          <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
            Add Station
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <th className="p-4">Station Details</th>
              <th className="p-4">Ports Free / Total</th>
              <th className="p-4">Tariff (₹/kWh)</th>
              <th className="p-4">Rating</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((station) => (
              <tr key={station._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="p-4 max-w-xs">
                  <p className="font-extrabold text-slate-900 dark:text-white text-xs">{station.name}</p>
                  <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{station.address}</p>
                </td>
                <td className="p-4 font-bold text-slate-700 dark:text-slate-300">
                  <span className="text-emerald-600 font-extrabold">{station.availablePorts}</span> / {station.totalPorts}
                </td>
                <td className="p-4 font-extrabold text-emerald-600">
                  ₹{station.pricing}
                </td>
                <td className="p-4 font-bold text-amber-500">
                  ★ {station.rating || 4.5}
                </td>
                <td className="p-4">
                  <Badge variant={station.status === 'ACTIVE' ? 'success' : 'danger'} size="sm">
                    {station.status}
                  </Badge>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button
                    onClick={() => handleOpenEdit(station)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                    title="Edit station"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(station._id)}
                    className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600"
                    title="Delete station"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStation ? 'Edit Charging Station' : 'Add New Charging Station'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Station Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Tata Power - Outer Ring Road"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Address</label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Bellandur, Outer Ring Rd, Bengaluru"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Latitude</label>
              <input
                type="number"
                step="any"
                required
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Longitude</label>
              <input
                type="number"
                step="any"
                required
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Price / kWh (₹)</label>
              <input
                type="number"
                step="0.1"
                required
                value={formData.pricing}
                onChange={(e) => setFormData({ ...formData, pricing: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
          </div>

          <Button type="submit" variant="primary" size="sm" className="w-full mt-2">
            {editingStation ? 'Save Changes' : 'Create Station'}
          </Button>
        </form>
      </Modal>
    </div>
  );
};
