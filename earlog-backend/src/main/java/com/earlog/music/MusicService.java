package com.earlog.music;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MusicService {

    private static final Logger log = LoggerFactory.getLogger(MusicService.class);

    private final ItunesClient itunesClient;
    private final DeezerClient deezerClient;

    public MusicService(ItunesClient itunesClient, DeezerClient deezerClient) {
        this.itunesClient = itunesClient;
        this.deezerClient = deezerClient;
    }

    public List<MusicTrack> search(String q) {
        String term = q.strip();
        if (term.isEmpty()) {
            return List.of();
        }

        List<MusicTrack> tracks = new ArrayList<>();
        int failed = 0;
        try {
            tracks.addAll(itunesClient.search(term));
        } catch (RuntimeException e) {
            log.warn("iTunes 검색 실패", e);
            failed++;
        }
        try {
            tracks.addAll(deezerClient.search(term));
        } catch (RuntimeException e) {
            log.warn("Deezer 검색 실패", e);
            failed++;
        }
        if (failed == 2) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY);
        }

        Set<String> seen = new HashSet<>();
        return tracks.stream()
                .filter(track -> seen.add(sameKey(track)))
                .toList();
    }

    public PreviewResponse getDeezerPreview(long id) {
        String previewUrl;
        try {
            previewUrl = deezerClient.findPreview(id);
        } catch (RuntimeException e) {
            log.warn("Deezer 미리듣기 실패", e);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY);
        }
        if (previewUrl == null || previewUrl.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return new PreviewResponse(previewUrl);
    }

    private String sameKey(MusicTrack track) {
        return (track.title() + "|" + track.artist()).toLowerCase().replaceAll("\\s", "");
    }
}