package com.palmtech.orchestrator.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "disease_records")
public class DiseaseRecord {

    @Id
    private String id;

    @Indexed
    private String farmId;

    @Indexed
    private String userId;

    private String imageName;

    private String imageData; // Base64 data URL of the uploaded leaf image

    private String primaryDiagnosis;

    private Double severity;

    private List<DetectionBox> detectionBoxes = new ArrayList<>();

    private Instant scannedAt = Instant.now();

    public DiseaseRecord() {
    }

    public DiseaseRecord(String farmId, String userId, String imageName, String imageData, String primaryDiagnosis, Double severity, List<DetectionBox> detectionBoxes) {
        this.farmId = farmId;
        this.userId = userId;
        this.imageName = imageName;
        this.imageData = imageData;
        this.primaryDiagnosis = primaryDiagnosis;
        this.severity = severity;
        this.detectionBoxes = detectionBoxes != null ? detectionBoxes : new ArrayList<>();
        this.scannedAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getFarmId() {
        return farmId;
    }

    public void setFarmId(String farmId) {
        this.farmId = farmId;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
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

    public Instant getScannedAt() {
        return scannedAt;
    }

    public void setScannedAt(Instant scannedAt) {
        this.scannedAt = scannedAt;
    }
}
