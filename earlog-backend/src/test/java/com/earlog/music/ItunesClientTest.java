package com.earlog.music;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.json.JsonMapper;

// 진짜 iTunes 대신 정해 둔 답을 주는 가짜 서버로 확인해요. 인터넷이 안 돼도 결과가 같아요
class ItunesClientTest {

    // iTunes는 JSON을 보내면서 자바스크립트라는 이름표를 붙여요
    static final MediaType ITUNES_TYPE = MediaType.parseMediaType("text/javascript;charset=utf-8");

    RestClient.Builder builder = RestClient.builder();
    MockRestServiceServer itunes = MockRestServiceServer.bindTo(builder).build();
    ItunesClient client = new ItunesClient(builder, new JsonMapper());

    // iTunes의 답을 화면이 쓰는 이름으로 바꾸고, 커버를 큰 그림 주소로 바꾸는지
    @Test
    void convertsSong() {
        itunes.expect(queryParam("limit", "8")).andRespond(withSuccess("""
                {"resultCount":1,"results":[{"kind":"song","trackId":1219218446,"trackName":"Through the Night",
                 "artistName":"IU","collectionName":"Palette","artworkUrl100":"https://a.com/100x100bb.jpg",
                 "previewUrl":"https://a.com/p.m4a"}]}
                """, ITUNES_TYPE));

        assertThat(client.search("밤편지")).isEqualTo(List.of(new MusicTrack("Through the Night", "IU", "Palette",
                "https://a.com/600x600bb.jpg", "https://a.com/p.m4a", "", "1219218446", "itunes")));
    }

    // 커버와 미리듣기가 없는 곡은 빈 글자가 되는지
    @Test
    void missingValuesBecomeEmpty() {
        itunes.expect(queryParam("limit", "8")).andRespond(withSuccess("""
                {"results":[{"trackId":1,"trackName":"곡","artistName":"가수"}]}
                """, ITUNES_TYPE));

        MusicTrack track = client.search("곡").getFirst();
        assertThat(track.coverUrl()).isEmpty();
        assertThat(track.previewUrl()).isEmpty();
    }

    // 검색어의 &와 +가 주소를 망가뜨리지 않고 그대로 가는지
    @Test
    void encodesTerm() {
        itunes.expect(request -> assertThat(request.getURI().getRawQuery()).startsWith("term=R%26B%20%2B%20soul&country=us"))
                .andRespond(withSuccess("{\"results\":[]}", ITUNES_TYPE));

        assertThat(client.search("R&B + soul")).isEmpty();
        itunes.verify();
    }
}
