package com.earlog.record;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SongRecordRepository extends JpaRepository<SongRecord, Long> {

    @EntityGraph(attributePaths = "tags")
    List<SongRecord> findByUserIdOrderByRecordDateAscCreatedAtAsc(Long userId);
}