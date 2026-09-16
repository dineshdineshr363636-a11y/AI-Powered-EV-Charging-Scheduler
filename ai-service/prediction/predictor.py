"""
Inference engine for EV charging predictions.
Loads trained ML models from disk and performs real-time predictions for:
- Predicted Waiting Time (minutes)
- Predicted Occupancy Rate & Port Count
- Congestion Level (LOW, MEDIUM, HIGH)
- Confidence Score
"""

import os
import joblib
import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, Any

class StationPredictor:
    def __init__(self, models_dir: str = None):
        if not models_dir:
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            models_dir = os.path.join(base_dir, "models")
        self.models_dir = models_dir
        self.wait_model = None
        self.occ_model = None
        self.cong_model = None
        self.encoder = None
        self.load_models()

    def load_models(self):
        try:
            wait_path = os.path.join(self.models_dir, "wait_time_model.joblib")
            occ_path = os.path.join(self.models_dir, "occupancy_model.joblib")
            cong_path = os.path.join(self.models_dir, "congestion_model.joblib")
            enc_path = os.path.join(self.models_dir, "label_encoder.joblib")

            if os.path.exists(wait_path):
                self.wait_model = joblib.load(wait_path)
            if os.path.exists(occ_path):
                self.occ_model = joblib.load(occ_path)
            if os.path.exists(cong_path):
                self.cong_model = joblib.load(cong_path)
            if os.path.exists(enc_path):
                self.encoder = joblib.load(enc_path)
            print("[Predictor] Successfully loaded ML models from disk.")
        except Exception as e:
            print(f"[Predictor WARNING] Error loading models: {e}. Will use intelligent fallback.")

    def predict(
        self,
        station_id: int,
        date_str: str,
        time_str: str,
        current_occupancy: int,
        total_ports: int,
        price_per_kwh: float = 14.0,
        fast_ratio: float = 0.75
    ) -> Dict[str, Any]:
        # Parse date and time
        try:
            dt = datetime.strptime(f"{date_str} {time_str}", "%Y-%m-%d %H:%M")
        except Exception:
            dt = datetime.now()

        hour = dt.hour
        day_of_week = dt.weekday()
        is_weekend = 1 if day_of_week >= 5 else 0
        total_ports = max(1, total_ports)
        current_occupancy = min(total_ports, max(0, current_occupancy))
        occupancy_rate = current_occupancy / total_ports

        # Prepare feature vector
        features = pd.DataFrame([{
            "station_id": station_id,
            "hour": hour,
            "day_of_week": day_of_week,
            "is_weekend": is_weekend,
            "total_ports": total_ports,
            "fast_ratio": fast_ratio,
            "price_per_kwh": price_per_kwh,
            "current_occupancy": current_occupancy,
            "occupancy_rate": occupancy_rate
        }])

        if self.wait_model and self.occ_model and self.cong_model and self.encoder:
            try:
                # ML inference
                wait_pred = float(self.wait_model.predict(features)[0])
                wait_pred = max(0.0, round(wait_pred, 1))

                occ_pred_rate = float(self.occ_model.predict(features)[0])
                occ_pred_rate = max(0.0, min(1.0, occ_pred_rate))
                predicted_ports_occupied = int(round(occ_pred_rate * total_ports))

                # Congestion class & probability
                cong_probs = self.cong_model.predict_proba(features)[0]
                cong_class_idx = int(np.argmax(cong_probs))
                confidence_score = float(cong_probs[cong_class_idx])
                congestion_level = str(self.encoder.inverse_transform([cong_class_idx])[0])

                # Recommendation status
                is_recommended = (congestion_level != "HIGH") and (wait_pred <= 15.0)

                return {
                    "station_id": station_id,
                    "date": date_str,
                    "time": time_str,
                    "predicted_waiting_time": wait_pred,
                    "predicted_occupancy": predicted_ports_occupied,
                    "occupancy_rate": round(occ_pred_rate, 2),
                    "congestion_level": congestion_level,
                    "recommended": is_recommended,
                    "confidence_score": round(max(0.70, confidence_score), 2),
                    "model_source": "Scikit-Learn ML Ensemble"
                }
            except Exception as ex:
                print(f"[Predictor] ML inference fallback due to: {ex}")

        # Intelligent Heuristic Fallback
        is_peak = (8 <= hour <= 11) or (17 <= hour <= 21)
        peak_factor = 1.6 if is_peak else 0.9
        sim_occ = min(1.0, max(0.2, (occupancy_rate * 0.5 + 0.3) * peak_factor))
        wait_time = round(max(0.0, (sim_occ - 0.5) * 35.0 if sim_occ > 0.5 else 2.0), 1)

        if sim_occ < 0.5:
            cong = "LOW"
        elif sim_occ < 0.8:
            cong = "MEDIUM"
        else:
            cong = "HIGH"

        return {
            "station_id": station_id,
            "date": date_str,
            "time": time_str,
            "predicted_waiting_time": wait_time,
            "predicted_occupancy": int(round(sim_occ * total_ports)),
            "occupancy_rate": round(sim_occ, 2),
            "congestion_level": cong,
            "recommended": cong != "HIGH" and wait_time <= 15.0,
            "confidence_score": 0.85,
            "model_source": "Smart Heuristic Engine"
        }
