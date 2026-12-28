package com.earlog.record;

import com.earlog.photo.PhotoService;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.earlog.photo.PhotoUnused;
import org.springframework.context.ApplicationEventPublisher;

@Service
public class RecordService {

    private final SongRecordRepository songRecordRepository;
    private final PhotoService photoService;
    private final ApplicationEventPublisher eventPublisher;

    public RecordService(SongRecordRepository songRecordRepository, PhotoService photoService, ApplicationEventPublisher eventPublisher) {
        this.songRecordRepository = songRecordRepository;
        this.photoService = photoService;
        this.eventPublisher = eventPublisher;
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
        String oldPhotoUrl = record.getPhotoUrl();
        record.change(request);
        RecordResponse response = RecordResponse.from(songRecordRepository.saveAndFlush(record));
        cleanUpPhoto(userId, oldPhotoUrl);
        return response;
    }

    @Transactional
    public void delete(Long userId, Long id) {
        SongRecord record = findMine(userId, id);
        songRecordRepository.delete(record);
        cleanUpPhoto(userId, record.getPhotoUrl());
    }

    private void cleanUpPhoto(Long userId, String photoUrl) {
        if (!photoUrl.isEmpty() && !songRecordRepository.existsByUserIdAndPhotoUrl(userId, photoUrl)) {
            eventPublisher.publishEvent(new PhotoUnused(userId, photoUrl));
        }
    }

    private SongRecord findMine(Long userId, Long id) {
        return songRecordRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
