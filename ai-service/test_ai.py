"""
Unit and integration tests for AI-service predictor and recommender.
"""

import os
import sys
import unittest

# Add current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from training.train import train_and_save_models
from prediction.predictor import StationPredictor
from prediction.recommender import StationRecommender

class TestAIService(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Ensure models are trained
        print("\n[Test setup] Running training pipeline...")
        train_and_save_models()
        cls.predictor = StationPredictor()
        cls.recommender = StationRecommender(cls.predictor)

    def test_predictor_returns_valid_metrics(self):
        res = self.predictor.predict(
            station_id=1,
            date_str="2026-09-10",
            time_str="18:30",
            current_occupancy=6,
            total_ports=8,
            price_per_kwh=14.5
        )
        self.assertIn("predicted_waiting_time", res)
        self.assertIn("congestion_level", res)
        self.assertIn(res["congestion_level"], ["LOW", "MEDIUM", "HIGH"])
        self.assertGreaterEqual(res["predicted_waiting_time"], 0.0)
        self.assertGreaterEqual(res["confidence_score"], 0.5)

    def test_recommender_ranks_stations(self):
        stations = [
            {"id": 1, "name": "Station A", "latitude": 12.9716, "longitude": 77.5946, "total_ports": 8, "available_ports": 5, "pricing": 14.0},
            {"id": 2, "name": "Station B", "latitude": 12.9900, "longitude": 77.6100, "total_ports": 6, "available_ports": 1, "pricing": 18.0}
        ]
        ranked = self.recommender.rank_stations(
            user_lat=12.9716,
            user_lng=77.5946,
            preferred_date="2026-09-10",
            preferred_time="10:00",
            battery_percentage=20.0,
            connector_type="CCS2",
            stations=stations
        )
        self.assertEqual(len(ranked), 2)
        # Station A has more ports, lower price and 0 distance, so it should rank higher
        self.assertGreaterEqual(ranked[0]["recommendation_score"], ranked[1]["recommendation_score"])

if __name__ == "__main__":
    unittest.main()
