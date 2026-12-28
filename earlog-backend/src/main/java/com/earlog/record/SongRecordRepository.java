package com.earlog.record;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SongRecordRepository extends JpaRepository<SongRecord, Long> {

    @EntityGraph(attributePaths = "tags")
    List<SongRecord> findByUserIdOrderByRecordDateAscCreatedAtAsc(Long userId);

    Optional<SongRecord> findByIdAndUserId(Long id, Long userId);
    boolean existsByUserIdAndPhotoUrl(Long userId, String photoUrl);
}
