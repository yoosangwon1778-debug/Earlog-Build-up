package com.earlog.record;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "records")
public class SongRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    private LocalDate recordDate;
    private String song;
    private String artist;
    private String region;
    private String genre;
    private String mood;
    private String story;
    private String photoUrl;
    private String coverUrl;
    private String musicUrl;
    private String previewUrl;
    private String deezerId;
    private boolean coverChecked;

    @ElementCollection
    @CollectionTable(name = "record_tags", joinColumns = @JoinColumn(name = "record_id"))
    @OrderColumn(name = "tag_order")
    @Column(name = "tag")
    private List<String> tags = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public SongRecord(Long userId, RecordRequest request) {
        this.userId = userId;
        change(request);
    }

    protected SongRecord() {

    }

    public void change(RecordRequest request) {
        this.recordDate = request.date();
        this.song = request.song();
        this.artist = request.artist();
        this.region = request.region();
        this.genre = request.genre();
        this.mood = request.mood();
        this.story = request.story();
        this.photoUrl = request.photoUrl();
        this.coverUrl = request.coverUrl();
        this.musicUrl = request.musicUrl();
        this.previewUrl = request.previewUrl();
        this.deezerId = request.deezerId();
        this.coverChecked = request.coverChecked();
        this.tags.clear();
        this.tags.addAll(request.tags());
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public LocalDate getRecordDate() {
        return recordDate;
    }

    public String getSong() {
        return song;
    }

    public String getArtist() {
        return artist;
    }

    public String getRegion() {
        return region;
    }

    public String getGenre() {
        return genre;
    }

    public String getMood() {
        return mood;
    }

    public String getStory() {
        return story;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public String getCoverUrl() {
        return coverUrl;
    }

    public String getMusicUrl() {
        return musicUrl;
    }

    public String getPreviewUrl() {
        return previewUrl;
    }

    public String getDeezerId() {
        return deezerId;
    }

    public boolean isCoverChecked() {
        return coverChecked;
    }

    public List<String> getTags() {
        return tags;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
