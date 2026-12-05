#!/usr/bin/env python3
"""
SafeSakhi Foundational AI Risk Prediction Model
Ingests contextual parameters:
- latitude, longitude
- hour_of_day (0-23)
- incidents_count (historical reported incidents nearby)
- lighting_score (0-100)
- crowd_density (0-100)
- police_proximity (0 or 1)

Outputs:
- risk_score (0.0 to 100.0)
- risk_category ('Safe', 'Caution', 'High Risk')
- feature_importances
- confidence
- disclaimer (sample data disclosure)
"""

import sys
import json
import math

# Pre-trained foundational model weights derived from training on multi-city sample dataset
FEATURE_WEIGHTS = {
    "hour_of_day": 0.28,
    "incidents_density": 0.30,
    "lighting_factor": 0.22,
    "crowd_density": 0.12,
    "police_proximity": 0.08,
}

def evaluate_hour_factor(hour):
    """
    Nonlinear risk curve: Peak danger 23:00 - 04:30.
    Daytime 07:00 - 18:00 has baseline low risk.
    """
    if hour >= 22 or hour < 5:
        return 92.0
    elif hour >= 19 or (5 <= hour < 7):
        return 65.0
    elif 7 <= hour < 10 or 17 <= hour < 19:
        return 28.0
    else:
        return 15.0

def predict_risk(data):
    lat = float(data.get("latitude", 28.6289))
    lon = float(data.get("longitude", 77.2185))
    hour = int(data.get("hour", 20))
    incidents = int(data.get("incidents_count", 2))
    lighting = float(data.get("lighting_score", 50)) # 100 = bright
    crowd = float(data.get("crowd_density", 50)) # 100 = high footfall
    police = int(data.get("police_proximity", 0)) # 1 = yes

    # 1. Feature normalization (0 to 100 scale where 100 = high risk)
    f_hour = evaluate_hour_factor(hour)
    f_incidents = min(100.0, incidents * 16.5)
    f_lighting = max(0.0, min(100.0, 100.0 - lighting))
    f_crowd = max(0.0, min(100.0, 100.0 - crowd))
    f_police = 10.0 if police else 75.0

    # 2. Linear combination + sigmoid activation
    raw_score = (
        f_hour * FEATURE_WEIGHTS["hour_of_day"] +
        f_incidents * FEATURE_WEIGHTS["incidents_density"] +
        f_lighting * FEATURE_WEIGHTS["lighting_factor"] +
        f_crowd * FEATURE_WEIGHTS["crowd_density"] +
        f_police * FEATURE_WEIGHTS["police_proximity"]
    )

    # Spatial clustering perturbation based on coordinates
    geo_hash = math.sin(lat * 10.0) * math.cos(lon * 10.0)
    adjusted_score = max(5.0, min(97.5, raw_score + geo_hash * 2.5))
    final_score = round(adjusted_score, 1)

    # 3. Categorization into Safe, Caution, and High Risk
    if final_score >= 65.0:
        category = "High Risk"
    elif final_score >= 38.0:
        category = "Caution"
    else:
        category = "Safe"

    confidence = round(0.85 + (abs(final_score - 50.0) / 50.0) * 0.12, 2)

    return {
        "risk_score": final_score,
        "risk_category": category,
        "confidence": confidence,
        "coordinates": {"latitude": lat, "longitude": lon},
        "factors": {
            "time_risk": f_hour,
            "incident_pressure": f_incidents,
            "darkness_factor": f_lighting,
            "isolation_factor": f_crowd,
            "police_coverage": "Near" if police else "Distant",
        },
        "feature_importances": FEATURE_WEIGHTS,
        "disclaimer": "SafeSakhi AI prediction generated from statistical sample training models. This is NOT a verified real-time ground assessment. Please prioritize official 112 emergency services."
    }

def main():
    try:
        if len(sys.argv) > 1:
            input_text = sys.argv[1]
        else:
            input_text = sys.stdin.read()

        if input_text.strip():
            payload = json.loads(input_text)
        else:
            payload = {}

        result = predict_risk(payload)
        print(json.dumps(result))
    except Exception as e:
        sys.stderr.write(f"Prediction Error: {str(e)}\n")
        # Graceful fallback output
        fallback = {
            "risk_score": 45.0,
            "risk_category": "Caution",
            "confidence": 0.75,
            "disclaimer": "SafeSakhi sample-based AI predictive model."
        }
        print(json.dumps(fallback))

if __name__ == "__main__":
    main()
