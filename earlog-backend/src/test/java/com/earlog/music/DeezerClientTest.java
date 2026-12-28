package com.earlog.music;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

// 진짜 Deezer 대신 정해 둔 답을 주는 가짜 서버로 확인해요
class DeezerClientTest {

    RestClient.Builder builder = RestClient.builder();
    MockRestServiceServer deezer = MockRestServiceServer.bindTo(builder).build();
    DeezerClient client = new DeezerClient(builder);

    // Deezer의 답을 화면이 쓰는 이름으로 바꾸고, 15분 뒤 막히는 미리듣기 주소는 빼는지
    @Test
    void convertsSong() {
        deezer.expect(queryParam("limit", "8")).andRespond(withSuccess("""
                {"data":[{"id":77,"title":"밤편지","preview":"https://d.com/15min.mp3",
                 "artist":{"id":1,"name":"아이유"},"album":{"id":2,"title":"Palette","cover_xl":"https://d.com/xl.jpg"}}]}
                """, MediaType.APPLICATION_JSON));

        assertThat(client.search("밤편지")).isEqualTo(List.of(
                new MusicTrack("밤편지", "아이유", "Palette", "https://d.com/xl.jpg", "", "77", "77", "deezer")));
    }

    // 곡 목록 대신 오류를 담아 보내도 빈 목록으로 처리하는지
    @Test
    void errorAnswerGivesEmptyList() {
        deezer.expect(queryParam("limit", "8")).andRespond(withSuccess("""
                {"error":{"type":"Exception","message":"Quota limit exceeded","code":4}}
                """, MediaType.APPLICATION_JSON));

        assertThat(client.search("밤편지")).isEmpty();
    }

    // 곡 번호로 미리듣기 주소를 찾고, 없는 곡이면 null을 주는지
    @Test
    void findsPreview() {
        deezer.expect(requestTo("https://api.deezer.com/track/77")).andRespond(withSuccess(
                "{\"id\":77,\"preview\":\"https://d.com/15min.mp3\"}", MediaType.APPLICATION_JSON));
        deezer.expect(requestTo("https://api.deezer.com/track/0")).andRespond(withSuccess(
                "{\"error\":{\"type\":\"DataException\",\"message\":\"no data\",\"code\":800}}", MediaType.APPLICATION_JSON));

        assertThat(client.findPreview(77)).isEqualTo("https://d.com/15min.mp3");
        assertThat(client.findPreview(0)).isNull();
    }
}
