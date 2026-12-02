package com.palmtech.orchestrator.repository;

import com.palmtech.orchestrator.model.YieldRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface YieldRecordRepository extends MongoRepository<YieldRecord, String> {
    List<YieldRecord> findByFarmIdOrderBySeasonYearDesc(String farmId);
}
