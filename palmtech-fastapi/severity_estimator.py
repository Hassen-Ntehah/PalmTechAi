import cv2
import numpy as np
from PIL import Image


def estimate_leaf_severity(
    pil_image: Image.Image,
    box_xyxy: tuple[float, float, float, float],
    disease_label: str,
) -> float:
    """
    Computes infection severity (0.0 to 1.0) inside a YOLO leaf bounding box
    using disease-specific HSV color segmentation (Symptomatic / Total Leaf Pixels).
    """
    if disease_label == "Healthy sample":
        return 0.0

    # 1. Crop the detected leaf ROI from the image
    w, h = pil_image.size
    x1 = max(0, int(box_xyxy[0]))
    y1 = max(0, int(box_xyxy[1]))
    x2 = min(w, int(box_xyxy[2]))
    y2 = min(h, int(box_xyxy[3]))

    if x2 <= x1 or y2 <= y1:
        return 0.0

    crop_rgb = np.array(pil_image.crop((x1, y1, x2, y2)))
    hsv = cv2.cvtColor(crop_rgb, cv2.COLOR_RGB2HSV)

    # 2. Healthy chlorophyll (green palm frond)
    healthy_mask = cv2.inRange(hsv, np.array([35, 35, 35]), np.array([85, 255, 255]))

    # 3. Symptomatic masks tailored to date palm pathology
    # Yellow / pale-orange chlorosis (Deficiencies, Fusarium Wilt)
    chlorosis_mask = cv2.inRange(hsv, np.array([18, 35, 50]), np.array([34, 255, 255]))

    # Brown / dark-brown / charred necrosis (Black Scorch, Leaf Spots, Rachis Blight)
    necrosis_low = cv2.inRange(hsv, np.array([0, 30, 20]), np.array([17, 255, 170]))
    necrosis_high = cv2.inRange(hsv, np.array([165, 30, 20]), np.array([179, 255, 170]))
    necrosis_mask = cv2.bitwise_or(necrosis_low, necrosis_high)

    # Whitish-gray waxy scale crust (Parlatoria Blanchardi), excluding blown-out sky (V=255)
    scale_mask = cv2.inRange(hsv, np.array([0, 0, 145]), np.array([179, 45, 240]))

    # 4. Select the relevant symptom mask for the predicted disease class
    if "Deficiency" in disease_label or disease_label == "Fusarium Wilt":
        symptom_mask = cv2.bitwise_or(chlorosis_mask, necrosis_mask)
    elif disease_label in ["Black Scorch", "Leaf Spots", "Rachis Blight"]:
        symptom_mask = cv2.bitwise_or(necrosis_mask, chlorosis_mask)
    elif disease_label == "Parlatoria Blanchardi":
        symptom_mask = cv2.bitwise_or(scale_mask, chlorosis_mask)
    else:
        symptom_mask = cv2.bitwise_or(chlorosis_mask, necrosis_mask)

    # Clean up tiny 1-2px noise
    kernel = np.ones((3, 3), np.uint8)
    healthy_mask = cv2.morphologyEx(healthy_mask, cv2.MORPH_OPEN, kernel)
    symptom_mask = cv2.morphologyEx(symptom_mask, cv2.MORPH_OPEN, kernel)

    healthy_px = int(np.count_nonzero(healthy_mask))
    symptom_px = int(np.count_nonzero(symptom_mask))
    total_leaf_px = healthy_px + symptom_px

    if total_leaf_px == 0:
        return 0.0

    severity = symptom_px / total_leaf_px
    return round(min(max(severity, 0.0), 1.0), 4)