package com.earlog.music;

import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class MusicService {

    private final ItunesClient itunesClient;

    public MusicService(ItunesClient itunesClient) {
        this.itunesClient = itunesClient;
    }

    public List<MusicTrack> search(String q) {
        String term = q.strip();
        if (term.isEmpty()) {
            return List.of();
        }
        return itunesClient.search(term);
    }
}