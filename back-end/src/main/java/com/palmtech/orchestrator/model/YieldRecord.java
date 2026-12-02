package com.palmtech.orchestrator.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Document(collection = "yield_records")
public class YieldRecord {

    @Id
    private String id;

    @Indexed
    private String farmId;

    @Indexed
    private String userId;

    private Integer seasonYear;

    private Map<String, Object> inputFeatures = new HashMap<>();

    private Double predictedYieldKg;

    private Instant forecastedAt = Instant.now();

    public YieldRecord() {
    }

    public YieldRecord(String farmId, String userId, Integer seasonYear, Map<String, Object> inputFeatures, Double predictedYieldKg) {
        this.farmId = farmId;
        this.userId = userId;
        this.seasonYear = seasonYear;
        this.inputFeatures = inputFeatures != null ? inputFeatures : new HashMap<>();
        this.predictedYieldKg = predictedYieldKg;
        this.forecastedAt = Instant.now();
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

    public Integer getSeasonYear() {
        return seasonYear;
    }

    public void setSeasonYear(Integer seasonYear) {
        this.seasonYear = seasonYear;
    }

    public Map<String, Object> getInputFeatures() {
        return inputFeatures;
    }

    public void setInputFeatures(Map<String, Object> inputFeatures) {
        this.inputFeatures = inputFeatures;
    }

    public Double getPredictedYieldKg() {
        return predictedYieldKg;
    }

    public void setPredictedYieldKg(Double predictedYieldKg) {
        this.predictedYieldKg = predictedYieldKg;
    }

    public Instant getForecastedAt() {
        return forecastedAt;
    }

    public void setForecastedAt(Instant forecastedAt) {
        this.forecastedAt = forecastedAt;
    }
}
