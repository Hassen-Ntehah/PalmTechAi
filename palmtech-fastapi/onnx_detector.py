import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

CLASS_NAMES = [
    "Healthy sample",
    "Potassium Deficiency",
    "Manganese Deficiency",
    "Magnesium Deficiency",
    "Black Scorch",
    "Leaf Spots",
    "Fusarium Wilt",
    "Rachis Blight",
    "Parlatoria Blanchardi",
]


class ONNXLeafDetector:
    def __init__(self, model_path: str, imgsz: int = 640):
        self.imgsz = imgsz
        self.session = ort.InferenceSession(
            model_path, providers=["CPUExecutionProvider"]
        )
        self.input_name = self.session.get_inputs()[0].name
        self.names = {i: name for i, name in enumerate(CLASS_NAMES)}

    def _letterbox(self, img_rgb: np.ndarray):
        h, w = img_rgb.shape[:2]
        scale = min(self.imgsz / h, self.imgsz / w)
        new_w, new_h = int(round(w * scale)), int(round(h * scale))

        resized = cv2.resize(img_rgb, (new_w, new_h), interpolation=cv2.INTER_LINEAR)
        pad_w = (self.imgsz - new_w) / 2
        pad_h = (self.imgsz - new_h) / 2

        top, bottom = int(round(pad_h - 0.1)), int(round(pad_h + 0.1))
        left, right = int(round(pad_w - 0.1)), int(round(pad_w + 0.1))

        padded = cv2.copyMakeBorder(
            resized, top, bottom, left, right, cv2.BORDER_CONSTANT, value=(114, 114, 114)
        )
        return padded, scale, left, top

    def predict(self, pil_image: Image.Image, conf_thres: float = 0.42, iou_thres: float = 0.45):
        img_rgb = np.array(pil_image)
        orig_h, orig_w = img_rgb.shape[:2]

        # 1. Preprocess
        padded, scale, pad_x, pad_y = self._letterbox(img_rgb)
        blob = padded.astype(np.float32) / 255.0
        blob = np.transpose(blob, (2, 0, 1))[None, ...]  # (1, 3, 640, 640)

        # 2. Run ONNX inference -> output shape: (1, 4 + num_classes, 8400)
        outputs = self.session.run(None, {self.input_name: blob})[0]
        preds = np.transpose(outputs[0], (1, 0))  # (8400, 13)

        # 3. Filter by confidence
        class_scores = preds[:, 4:]
        class_ids = np.argmax(class_scores, axis=1)
        confidences = class_scores[np.arange(len(preds)), class_ids]

        mask = confidences >= conf_thres
        preds = preds[mask]
        class_ids = class_ids[mask]
        confidences = confidences[mask]

        if len(preds) == 0:
            return []

        # 4. Convert (cx, cy, w, h) -> original image (x1, y1, x2, y2)
        cx, cy, bw, bh = preds[:, 0], preds[:, 1], preds[:, 2], preds[:, 3]
        x1 = np.clip((cx - bw / 2 - pad_x) / scale, 0, orig_w)
        y1 = np.clip((cy - bh / 2 - pad_y) / scale, 0, orig_h)
        x2 = np.clip((cx + bw / 2 - pad_x) / scale, 0, orig_w)
        y2 = np.clip((cy + bh / 2 - pad_y) / scale, 0, orig_h)

        # 5. Non-Maximum Suppression (NMS)
        nms_boxes = np.stack([x1, y1, x2 - x1, y2 - y1], axis=1).tolist()
        indices = cv2.dnn.NMSBoxes(nms_boxes, confidences.tolist(), conf_thres, iou_thres)

        detections = []
        if len(indices) > 0:
            for idx in indices.flatten():
                detections.append({
                    "label": self.names[int(class_ids[idx])],
                    "confidence": round(float(confidences[idx]), 4),
                    "x1": round(float(x1[idx]), 2),
                    "y1": round(float(y1[idx]), 2),
                    "x2": round(float(x2[idx]), 2),
                    "y2": round(float(y2[idx]), 2),
                })

        return detections