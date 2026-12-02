package com.palmtech.orchestrator.controller;

import com.palmtech.orchestrator.dto.SaveDiseaseRecordRequest;
import com.palmtech.orchestrator.model.DiseaseRecord;
import com.palmtech.orchestrator.repository.DiseaseRecordRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/disease-records")
public class DiseaseRecordController {

    private final DiseaseRecordRepository diseaseRecordRepository;

    public DiseaseRecordController(DiseaseRecordRepository diseaseRecordRepository) {
        this.diseaseRecordRepository = diseaseRecordRepository;
    }

    @PostMapping
    public ResponseEntity<DiseaseRecord> saveRecord(@Valid @RequestBody SaveDiseaseRecordRequest request) {
        String effectiveUserId = request.getUserId();
        if (effectiveUserId == null || effectiveUserId.isBlank()) {
            effectiveUserId = "anonymous_user";
        }

        DiseaseRecord record = new DiseaseRecord(
            request.getFarmId(),
            effectiveUserId,
            request.getImageName(),
            request.getImageData(),
            request.getPrimaryDiagnosis(),
            request.getSeverity(),
            request.getDetectionBoxes()
        );

        DiseaseRecord savedRecord = diseaseRecordRepository.save(record);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedRecord);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<DiseaseRecord>> getRecordsByUser(@PathVariable String userId) {
        List<DiseaseRecord> records = diseaseRecordRepository.findByUserIdOrderByScannedAtDesc(userId);
        return ResponseEntity.ok(records);
    }

    @GetMapping("/farm/{farmId}")
    public ResponseEntity<List<DiseaseRecord>> getRecordsByFarm(@PathVariable String farmId) {
        List<DiseaseRecord> records = diseaseRecordRepository.findByFarmIdOrderByScannedAtDesc(farmId);
        return ResponseEntity.ok(records);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DiseaseRecord> getRecordById(@PathVariable String id) {
        return diseaseRecordRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecord(@PathVariable String id) {
        if (diseaseRecordRepository.existsById(id)) {
            diseaseRecordRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
