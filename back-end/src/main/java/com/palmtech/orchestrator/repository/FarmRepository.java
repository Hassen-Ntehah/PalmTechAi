package com.palmtech.orchestrator.repository;

import com.palmtech.orchestrator.model.Farm;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FarmRepository extends MongoRepository<Farm, String> {
    List<Farm> findByOwnerId(String ownerId);
}
