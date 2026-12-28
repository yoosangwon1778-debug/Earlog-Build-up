package com.earlog.record;

import com.earlog.photo.PhotoService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RecordService {

    private final SongRecordRepository songRecordRepository;
    private final PhotoService photoService;

    public RecordService(SongRecordRepository songRecordRepository, PhotoService photoService) {
        this.songRecordRepository = songRecordRepository;
        this.photoService = photoService;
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
        photoService.checkMine(userId, request.photoUrl());
        SongRecord record = songRecordRepository.save(new SongRecord(userId, request));
        return RecordResponse.from(record);
    }

    @Transactional
    public RecordResponse update(Long userId, Long id, RecordRequest request) {
        SongRecord record = findMine(userId, id);
        photoService.checkMine(userId, request.photoUrl());
        record.change(request);
        return RecordResponse.from(songRecordRepository.saveAndFlush(record));
    }

    @Transactional
    public void delete(Long userId, Long id) {
        songRecordRepository.delete(findMine(userId, id));
    }

    private SongRecord findMine(Long userId, Long id) {
        return songRecordRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
