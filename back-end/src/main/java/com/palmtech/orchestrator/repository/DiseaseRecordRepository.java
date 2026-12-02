package com.palmtech.orchestrator.repository;

import com.palmtech.orchestrator.model.DiseaseRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DiseaseRecordRepository extends MongoRepository<DiseaseRecord, String> {
    List<DiseaseRecord> findByFarmIdOrderByScannedAtDesc(String farmId);
    List<DiseaseRecord> findByUserIdOrderByScannedAtDesc(String userId);
}
