"""
Realistic EV Charging Dataset Generator for AI Model Training.
Simulates charging demand, queue waiting times, and station congestion
based on diurnal traffic cycles, EV battery characteristics, and station capacities.
"""

import os
import random
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

def generate_ev_dataset(num_samples: int = 6000, output_path: str = "charging_history.csv"):
    np.random.seed(42)
    random.seed(42)

    stations = [
        {"id": 1, "name": "Tata Power EZ Charge - Indiranagar", "total_ports": 8, "fast_ratio": 0.75, "price": 14.5},
        {"id": 2, "name": "Zeon Charging Hub - Koramangala", "total_ports": 6, "fast_ratio": 0.67, "price": 15.0},
        {"id": 3, "name": "Jio-bp pulse - Whitefield", "total_ports": 10, "fast_ratio": 0.80, "price": 13.5},
        {"id": 4, "name": "Statiq Superfast - Electronic City", "total_ports": 8, "fast_ratio": 0.75, "price": 14.0},
        {"id": 5, "name": "Ather Grid Fast Hub - HSR Layout", "total_ports": 6, "fast_ratio": 0.50, "price": 12.5},
        {"id": 6, "name": "ChargeZone Highway Hub - Nelamangala", "total_ports": 12, "fast_ratio": 0.83, "price": 16.0},
        {"id": 7, "name": "Tata Power - MG Road Metro", "total_ports": 4, "fast_ratio": 0.50, "price": 15.5},
        {"id": 8, "name": "ElectreeFi Plaza - Bellandur Tech Park", "total_ports": 8, "fast_ratio": 0.75, "price": 14.0},
        {"id": 9, "name": "Relux Electric Station - Hebbal Flyover", "total_ports": 6, "fast_ratio": 0.67, "price": 13.0},
        {"id": 10, "name": "Kazam Smart Station - JP Nagar", "total_ports": 6, "fast_ratio": 0.50, "price": 12.0},
    ]

    base_date = datetime(2026, 3, 1)
    rows = []

    for i in range(num_samples):
        # Pick station
        st = random.choice(stations)
        
        # Pick random timestamp across ~180 days
        day_offset = random.randint(0, 180)
        dt = base_date + timedelta(days=day_offset)
        hour = random.choices(
            list(range(24)),
            weights=[
                0.01, 0.01, 0.005, 0.005, 0.01, 0.02, # 00:00 - 05:00 (Very low)
                0.04, 0.07, 0.09, 0.08, 0.06, 0.05,   # 06:00 - 11:00 (Morning Peak)
                0.04, 0.04, 0.04, 0.05, 0.07, 0.09,   # 12:00 - 17:00 (Afternoon + Evening start)
                0.10, 0.09, 0.07, 0.05, 0.03, 0.02    # 18:00 - 23:00 (Evening Peak & Late)
            ]
        )[0]
        minute = random.choice([0, 15, 30, 45])
        day_of_week = (dt.weekday()) # 0=Mon, 6=Sun
        is_weekend = 1 if day_of_week >= 5 else 0

        # Peak hours factor
        is_morning_peak = 1 if (8 <= hour <= 11) else 0
        is_evening_peak = 1 if (17 <= hour <= 21) else 0
        
        # Base arrival multiplier
        peak_mult = 1.0
        if is_morning_peak:
            peak_mult = 1.6 if not is_weekend else 1.1
        elif is_evening_peak:
            peak_mult = 1.8 if not is_weekend else 1.4
        elif is_weekend and (11 <= hour <= 16):
            peak_mult = 1.5 # Weekend midday highway/mall trips

        # Simulate current occupancy ratio (0.0 to 1.0)
        base_occupancy = np.random.beta(2, 2) # centered around 0.5
        adj_occupancy = min(1.0, max(0.0, base_occupancy * peak_mult * (1.1 - 0.1 * (st["price"] / 15.0))))
        
        current_occupied = int(round(adj_occupancy * st["total_ports"]))
        current_occupied = min(st["total_ports"], max(0, current_occupied))
        occupancy_rate = current_occupied / st["total_ports"]

        # Average initial battery SoC arriving at station
        battery_avg_soc = round(np.random.normal(25.0, 8.0), 1)
        battery_avg_soc = max(5.0, min(50.0, battery_avg_soc))

        # Waiting time (minutes)
        # Queuing theory approximation: if occupancy is high, wait times surge non-linearly
        if occupancy_rate < 0.6:
            wait_time = max(0.0, np.random.normal(1.5, 1.5))
        elif occupancy_rate < 0.85:
            wait_time = np.random.normal(8.0, 3.5)
        else:
            # Over 85% capacity, queue forms
            overload = (occupancy_rate - 0.85) / 0.15 # 0.0 to 1.0
            wait_time = 15.0 + overload * 28.0 + np.random.normal(3.0, 4.0)

        wait_time = max(0.0, round(wait_time, 1))

        # Congestion classification
        if occupancy_rate < 0.50 and wait_time < 5.0:
            congestion_level = "LOW"
        elif occupancy_rate < 0.80 and wait_time < 18.0:
            congestion_level = "MEDIUM"
        else:
            congestion_level = "HIGH"

        # Energy demanded (kWh)
        avg_charge_duration = round(np.random.normal(35.0, 10.0), 1)
        avg_charge_duration = max(15.0, min(90.0, avg_charge_duration))

        rows.append({
            "station_id": st["id"],
            "station_name": st["name"],
            "date": dt.strftime("%Y-%m-%d"),
            "hour": hour,
            "minute": minute,
            "day_of_week": day_of_week,
            "is_weekend": is_weekend,
            "total_ports": st["total_ports"],
            "fast_ratio": st["fast_ratio"],
            "price_per_kwh": st["price"],
            "current_occupancy": current_occupied,
            "occupancy_rate": round(occupancy_rate, 3),
            "battery_avg_soc": battery_avg_soc,
            "avg_charge_duration": avg_charge_duration,
            "predicted_waiting_time": wait_time,
            "congestion_level": congestion_level
        })

    df = pd.DataFrame(rows)
    os.makedirs(os.path.dirname(output_path) or ".", exist_ok=True)
    df.to_csv(output_path, index=False)
    print(f"[Dataset Generator] Successfully generated {len(df)} samples saved to: {output_path}")
    return df

if __name__ == "__main__":
    current_dir = os.path.dirname(os.path.abspath(__file__))
    out_file = os.path.join(current_dir, "charging_history.csv")
    generate_ev_dataset(6000, out_file)
