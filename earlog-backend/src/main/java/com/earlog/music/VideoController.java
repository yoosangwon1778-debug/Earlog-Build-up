package com.earlog.music;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/videos")
public class VideoController {

    private static final Logger log = LoggerFactory.getLogger(VideoController.class);

    private final YoutubeClient youtubeClient;

    public VideoController(YoutubeClient youtubeClient) {
        this.youtubeClient = youtubeClient;
    }

    @GetMapping("/search")
    public List<VideoResult> search(@RequestParam String q) {
        String term = q.strip();
        if (term.isEmpty()) {
            return List.of();
        }
        try {
            return youtubeClient.search(term);
        } catch (RuntimeException e) {
            log.warn("유튜브 검색 실패", e);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY);
        }
    }
}
