import io
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from ultralytics import YOLO
from expert_system import DiagnosticInput, TreatmentPlan, PalmTechExpertSystem
from severity_estimator import estimate_leaf_severity

app = FastAPI(title="PalmTech AI Inference Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

yolo_model = YOLO("models/best.pt")
expert_system = PalmTechExpertSystem()

@app.get("/health")
def health_check():
    return {"status": "ok", "model_classes": yolo_model.names}

@app.post("/predict-disease")
async def predict_disease(file: UploadFile = File(...)):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    results = yolo_model.predict(image, conf=0.50)[0]
    all_detections = []

    for box in results.boxes:
        x1, y1, x2, y2 = box.xyxy[0].tolist()
        cls_id = int(box.cls[0])
        conf = float(box.conf[0])
        label = yolo_model.names[cls_id]

        all_detections.append({
            "label": label,
            "confidence": round(conf, 4),
            "x1": round(x1, 2),
            "y1": round(y1, 2),
            "x2": round(x2, 2),
            "y2": round(y2, 2),
        })

    if all_detections:
        # Identify the single disease with the highest confidence
        top_detection = max(all_detections, key=lambda d: d["confidence"])
        highest_disease = top_detection["label"]
        primary = highest_disease
        highest_conf = top_detection["confidence"]

        if highest_disease == "Healthy sample":
            detections = []
            severity = estimate_leaf_severity(
                image,
                (top_detection["x1"], top_detection["y1"], top_detection["x2"], top_detection["y2"]),
                highest_disease,
            )
        else:
            # Exclusively retain lesions for the disease with the highest confidence
            detections = [d for d in all_detections if d["label"] == highest_disease]
            detections.sort(key=lambda d: d["confidence"], reverse=True)

            if len(detections) == 1:
                d = detections[0]
                severity = estimate_leaf_severity(
                    image, (d["x1"], d["y1"], d["x2"], d["y2"]), highest_disease
                )
            else:
                total_area = sum((d["x2"] - d["x1"]) * (d["y2"] - d["y1"]) for d in detections)
                if total_area > 0:
                    weighted_sum = sum(
                        estimate_leaf_severity(
                            image, (d["x1"], d["y1"], d["x2"], d["y2"]), highest_disease
                        )
                        * ((d["x2"] - d["x1"]) * (d["y2"] - d["y1"]))
                        for d in detections
                    )
                    severity = round(weighted_sum / total_area, 4)
                else:
                    severity = 0.0
    else:
        primary = "Healthy sample"
        highest_conf = 1.0
        detections = []
        severity = 0.0

    return {
        "imageName": file.filename,
        "primaryDiagnosis": primary,
        "highestConfidence": highest_conf,
        "severity": severity,
        "detections": detections,
    }

@app.post("/recommend-treatment", response_model=TreatmentPlan)
def recommend_treatment(payload: DiagnosticInput):
    return expert_system.evaluate(payload)