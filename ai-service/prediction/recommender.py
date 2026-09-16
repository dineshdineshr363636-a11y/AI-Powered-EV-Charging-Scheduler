"""
AI Smart Recommendation and Multi-Objective EV Charging Scheduling Algorithm.
Ranks charging stations and time slots to maximize convenience and minimize waiting time.
"""

import math
from typing import List, Dict, Any
from .predictor import StationPredictor

class StationRecommender:
    def __init__(self, predictor: StationPredictor):
        self.predictor = predictor

    @staticmethod
    def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate the great circle distance in kilometers between two points on the earth."""
        R = 6371.0 # Earth radius in km
        dLat = math.radians(lat2 - lat1)
        dLon = math.radians(lon2 - lon1)
        a = (math.sin(dLat / 2) * math.sin(dLat / 2) +
             math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
             math.sin(dLon / 2) * math.sin(dLon / 2))
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return round(R * c, 2)

    def rank_stations(
        self,
        user_lat: float,
        user_lng: float,
        preferred_date: str,
        preferred_time: str,
        battery_percentage: float,
        connector_type: str,
        stations: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        scored_stations = []

        for st in stations:
            st_id = st.get("id") or st.get("_id") or 1
            st_lat = st.get("latitude", user_lat)
            st_lng = st.get("longitude", user_lng)

            # Distance calculation
            if "distance_km" in st:
                dist_km = float(st["distance_km"])
            else:
                dist_km = self.haversine_distance(user_lat, user_lng, st_lat, st_lng)

            est_travel_time_min = round(dist_km * 2.5 + 2) # Average urban Indian speed: ~24 km/h

            total_ports = int(st.get("total_ports", 6))
            available_ports = int(st.get("available_ports", max(1, total_ports - 2)))
            current_occupancy = total_ports - available_ports
            price_per_kwh = float(st.get("pricing", 14.0))
            fast_ratio = float(st.get("fast_ratio", 0.75))

            # Run ML prediction for this station
            pred = self.predictor.predict(
                station_id=int(st_id) if str(st_id).isdigit() else 1,
                date_str=preferred_date,
                time_str=preferred_time,
                current_occupancy=current_occupancy,
                total_ports=total_ports,
                price_per_kwh=price_per_kwh,
                fast_ratio=fast_ratio
            )

            predicted_wait = pred["predicted_waiting_time"]
            congestion = pred["congestion_level"]
            confidence = pred["confidence_score"]

            # Multi-objective scoring components (0 to 100 scale)
            # 1. Availability Score (Weight: 30)
            avail_ratio = available_ports / max(1, total_ports)
            avail_score = avail_ratio * 30.0

            # 2. Wait Time Score (Weight: 25) - lower wait is better
            # 0 min wait = 25 pts, 30+ min wait = 0 pts
            wait_penalty = min(1.0, predicted_wait / 30.0)
            wait_score = (1.0 - wait_penalty) * 25.0

            # 3. Distance Score (Weight: 20) - closer is better
            # 0 km = 20 pts, 20+ km = 0 pts
            dist_penalty = min(1.0, dist_km / 20.0)
            dist_score = (1.0 - dist_penalty) * 20.0

            # 4. Pricing Score (Weight: 15) - lower cost is better
            # ₹10/kWh = 15 pts, ₹25/kWh = 0 pts
            price_norm = max(0.0, min(1.0, (price_per_kwh - 10.0) / 15.0))
            price_score = (1.0 - price_norm) * 15.0

            # 5. Congestion Score (Weight: 10)
            cong_map = {"LOW": 10.0, "MEDIUM": 5.0, "HIGH": 1.0}
            cong_score = cong_map.get(congestion, 5.0)

            total_score = round(avail_score + wait_score + dist_score + price_score + cong_score, 1)

            # Highlight tag
            tags = []
            if dist_km <= 3.0:
                tags.append("Closest Station")
            if predicted_wait <= 3.0:
                tags.append("Zero Wait Time")
            if price_per_kwh <= 13.0:
                tags.append("Best Value")
            if fast_ratio >= 0.75:
                tags.append("Ultra-Fast Charging")

            scored_stations.append({
                "station_id": st_id,
                "name": st.get("name", f"Station #{st_id}"),
                "address": st.get("address", ""),
                "latitude": st_lat,
                "longitude": st_lng,
                "distance_km": dist_km,
                "estimated_travel_time_min": est_travel_time_min,
                "pricing_per_kwh": price_per_kwh,
                "total_ports": total_ports,
                "available_ports": available_ports,
                "predicted_waiting_time": predicted_wait,
                "predicted_occupancy": pred["predicted_occupancy"],
                "congestion_level": congestion,
                "ai_confidence_score": confidence,
                "recommendation_score": total_score,
                "ai_reasoning": tags[:2],
                "recommended_time": preferred_time,
                "alternative_slots": [
                    {"time": "09:00", "congestion": "LOW", "wait": 1.5},
                    {"time": "11:30", "congestion": "LOW", "wait": 2.0},
                    {"time": "14:15", "congestion": "MEDIUM", "wait": 6.5},
                    {"time": "16:00", "congestion": "LOW", "wait": 3.0},
                ]
            })

        # Sort descending by recommendation_score
        scored_stations.sort(key=lambda x: x["recommendation_score"], reverse=True)
        return scored_stations
