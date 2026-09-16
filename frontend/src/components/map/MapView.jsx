import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, Zap, Clock, IndianRupee } from 'lucide-react';
import { Link } from 'react-router-dom';

// Custom SVG EV Station Pin
const createStationIcon = (availablePorts) => {
  const isAvailable = availablePorts > 0;
  const color = isAvailable ? '#10b981' : '#f43f5e';

  const svgHtml = `
    <div style="
      background-color: ${color};
      width: 36px;
      height: 36px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      border: 2px solid white;
    ">
      <div style="transform: rotate(45deg); color: white; font-weight: bold; font-size: 11px;">
        ⚡
      </div>
    </div>
  `;

  return L.divIcon({
    html: svgHtml,
    className: 'custom-ev-marker',
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
  });
};

// Custom User Location Pin
const userLocationIcon = L.divIcon({
  html: `
    <div style="
      background-color: #0284c7;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 0 6px rgba(2,132,199,0.35);
    "></div>
  `,
  className: 'user-marker',
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

// Map controller to pan when selected station changes
const MapRecenter = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || 13, { animate: true });
    }
  }, [center, zoom, map]);
  return null;
};

export const MapView = ({
  stations = [],
  userLocation = { latitude: 12.9716, longitude: 77.5946 },
  selectedStation = null,
  onStationSelect,
  height = '500px'
}) => {
  const defaultCenter = [userLocation.latitude, userLocation.longitude];
  const center = selectedStation
    ? [selectedStation.latitude, selectedStation.longitude]
    : defaultCenter;

  return (
    <div className="relative w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800" style={{ height }}>
      <MapContainer
        center={defaultCenter}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapRecenter center={center} zoom={selectedStation ? 14 : 12} />

        {/* User Location Marker */}
        <Marker position={defaultCenter} icon={userLocationIcon}>
          <Popup>
            <div className="text-xs p-1 font-semibold text-sky-700">
              📍 Your Current Location
            </div>
          </Popup>
        </Marker>

        {/* Station Markers */}
        {stations.map((st) => (
          <Marker
            key={st._id || st.id}
            position={[st.latitude, st.longitude]}
            icon={createStationIcon(st.availablePorts)}
            eventHandlers={{
              click: () => {
                if (onStationSelect) onStationSelect(st);
              }
            }}
          >
            <Popup className="custom-popup">
              <div className="p-1 max-w-xs">
                <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 mb-1">
                  <Zap className="w-3.5 h-3.5" />
                  {st.availablePorts > 0 ? `${st.availablePorts} Ports Available` : 'Fully Occupied'}
                </div>
                <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{st.name}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{st.address}</p>

                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-xs">
                  <span className="font-bold text-slate-800">₹{st.pricing}/kWh</span>
                  {st.distance_km && (
                    <span className="text-slate-500">{st.distance_km} km away</span>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Link
                    to={`/stations/${st._id || st.id}/book`}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-center py-1.5 px-3 rounded-lg text-xs font-bold"
                  >
                    ⚡ Book Slot
                  </Link>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${st.latitude},${st.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
                    title="Navigate via Google Maps"
                  >
                    <Navigation className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
