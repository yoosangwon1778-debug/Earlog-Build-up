package com.earlog.record;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record RecordResponse(
        Long id,
        LocalDate date,
        String song,
        String artist,
        String region,
        String genre,
        String mood,
        String story,
        String photoUrl,
        List<String> tags,
        String coverUrl,
        String musicUrl,
        String previewUrl,
        String deezerId,
        boolean coverChecked,
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime createdAt,
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime updatedAt
) {
    public static RecordResponse from(SongRecord r) {
        return new RecordResponse(
                r.getId(), r.getRecordDate(), r.getSong(), r.getArtist(),
                r.getRegion(), r.getGenre(), r.getMood(), r.getStory(), r.getPhotoUrl(),
                List.copyOf(r.getTags()),
                r.getCoverUrl(), r.getMusicUrl(), r.getPreviewUrl(), r.getDeezerId(),
                r.isCoverChecked(), r.getCreatedAt(), r.getUpdatedAt());
    }
}