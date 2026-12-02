import io
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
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
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    raw_detections = detector.predict(image, conf_thres=0.42)
    detections = []

    for det in raw_detections:
        box_severity = estimate_leaf_severity(
            image, (det["x1"], det["y1"], det["x2"], det["y2"]), det["label"]
        )
        detections.append({**det, "severity": box_severity})

    if detections:
        top = max(detections, key=lambda d: d["confidence"])
        primary = top["label"]
        disease_severities = [
            d["severity"] for d in detections if d["label"] != "Healthy sample"
        ]
        overall_severity = max(disease_severities) if disease_severities else 0.0
    else:
        primary = "Healthy sample"
        overall_severity = 0.0

    return {
        "imageName": file.filename,
        "primaryDiagnosis": primary,
        "severity": overall_severity,
        "detections": detections,
    }


@app.post("/recommend-treatment", response_model=TreatmentPlan)
def recommend_treatment(payload: DiagnosticInput):
    return expert_system.evaluate(payload)