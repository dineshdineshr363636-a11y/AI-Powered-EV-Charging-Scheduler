export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const CONNECTOR_TYPES = [
  { value: 'CCS2', label: 'CCS2 (Combined Charging System)' },
  { value: 'Type 2', label: 'Type 2 (Mennekes AC)' },
  { value: 'CHAdeMO', label: 'CHAdeMO (DC Fast)' },
  { value: 'Bharat DC-001', label: 'Bharat DC-001 (15kW/72V)' }
];

export const CHARGING_SPEEDS = [
  { value: 'Standard', label: 'Standard (3.3kW - 22kW AC)' },
  { value: 'Fast', label: 'Fast (30kW - 60kW DC)' },
  { value: 'Ultra-Fast', label: 'Ultra-Fast (120kW - 180kW DC)' }
];

export const POPULAR_EVS = [
  { model: 'Tata Nexon EV Max', capacity: 40.5, conn: 'CCS2' },
  { model: 'Tata Punch EV', capacity: 35.0, conn: 'CCS2' },
  { model: 'MG ZS EV', capacity: 50.3, conn: 'CCS2' },
  { model: 'Mahindra XUV400', capacity: 39.4, conn: 'CCS2' },
  { model: 'Hyundai Ioniq 5', capacity: 72.6, conn: 'CCS2' },
  { model: 'BYD Atto 3', capacity: 60.48, conn: 'CCS2' },
  { model: 'Kia EV6', capacity: 77.4, conn: 'CCS2' },
  { model: 'Ather 450X', capacity: 3.7, conn: 'Type 2' }
];

export const CONGESTION_COLORS = {
  LOW: {
    bg: 'bg-emerald-100 dark:bg-emerald-950/60',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-300 dark:border-emerald-800'
  },
  MEDIUM: {
    bg: 'bg-amber-100 dark:bg-amber-950/60',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-300 dark:border-amber-800'
  },
  HIGH: {
    bg: 'bg-rose-100 dark:bg-rose-950/60',
    text: 'text-rose-700 dark:text-rose-400',
    border: 'border-rose-300 dark:border-rose-800'
  }
};
