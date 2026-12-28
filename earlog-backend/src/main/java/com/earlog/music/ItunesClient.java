package com.earlog.music;

import java.util.List;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.json.JsonMapper;

@Component
public class ItunesClient {

    private final RestClient restClient;
    private final JsonMapper jsonMapper;

    public ItunesClient(RestClient.Builder builder, JsonMapper jsonMapper) {
        this.restClient = builder.baseUrl("https://itunes.apple.com").build();
        this.jsonMapper = jsonMapper;
    }

    public List<MusicTrack> search(String term) {
        String json = restClient.get()
                .uri("/search?term={term}&country=us&media=music&entity=song&limit=8", term)
                .retrieve()
                .body(String.class);
        return jsonMapper.readValue(json, Result.class).results().stream()
                .map(Song::toTrack)
                .toList();
    }

    private record Result(List<Song> results) {
    }

    private record Song(String trackId, String trackName, String artistName, String collectionName,
                        String artworkUrl100, String previewUrl) {

        MusicTrack toTrack() {
            String cover = artworkUrl100 == null ? "" : artworkUrl100.replace("100x100", "600x600");
            String preview = previewUrl == null ? "" : previewUrl;
            return new MusicTrack(trackName, artistName, collectionName, cover, preview, "", trackId, "itunes");
        }
    }
}