package com.palmtech.orchestrator.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "farms")
public class Farm {

    @Id
    private String id;

    @Indexed
    private String ownerId;

    private String name;

    private String region;

    private Double areaHectares;

    private Integer palmTreeCount;

    private String palmVariety;

    private Instant createdAt = Instant.now();

    public Farm() {
    }

    public Farm(String ownerId, String name, String region, Double areaHectares, Integer palmTreeCount, String palmVariety) {
        this.ownerId = ownerId;
        this.name = name;
        this.region = region;
        this.areaHectares = areaHectares;
        this.palmTreeCount = palmTreeCount;
        this.palmVariety = palmVariety;
        this.createdAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(String ownerId) {
        this.ownerId = ownerId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public Double getAreaHectares() {
        return areaHectares;
    }

    public void setAreaHectares(Double areaHectares) {
        this.areaHectares = areaHectares;
    }

    public Integer getPalmTreeCount() {
        return palmTreeCount;
    }

    public void setPalmTreeCount(Integer palmTreeCount) {
        this.palmTreeCount = palmTreeCount;
    }

    public String getPalmVariety() {
        return palmVariety;
    }

    public void setPalmVariety(String palmVariety) {
        this.palmVariety = palmVariety;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
