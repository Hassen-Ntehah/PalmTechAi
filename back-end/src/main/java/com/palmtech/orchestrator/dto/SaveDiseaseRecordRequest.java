package com.palmtech.orchestrator.dto;

import com.palmtech.orchestrator.model.DetectionBox;
import jakarta.validation.constraints.NotBlank;

import java.util.ArrayList;
import java.util.List;

public class SaveDiseaseRecordRequest {

    private String userId;

    private String farmId;

    @NotBlank(message = "Image name is required")
    private String imageName;

    private String imageData;

    @NotBlank(message = "Primary diagnosis is required")
    private String primaryDiagnosis;

    private Double severity;

    private List<DetectionBox> detectionBoxes = new ArrayList<>();

    public SaveDiseaseRecordRequest() {
    }

    public SaveDiseaseRecordRequest(String userId, String farmId, String imageName, String imageData, String primaryDiagnosis, Double severity, List<DetectionBox> detectionBoxes) {
        this.userId = userId;
        this.farmId = farmId;
        this.imageName = imageName;
        this.imageData = imageData;
        this.primaryDiagnosis = primaryDiagnosis;
        this.severity = severity;
        this.detectionBoxes = detectionBoxes;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getFarmId() {
        return farmId;
    }

    public void setFarmId(String farmId) {
        this.farmId = farmId;
    }

    public String getImageName() {
        return imageName;
    }

    public void setImageName(String imageName) {
        this.imageName = imageName;
    }

    public String getImageData() {
        return imageData;
    }

    public void setImageData(String imageData) {
        this.imageData = imageData;
    }

    public String getPrimaryDiagnosis() {
        return primaryDiagnosis;
    }

    public void setPrimaryDiagnosis(String primaryDiagnosis) {
        this.primaryDiagnosis = primaryDiagnosis;
    }

    public Double getSeverity() {
        return severity;
    }

    public void setSeverity(Double severity) {
        this.severity = severity;
    }

    public List<DetectionBox> getDetectionBoxes() {
        return detectionBoxes;
    }

    public void setDetectionBoxes(List<DetectionBox> detectionBoxes) {
        this.detectionBoxes = detectionBoxes;
    }
}
