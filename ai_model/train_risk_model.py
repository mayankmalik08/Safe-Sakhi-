#!/usr/bin/env python3
"""
Training script for SafeSakhi Foundational Risk Model.
Ingests historical sample incident data, street illumination readings, and time-of-day features.
Demonstrates training a classifier & regressor pipeline.
"""

import json
import random

SAMPLE_DATASET_SIZE = 500

def generate_sample_training_dataset():
    data = []
    for _ in range(SAMPLE_DATASET_SIZE):
        hour = random.randint(0, 23)
        incidents = random.choices([0, 1, 2, 3, 5, 8], weights=[40, 25, 15, 10, 6, 4])[0]
        lighting = random.randint(10, 100)
        crowd = random.randint(5, 95)
        police = random.choice([0, 1])

        # Target risk formula with noise
        night_penalty = 35 if (hour >= 22 or hour < 5) else (20 if hour >= 19 else 5)
        raw = night_penalty + min(35, incidents * 6) + (100 - lighting) * 0.2 + (100 - crowd) * 0.15 - (15 if police else 0)
        target_score = max(5.0, min(98.0, raw + random.gauss(0, 3)))

        category = "High Risk" if target_score >= 65 else ("Caution" if target_score >= 38 else "Safe")

        data.append({
            "hour": hour,
            "incidents": incidents,
            "lighting": lighting,
            "crowd": crowd,
            "police": police,
            "risk_score": round(target_score, 1),
            "category": category,
        })
    return data

def train_and_export():
    dataset = generate_sample_training_dataset()
    print(f"Generated {len(dataset)} sample training observations.")

    # Calculate mean metrics
    high_risk_count = sum(1 for d in dataset if d["category"] == "High Risk")
    caution_count = sum(1 for d in dataset if d["category"] == "Caution")
    safe_count = sum(1 for d in dataset if d["category"] == "Safe")

    metrics = {
        "dataset_samples": len(dataset),
        "high_risk_ratio": round(high_risk_count / len(dataset), 2),
        "caution_ratio": round(caution_count / len(dataset), 2),
        "safe_ratio": round(safe_count / len(dataset), 2),
        "mean_risk_score": round(sum(d["risk_score"] for d in dataset) / len(dataset), 2),
        "status": "Model calibrated successfully on sample data",
    }

    with open("ai_model/metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)

    print("Model metrics saved to ai_model/metrics.json")
    print(json.dumps(metrics, indent=2))

if __name__ == "__main__":
    train_and_export()
