import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, MapPin, Star, Clock, IndianRupee, ArrowRight, ShieldCheck } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export const StationCard = ({ station, onHover, isSelected = false }) => {
  const {
    _id,
    id,
    name,
    address,
    images = [],
    pricing,
    rating = 4.5,
    totalRatings = 0,
    totalPorts = 4,
    availablePorts = 4,
    distance_km,
    estimated_travel_time_min,
    ports = []
  } = station;

  const stationId = _id || id;
  const isAvailable = availablePorts > 0;
  const mainImage = images[0] || 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80';

  // Check highest charging speed among ports
  const hasUltraFast = ports.some(p => p.chargingSpeed === 'Ultra-Fast');
  const hasFast = ports.some(p => p.chargingSpeed === 'Fast');

  return (
    <div
      onMouseEnter={() => onHover && onHover(station)}
      className={`group rounded-3xl bg-white dark:bg-slate-900 border transition-all duration-300 overflow-hidden flex flex-col ${
        isSelected
          ? 'border-emerald-500 shadow-xl ring-2 ring-emerald-500/20'
          : 'border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-emerald-400 dark:hover:border-emerald-700'
      }`}
    >
      {/* Image Banner */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={mainImage}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <Badge variant={isAvailable ? 'success' : 'danger'} dot>
            {isAvailable ? `${availablePorts}/${totalPorts} Available` : 'All Ports Busy'}
          </Badge>
        </div>

        {/* Speed Badge */}
        <div className="absolute top-3 right-3">
          {hasUltraFast ? (
            <Badge variant="purple">⚡ 120kW Ultra-Fast</Badge>
          ) : hasFast ? (
            <Badge variant="electric">⚡ 60kW Fast</Badge>
          ) : (
            <Badge variant="neutral">22kW Standard</Badge>
          )}
        </div>

        {/* Distance & Travel Overlay */}
        {distance_km && (
          <div className="absolute bottom-3 left-3 text-white text-xs font-semibold flex items-center gap-1.5 drop-shadow-md">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{distance_km} km</span>
            <span className="text-white/70">•</span>
            <span>~{estimated_travel_time_min} mins away</span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-1 group-hover:text-emerald-600 transition-colors">
              {name}
            </h3>
            <div className="flex items-center gap-1 text-xs font-bold text-amber-500 shrink-0">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{rating}</span>
              <span className="text-slate-400 font-normal">({totalRatings})</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
            {address}
          </p>

          {/* Pricing & Ports Info */}
          <div className="flex items-center justify-between mt-4 py-2 px-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Charging Rate</p>
              <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">₹{pricing} / kWh</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase font-bold text-slate-400">Total Guns</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{totalPorts} Ports</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-slate-500 hover:text-emerald-600 font-semibold flex items-center gap-1"
            >
              Directions
            </a>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <Link
              to={`/stations/${stationId}`}
              className="text-xs text-slate-500 hover:text-emerald-600 font-semibold"
            >
              Details
            </Link>
          </div>
          <Link to={`/stations/${stationId}/book`}>
            <Button variant="primary" size="sm" icon={Zap}>
              Book Slot
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
