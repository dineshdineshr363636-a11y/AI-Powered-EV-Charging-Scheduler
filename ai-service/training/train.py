"""
Machine Learning Model Training Pipeline.
Trains and compares Regression and Classification models for:
1. Waiting Time Prediction (RandomForest vs GradientBoosting)
2. Station Occupancy Prediction
3. Congestion Level Classification (LOW, MEDIUM, HIGH)
"""

import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, accuracy_score, classification_report
from sklearn.preprocessing import LabelEncoder

from data.dataset_generator import generate_ev_dataset

def train_and_save_models(data_path: str = None, models_dir: str = None):
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if not data_path:
        data_path = os.path.join(base_dir, "data", "charging_history.csv")
    if not models_dir:
        models_dir = os.path.join(base_dir, "models")

    os.makedirs(models_dir, exist_ok=True)

    if not os.path.exists(data_path):
        print(f"[Trainer] Dataset not found at {data_path}. Generating fresh dataset...")
        df = generate_ev_dataset(6000, data_path)
    else:
        df = pd.read_csv(data_path)

    print(f"[Trainer] Loaded {len(df)} samples for model training.")

    # Feature selection
    feature_cols = [
        "station_id",
        "hour",
        "day_of_week",
        "is_weekend",
        "total_ports",
        "fast_ratio",
        "price_per_kwh",
        "current_occupancy",
        "occupancy_rate"
    ]

    X = df[feature_cols]
    y_wait = df["predicted_waiting_time"]
    y_occ = df["occupancy_rate"]
    y_cong = df["congestion_level"]

    # Encode congestion labels
    label_encoder = LabelEncoder()
    y_cong_encoded = label_encoder.fit_transform(y_cong) # 0: HIGH, 1: LOW, 2: MEDIUM depending on order

    # Train/test split
    X_train, X_test, y_wait_train, y_wait_test = train_test_split(X, y_wait, test_size=0.2, random_state=42)
    _, _, y_occ_train, y_occ_test = train_test_split(X, y_occ, test_size=0.2, random_state=42)
    _, _, y_cong_train, y_cong_test = train_test_split(X, y_cong_encoded, test_size=0.2, random_state=42)

    # 1. Model Comparison for Waiting Time
    print("\n--- Training Waiting Time Models ---")
    rf_wait = RandomForestRegressor(n_estimators=100, max_depth=12, random_state=42)
    rf_wait.fit(X_train, y_wait_train)
    rf_pred = rf_wait.predict(X_test)
    rf_mae = mean_absolute_error(y_wait_test, rf_pred)
    rf_rmse = np.sqrt(mean_squared_error(y_wait_test, rf_pred))
    rf_r2 = r2_score(y_wait_test, rf_pred)
    print(f"Random Forest Regressor -> MAE: {rf_mae:.2f} min, RMSE: {rf_rmse:.2f}, R2: {rf_r2:.4f}")

    gb_wait = GradientBoostingRegressor(n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42)
    gb_wait.fit(X_train, y_wait_train)
    gb_pred = gb_wait.predict(X_test)
    gb_mae = mean_absolute_error(y_wait_test, gb_pred)
    gb_rmse = np.sqrt(mean_squared_error(y_wait_test, gb_pred))
    gb_r2 = r2_score(y_wait_test, gb_pred)
    print(f"Gradient Boosting Regressor -> MAE: {gb_mae:.2f} min, RMSE: {gb_rmse:.2f}, R2: {gb_r2:.4f}")

    # Select best wait time model based on R2
    best_wait_model = rf_wait if rf_r2 >= gb_r2 else gb_wait
    best_wait_name = "RandomForestRegressor" if rf_r2 >= gb_r2 else "GradientBoostingRegressor"
    print(f"Selected Best Wait Time Model: {best_wait_name}")

    # 2. Occupancy Regressor
    print("\n--- Training Occupancy Model ---")
    rf_occ = RandomForestRegressor(n_estimators=80, max_depth=10, random_state=42)
    rf_occ.fit(X_train, y_occ_train)
    occ_pred = rf_occ.predict(X_test)
    occ_r2 = r2_score(y_occ_test, occ_pred)
    print(f"Occupancy Model R2: {occ_r2:.4f}")

    # 3. Congestion Classifier (LOW, MEDIUM, HIGH)
    print("\n--- Training Congestion Level Classifier ---")
    rf_cong = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
    rf_cong.fit(X_train, y_cong_train)
    cong_pred = rf_cong.predict(X_test)
    cong_acc = accuracy_score(y_cong_test, cong_pred)
    print(f"Random Forest Congestion Classifier Accuracy: {cong_acc * 100:.2f}%")

    gb_cong = GradientBoostingClassifier(n_estimators=80, max_depth=4, random_state=42)
    gb_cong.fit(X_train, y_cong_train)
    gb_cong_pred = gb_cong.predict(X_test)
    gb_cong_acc = accuracy_score(y_cong_test, gb_cong_pred)
    print(f"Gradient Boosting Congestion Classifier Accuracy: {gb_cong_acc * 100:.2f}%")

    best_cong_model = rf_cong if cong_acc >= gb_cong_acc else gb_cong
    best_cong_acc = max(cong_acc, gb_cong_acc)

    # Save trained models
    joblib.dump(best_wait_model, os.path.join(models_dir, "wait_time_model.joblib"))
    joblib.dump(rf_occ, os.path.join(models_dir, "occupancy_model.joblib"))
    joblib.dump(best_cong_model, os.path.join(models_dir, "congestion_model.joblib"))
    joblib.dump(label_encoder, os.path.join(models_dir, "label_encoder.joblib"))

    # Save metadata & metrics
    metrics = {
        "dataset_samples": len(df),
        "features": feature_cols,
        "wait_time_model": {
            "algorithm": best_wait_name,
            "mae": round(float(min(rf_mae, gb_mae)), 2),
            "rmse": round(float(min(rf_rmse, gb_rmse)), 2),
            "r2_score": round(float(max(rf_r2, gb_r2)), 4)
        },
        "occupancy_model": {
            "algorithm": "RandomForestRegressor",
            "r2_score": round(float(occ_r2), 4)
        },
        "congestion_model": {
            "algorithm": "RandomForestClassifier" if cong_acc >= gb_cong_acc else "GradientBoostingClassifier",
            "accuracy": round(float(best_cong_acc), 4),
            "classes": label_encoder.classes_.tolist()
        }
    }

    metrics_file = os.path.join(models_dir, "model_metrics.json")
    with open(metrics_file, "w") as f:
        json.dump(metrics, f, indent=2)

    print(f"\n[Trainer] All models and metrics successfully saved to {models_dir}")
    return metrics

if __name__ == "__main__":
    train_and_save_models()
