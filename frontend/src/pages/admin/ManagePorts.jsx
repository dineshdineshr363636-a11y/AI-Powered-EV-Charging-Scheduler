import React, { useState, useEffect } from 'react';
import { stationService } from '../../services/stationService';
import { Loader } from '../../components/common/Loader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Plus, Edit2, Trash2, Zap, Cpu } from 'lucide-react';
import { CONNECTOR_TYPES, CHARGING_SPEEDS } from '../../utils/constants';

export const ManagePorts = () => {
  const [stations, setStations] = useState([]);
  const [selectedStationId, setSelectedStationId] = useState('');
  const [ports, setPorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPort, setEditingPort] = useState(null);

  const [formData, setFormData] = useState({
    portNumber: '',
    connectorType: 'CCS2',
    chargingSpeed: 'Fast',
    powerOutput: 60,
    status: 'AVAILABLE'
  });

  useEffect(() => {
    stationService.getStations().then((res) => {
      const data = res.data || [];
      setStations(data);
      if (data.length > 0) {
        setSelectedStationId(data[0]._id);
      }
      setLoading(false);
    });
  }, []);

  const fetchPorts = async () => {
    if (!selectedStationId) return;
    try {
      const st = await stationService.getStationById(selectedStationId);
      setPorts(st.data?.ports || []);
    } catch (err) {
      console.warn('Error loading ports', err);
    }
  };

  useEffect(() => {
    fetchPorts();
  }, [selectedStationId]);

  const handleOpenAdd = () => {
    setEditingPort(null);
    setFormData({
      portNumber: `Bay-${ports.length + 1}`,
      connectorType: 'CCS2',
      chargingSpeed: 'Fast',
      powerOutput: 60,
      status: 'AVAILABLE'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (port) => {
    setEditingPort(port);
    setFormData({
      portNumber: port.portNumber,
      connectorType: port.connectorType,
      chargingSpeed: port.chargingSpeed,
      powerOutput: port.powerOutput,
      status: port.status
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPort) {
        await stationService.updatePort(editingPort._id, formData);
      } else {
        await stationService.addPort(selectedStationId, formData);
      }
      setModalOpen(false);
      fetchPorts();
    } catch (err) {
      alert(err.message || 'Error saving port');
    }
  };

  const handleDelete = async (portId) => {
    if (!window.confirm('Delete this charging port?')) return;
    try {
      await stationService.deletePort(portId);
      fetchPorts();
    } catch (err) {
      alert(err.message || 'Error deleting port');
    }
  };

  if (loading) return <Loader text="Loading charging port hardware..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Manage Charging Ports
          </h1>
          <p className="text-xs text-slate-500">
            Control power outputs, connector standards, and hardware availability
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedStationId}
            onChange={(e) => setSelectedStationId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs font-bold"
          >
            {stations.map((s) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>

          <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
            Add Port
          </Button>
        </div>
      </div>

      {/* Grid of ports */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ports.map((port) => (
          <div
            key={port._id}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Port Identifier</span>
                <h4 className="text-base font-black text-slate-900 dark:text-white">{port.portNumber}</h4>
              </div>
              <Badge variant={port.status === 'AVAILABLE' ? 'success' : port.status === 'IN_USE' ? 'warning' : 'danger'} size="sm" dot>
                {port.status}
              </Badge>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 py-2 border-y border-slate-100 dark:border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-400">Connector:</span>
                <span className="font-bold">{port.connectorType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Power Speed:</span>
                <span className="font-bold">{port.chargingSpeed} ({port.powerOutput} kW)</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => handleOpenEdit(port)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs flex items-center gap-1 font-semibold"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                onClick={() => handleDelete(port._id)}
                className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs flex items-center gap-1 font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPort ? 'Edit Port Specs' : 'Add Port to Station'}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Port Name</label>
            <input
              type="text"
              required
              value={formData.portNumber}
              onChange={(e) => setFormData({ ...formData, portNumber: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Connector Standard</label>
            <select
              value={formData.connectorType}
              onChange={(e) => setFormData({ ...formData, connectorType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
            >
              <option value="CCS2">CCS2 (Combined Charging System)</option>
              <option value="Type 2">Type 2 (AC Normal)</option>
              <option value="CHAdeMO">CHAdeMO</option>
              <option value="Bharat DC-001">Bharat DC-001</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Power Output (kW)</label>
              <input
                type="number"
                required
                value={formData.powerOutput}
                onChange={(e) => setFormData({ ...formData, powerOutput: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Operating Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="IN_USE">IN_USE</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
                <option value="OFFLINE">OFFLINE</option>
              </select>
            </div>
          </div>

          <Button type="submit" variant="primary" size="sm" className="w-full mt-2">
            Save Port
          </Button>
        </form>
      </Modal>
    </div>
  );
};
