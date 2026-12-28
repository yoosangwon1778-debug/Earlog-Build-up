package com.earlog.record;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RecordService {

    private final SongRecordRepository songRecordRepository;

    public RecordService(SongRecordRepository songRecordRepository) {
        this.songRecordRepository = songRecordRepository;
    }

    @Transactional(readOnly = true)
    public List<RecordResponse> getAll(Long userId) {
        return songRecordRepository.findByUserIdOrderByRecordDateAscCreatedAtAsc(userId)
                .stream()
                .map(RecordResponse::from)
                .toList();
    }

    @Transactional
    public RecordResponse create(Long userId, RecordRequest request) {
        SongRecord record = songRecordRepository.save(new SongRecord(userId, request));
        return RecordResponse.from(record);
    }
}