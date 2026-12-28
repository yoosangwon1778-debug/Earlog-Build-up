package com.earlog.music;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.server.ResponseStatusException;

// iTunes와 Deezer가 무엇을 답할지 정해 두고, 합치는 규칙만 확인해요
class MusicServiceTest {

    ItunesClient itunes = mock(ItunesClient.class);
    DeezerClient deezer = mock(DeezerClient.class);
    MusicService service = new MusicService(itunes, deezer);

    MusicTrack track(String title, String artist, String source) {
        return new MusicTrack(title, artist, "", "", "", "", "1", source);
    }

    // iTunes 결과가 먼저 오고, 제목과 가수가 같은 곡은 하나만 남는지
    @Test
    void mergesWithoutDuplicates() {
        MusicTrack fromItunes = track("Love wins all", "IU", "itunes");
        MusicTrack onlyDeezer = track("밤편지", "아이유", "deezer");
        when(itunes.search("IU")).thenReturn(List.of(fromItunes));
        when(deezer.search("IU")).thenReturn(List.of(track("LOVE WINS ALL", "iu", "deezer"), onlyDeezer));

        assertThat(service.search(" IU ")).containsExactly(fromItunes, onlyDeezer);
    }

    // 한쪽이 실패해도 다른 쪽 결과는 나오는지
    @Test
    void oneFailureKeepsOtherResult() {
        MusicTrack song = track("밤편지", "아이유", "deezer");
        when(itunes.search("a")).thenThrow(new ResourceAccessException("끊김"));
        when(deezer.search("a")).thenReturn(List.of(song));
        assertThat(service.search("a")).containsExactly(song);

        when(itunes.search("b")).thenReturn(List.of(song));
        when(deezer.search("b")).thenThrow(new ResourceAccessException("끊김"));
        assertThat(service.search("b")).containsExactly(song);
    }

    // 둘 다 실패하면 빈 목록이 아니라 502로 알려 주는지
    @Test
    void bothFailuresGive502() {
        when(itunes.search("a")).thenThrow(new ResourceAccessException("끊김"));
        when(deezer.search("a")).thenThrow(new ResourceAccessException("끊김"));

        assertThatThrownBy(() -> service.search("a"))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_GATEWAY));
    }

    // 미리듣기: 있으면 주소를 주고, 없는 곡은 404, Deezer가 답하지 않으면 502인지
    @Test
    void deezerPreview() {
        when(deezer.findPreview(1)).thenReturn("https://d.com/p.mp3");
        when(deezer.findPreview(2)).thenReturn("");
        when(deezer.findPreview(3)).thenReturn(null);
        when(deezer.findPreview(4)).thenThrow(new ResourceAccessException("끊김"));

        assertThat(service.getDeezerPreview(1).previewUrl()).isEqualTo("https://d.com/p.mp3");
        previewFails(2, HttpStatus.NOT_FOUND);
        previewFails(3, HttpStatus.NOT_FOUND);
        previewFails(4, HttpStatus.BAD_GATEWAY);
    }

    void previewFails(long id, HttpStatus expected) {
        assertThatThrownBy(() -> service.getDeezerPreview(id))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(expected));
    }
}
