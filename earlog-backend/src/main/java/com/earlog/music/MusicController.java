package com.earlog.music;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/music")
public class MusicController {

    private final MusicService musicService;

    public MusicController(MusicService musicService) {
        this.musicService = musicService;
    }

    @GetMapping("/search")
    public List<MusicTrack> search(@RequestParam String q) {
        return musicService.search(q);
    }

    @GetMapping("/deezer/{id}/preview")
    public PreviewResponse deezerPreview(@PathVariable long id) {
        return musicService.getDeezerPreview(id);
    }
}