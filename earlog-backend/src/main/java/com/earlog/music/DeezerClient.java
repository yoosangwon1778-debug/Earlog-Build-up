package com.earlog.music;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class DeezerClient {

    private final RestClient restClient;

    public DeezerClient(RestClient.Builder builder) {
        this.restClient = builder.baseUrl("https://api.deezer.com").build();
    }

    public List<MusicTrack> search(String term) {
        Result result = restClient.get()
                .uri("/search?q={term}&limit=8", term)
                .retrieve()
                .body(Result.class);
        if (result.data() == null) {
            return List.of();
        }
        return result.data().stream()
                .map(Song::toTrack)
                .toList();
    }

    public String findPreview(long id) {
        return restClient.get()
                .uri("/track/{id}", id)
                .retrieve()
                .body(Track.class)
                .preview();
    }

    private record Track(String preview) {
    }

    private record Result(List<Song> data) {
    }

    private record Song(String id, String title, Artist artist, Album album) {

        MusicTrack toTrack() {
            String cover = album.coverXl() == null ? "" : album.coverXl();
            return new MusicTrack(title, artist.name(), album.title(), cover, "", id, id, "deezer");
        }
    }

    private record Artist(String name) {
    }

    private record Album(String title, @JsonProperty("cover_xl") String coverXl) {
    }
}