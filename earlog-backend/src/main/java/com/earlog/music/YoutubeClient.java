package com.earlog.music;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.HtmlUtils;

@Component
public class YoutubeClient {

    private final RestClient restClient;

    public YoutubeClient(RestClient.Builder builder, @Value("${earlog.youtube-api-key}") String apiKey) {
        this.restClient = builder
                .baseUrl("https://www.googleapis.com/youtube/v3")
                .defaultHeader("X-Goog-Api-Key", apiKey)
                .build();
    }

    public List<VideoResult> search(String term) {
        return restClient.get()
                .uri("/search?part=snippet&type=video&videoEmbeddable=true&maxResults=5&q={term}", term)
                .retrieve()
                .body(Result.class)
                .items().stream()
                .map(Item::toVideo)
                .toList();
    }

    private record Result(List<Item> items) {
    }

    private record Item(Id id, Snippet snippet) {

        VideoResult toVideo() {
            String videoId = id.videoId();
            return new VideoResult(
                    videoId,
                    HtmlUtils.htmlUnescape(snippet.title()),
                    HtmlUtils.htmlUnescape(snippet.channelTitle()),
                    "https://i.ytimg.com/vi/" + videoId + "/mqdefault.jpg");
        }
    }

    private record Id(String videoId) {
    }

    private record Snippet(String title, String channelTitle) {
    }
}
