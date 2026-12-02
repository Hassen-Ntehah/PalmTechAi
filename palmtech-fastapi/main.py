import io
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps
from expert_system import DiagnosticInput, TreatmentPlan, PalmTechExpertSystem
from onnx_detector import ONNXLeafDetector
from severity_estimator import estimate_leaf_severity

app = FastAPI(title="PalmTech AI Inference Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

detector = ONNXLeafDetector("models/best.onnx")
expert_system = PalmTechExpertSystem()


@app.get("/health")
def health_check():
    return {"status": "ok", "model_classes": detector.names}


@app.post("/predict-disease")
async def predict_disease(file: UploadFile = File(...)):
    image_bytes = await file.read()
    image = ImageOps.exif_transpose(Image.open(io.BytesIO(image_bytes))).convert("RGB")

    raw_detections = detector.predict(image, conf_thres=0.50)

    if raw_detections:
        top = max(raw_detections, key=lambda d: d["confidence"])
        primary = top["label"]
        highest_conf = top["confidence"]

        if primary == "Healthy sample":
            detections = []
            overall_severity = 0.0
        else:
            # Exclusively retain detections for the disease with the highest confidence
            filtered = [d for d in raw_detections if d["label"] == primary]
            filtered.sort(key=lambda d: d["confidence"], reverse=True)
            detections = []
            for det in filtered:
                box_severity = estimate_leaf_severity(
                    image, (det["x1"], det["y1"], det["x2"], det["y2"]), det["label"]
                )
                detections.append({**det, "severity": box_severity})
            overall_severity = max(d["severity"] for d in detections)
    else:
        primary = "Healthy sample"
        highest_conf = 1.0
        detections = []
        overall_severity = 0.0

    return {
        "imageName": file.filename,
        "primaryDiagnosis": primary,
        "highestConfidence": highest_conf,
        "severity": overall_severity,
        "detections": detections,
    }


@app.post("/recommend-treatment", response_model=TreatmentPlan)
def recommend_treatment(payload: DiagnosticInput):
    return expert_system.evaluate(payload)
