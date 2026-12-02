from pydantic import BaseModel, Field
from typing import List, Literal

class DiagnosticInput(BaseModel):
    disease_class: str = Field(..., description="Classified disease from YOLO")
    severity: float = Field(..., ge=0.0, le=1.0, description="Bounding box area / total leaf area")
    tree_age: int = Field(..., ge=1, description="Age of the date palm in years")
    soil_ph: Literal["Acidic", "Neutral", "Alkaline"] = Field(
        default="Neutral", description="Acidic, Neutral, or Alkaline"
    )

class TreatmentPlan(BaseModel):
    disease: str
    active_ingredient: str
    action_protocol: str
    dosage_grams: float
    water_volume_liters: float
    warnings: List[str]

class PalmTechExpertSystem:
    def __init__(self):
        self.get_canopy_volume = lambda age: 5.0 if age < 5 else 15.0 + min((age - 5) * 0.5, 10.0)

    def evaluate(self, data: DiagnosticInput) -> TreatmentPlan:
        disease = data.disease_class
        severity = data.severity
        age = data.tree_age
        soil_ph = data.soil_ph

        is_severe = severity > 0.5
        is_moderate = 0.2 < severity <= 0.5

        ingredient = "None"
        protocol = "Standard Maintenance"
        dosage = 0.0
        volume = self.get_canopy_volume(age)
        warnings = []

        if disease == "Fusarium Wilt":
            ingredient = "None (Incurable)"
            protocol = "Immediate Quarantine and Eradication"
            warnings.append("Vascular pathogen detected. Do not apply fertilizer or water, it will spread spores.")
            warnings.append("Sterilize all pruning tools with 25% bleach. Uproot and burn tree.")
            volume = 0.0

        elif "Deficiency" in disease:
            protocol = "Soil/Fertigation Application"
            maturity_factor = 1.0 + min((age - 5) * 0.05, 0.5) if age >= 5 else 0.5

            if disease == "Potassium Deficiency":
                ingredient = "Potassium Sulfate (K₂SO₄)"
                base_dose = 1500 if age >= 5 else 200
                dosage = base_dose + (6000 * severity * maturity_factor)

            elif disease == "Magnesium Deficiency":
                ingredient = "Magnesium Sulfate Heptahydrate (MgSO₄·7H₂O)"
                base_dose = 500 if age >= 5 else 150
                dosage = base_dose + (1300 * severity * maturity_factor)

            elif disease == "Manganese Deficiency":
                ingredient = "Manganese Sulfate (MnSO₄)"
                base_dose = 400 if age >= 5 else 100
                dosage = base_dose + (1100 * severity * maturity_factor)
                if soil_ph.lower() == "alkaline":
                    dosage *= 1.2
                    warnings.append("Alkaline soil detected. Co-inject Phosphoric Acid to lower pH and unlock Manganese.")

        elif disease in ["Black Scorch", "Leaf Spots", "Rachis Blight"]:
            concentration_multiplier = 3.0 if is_severe else (2.0 if is_moderate else 1.0)

            if disease == "Black Scorch":
                ingredient = "Score 250 EC (Difenoconazole) or Phyton-27"
                protocol = f"Crown Drench ({int(concentration_multiplier * 100)}% Commercial Dose)"
                dosage = 2.5 * concentration_multiplier * volume
                if is_severe:
                    warnings.append("Severe terminal bud rot risk. Surgically prune and burn charred tissues before spraying.")

            elif disease in ["Leaf Spots", "Rachis Blight"]:
                ingredient = "Pentanol (Systemic) or Carbendazim 50%"
                protocol = f"Foliar Spray ({int(concentration_multiplier * 100)}% Commercial Dose)"
                dosage = 3.0 * concentration_multiplier * volume

        elif disease == "Parlatoria Blanchardi":
            if not is_moderate and not is_severe:
                ingredient = "Biocontrol Agents (Pharoscymnus / Chilocorus)"
                protocol = "Cultural Control"
                warnings.append("Infestation below chemical threshold. Avoid pesticides to protect natural predators.")
            elif is_moderate:
                ingredient = "TIAM 25% WG (Thiamethoxam) + Beauveria bassiana"
                protocol = "Bio-Integrated Spray"
                dosage = 6.0 * volume * severity
            else:
                ingredient = "0.5% Rogor (Dimethoate) + 2% White Mineral Oil"
                protocol = "Full Chemical Drench (25 minutes per tree)"
                dosage = 15.0 * volume * severity
                warnings.append("Severe outbreak. Ensure severe cutback pruning of outer fronds before application.")

        elif disease == "Healthy sample":
            ingredient = "NPK (20:20:20)"
            protocol = "Annual Baseline Maintenance"
            dosage = min(300 + (age * 50), 1300)
            warnings.append("Maintain 8 to 9 green leaves per bunch for optimal photosynthesis.")

        return TreatmentPlan(
            disease=disease,
            active_ingredient=ingredient,
            action_protocol=protocol,
            dosage_grams=round(dosage, 0),
            water_volume_liters=round(volume, 1),
            warnings=warnings
        )