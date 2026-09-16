import React, { useState, useEffect } from 'react';
import { stationService } from '../../services/stationService';
import { MapView } from '../../components/map/MapView';
import { StationCard } from '../../components/stations/StationCard';
import { Loader } from '../../components/common/Loader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import {
  Search,
  MapPin,
  Zap,
  RefreshCw,
  LocateFixed,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const POPULAR_CITIES = [
  { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { name: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { name: 'Delhi NCR', lat: 28.6139, lng: 77.209 },
  { name: 'Hyderabad', lat: 17.385, lng: 78.4867 },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Pune', lat: 18.5204, lng: 73.8567 }
];

export const FindStations = () => {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [spawning, setSpawning] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedSpeed, setSelectedSpeed] = useState('');
  const [selectedConnector, setSelectedConnector] = useState('');
  const [selectedStation, setSelectedStation] = useState(null);
  const [userLocation, setUserLocation] = useState({ latitude: 12.9716, longitude: 77.5946 });
  const [locationLabel, setLocationLabel] = useState('Bengaluru City Center');
  const [bannerMessage, setBannerMessage] = useState('');
  const [bannerType, setBannerType] = useState('success');

  const fetchStations = async () => {
    setLoading(true);
    try {
      const res = await stationService.getNearbyStations(
        userLocation.latitude,
        userLocation.longitude,
        50
      );
      const data = res.data || [];
      setStations(data);
      if (data.length > 0 && !selectedStation) {
        setSelectedStation(data[0]);
      }
    } catch (err) {
      try {
        const fallback = await stationService.getStations();
        setStations(fallback.data || []);
      } catch (fallbackErr) {
        console.warn('Error fetching stations:', fallbackErr);
      }
    } finally {
      setLoading(false);
    }
  };

  // Detect GPS
  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lng = Math.round(pos.coords.longitude * 10000) / 10000;
        setUserLocation({ latitude: lat, longitude: lng });
        setLocationLabel(`Current GPS (${lat}, ${lng})`);
        setBannerMessage(`📍 Located your GPS at [${lat}, ${lng}]. Fetching nearby stations...`);
        setBannerType('info');
        setTimeout(() => setBannerMessage(''), 4000);
      },
      (err) => {
        console.warn('GPS detection denied or failed:', err.message);
        setBannerMessage('GPS access was not granted. Using selected city center.');
        setBannerType('warning');
        setTimeout(() => setBannerMessage(''), 4000);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Spawn Stations Near Current Location
  const handleSpawnNearby = async () => {
    setSpawning(true);
    try {
      const res = await stationService.createNearbyStations(
        userLocation.latitude,
        userLocation.longitude,
        locationLabel.replace('Center', '').replace('City', '').trim() || 'Nearby Area'
      );

      if (res.success && res.data) {
        setStations(res.data);
        if (res.data.length > 0) {
          setSelectedStation(res.data[0]);
        }
        setBannerMessage(
          `⚡ Created ${res.count || 5} charging stations near your location! High-speed ports and slots are active and ready to book.`
        );
        setBannerType('success');
      }
    } catch (err) {
      console.error('Failed to spawn stations:', err);
      setBannerMessage(err.response?.data?.message || 'Failed to spawn stations near location.');
      setBannerType('danger');
    } finally {
      setSpawning(false);
    }
  };

  const handleSelectCity = (city) => {
    setUserLocation({ latitude: city.lat, longitude: city.lng });
    setLocationLabel(`${city.name} Center`);
    setBannerMessage(`Switched map center to ${city.name}.`);
    setBannerType('info');
    setTimeout(() => setBannerMessage(''), 3000);
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Math.round(pos.coords.latitude * 10000) / 10000;
          const lng = Math.round(pos.coords.longitude * 10000) / 10000;
          setUserLocation({ latitude: lat, longitude: lng });
          setLocationLabel(`My Location (${lat}, ${lng})`);
        },
        () => {}
      );
    }
  }, []);

  useEffect(() => {
    fetchStations();
  }, [userLocation]);

  // Client-side filtering
  const filteredStations = stations.filter((st) => {
    const matchSearch =
      !search ||
      st.name.toLowerCase().includes(search.toLowerCase()) ||
      st.address.toLowerCase().includes(search.toLowerCase());

    const matchSpeed =
      !selectedSpeed ||
      (st.ports && st.ports.some((p) => p.chargingSpeed === selectedSpeed));

    const matchConn =
      !selectedConnector ||
      (st.ports && st.ports.some((p) => p.connectorType === selectedConnector));

    return matchSearch && matchSpeed && matchConn;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header and Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="electric">Smart EV Grid Locator</Badge>
            <span className="text-xs text-slate-400">• Real-time GPS & AI Routing</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Find & Book EV Charging Stations
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time port availability, power speeds, and guaranteed 10-minute reserved slots.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDetectGPS}
            icon={LocateFixed}
          >
            Detect GPS
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleSpawnNearby}
            isLoading={spawning}
            icon={Zap}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/25"
          >
            ⚡ Spawn Stations Near Me
          </Button>

          <button
            onClick={fetchStations}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
            title="Refresh Stations"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Dynamic Status / Notification Banner */}
      {bannerMessage && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center justify-between transition-all duration-300 ${
            bannerType === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : bannerType === 'danger'
              ? 'bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
              : 'bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {bannerType === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : bannerType === 'danger' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            )}
            <span>{bannerMessage}</span>
          </div>
          <button
            onClick={() => setBannerMessage('')}
            className="text-slate-400 hover:text-slate-600 ml-3"
          >
            ✕
          </button>
        </div>
      )}

      {/* Quick City Selector Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-400 font-bold whitespace-nowrap flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-emerald-500" /> Current Hub:
        </span>
        <span className="font-extrabold text-slate-800 dark:text-slate-200 mr-2 whitespace-nowrap">
          {locationLabel}
        </span>
        <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1 shrink-0" />
        <span className="text-slate-400 font-semibold whitespace-nowrap">Quick Cities:</span>
        {POPULAR_CITIES.map((c) => (
          <button
            key={c.name}
            onClick={() => handleSelectCity(c)}
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 text-xs font-semibold whitespace-nowrap transition-colors"
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by station name, brand (Tata, Jio-bp), or address..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          <select
            value={selectedSpeed}
            onChange={(e) => setSelectedSpeed(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold focus:outline-none text-xs"
          >
            <option value="">All Charging Speeds</option>
            <option value="Ultra-Fast">⚡ 120kW+ Ultra-Fast</option>
            <option value="Fast">⚡ 60kW Fast DC</option>
            <option value="Standard">22kW Standard AC</option>
          </select>

          <select
            value={selectedConnector}
            onChange={(e) => setSelectedConnector(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold focus:outline-none text-xs"
          >
            <option value="">All Connectors</option>
            <option value="CCS2">CCS2 Gun</option>
            <option value="Type 2">Type 2 AC</option>
            <option value="CHAdeMO">CHAdeMO</option>
          </select>

          <span className="text-xs text-slate-400 whitespace-nowrap pl-2 hidden md:block">
            Found <strong>{filteredStations.length}</strong> stations
          </span>
        </div>
      </div>

      {/* Split-Screen Layout: Interactive Map + Cards List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Map View */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <MapView
            stations={filteredStations}
            userLocation={userLocation}
            selectedStation={selectedStation}
            onStationSelect={(st) => setSelectedStation(st)}
            height="580px"
          />
        </div>

        {/* Station Cards Grid */}
        <div className="lg:col-span-7">
          {loading ? (
            <Loader text="Locating nearby EV stations & real-time ports..." />
          ) : filteredStations.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600">
                <Zap className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  No Charging Stations in this Immediate Area
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                  You can instantly spawn 5 high-speed charging stations around your coordinates with live ports and slots.
                </p>
              </div>
              <Button
                variant="primary"
                onClick={handleSpawnNearby}
                isLoading={spawning}
                icon={Zap}
                className="mx-auto"
              >
                ⚡ Create Stations Around Here Now
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredStations.map((station) => (
                <StationCard
                  key={station._id || station.id}
                  station={station}
                  isSelected={selectedStation?._id === station._id}
                  onHover={(st) => setSelectedStation(st)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
