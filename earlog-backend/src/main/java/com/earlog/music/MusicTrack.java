package com.earlog.music;

public record MusicTrack(
        String title,
        String artist,
        String album,
        String coverUrl,
        String previewUrl,
        String deezerId,
        String externalId,
        String source
) {
}