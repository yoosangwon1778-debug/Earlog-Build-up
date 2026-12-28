package com.earlog.music;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

// 진짜 유튜브 대신 정해 둔 답을 주는 가짜 서버로 확인해요 (하루 검색 횟수를 쓰지 않아요)
class YoutubeClientTest {

    RestClient.Builder builder = RestClient.builder();
    MockRestServiceServer youtube = MockRestServiceServer.bindTo(builder).build();
    YoutubeClient client = new YoutubeClient(builder, "test-key");

    // 유튜브의 답을 화면이 쓰는 이름으로 바꾸고, 제목의 &#39; 같은 기호를 글자로 되돌리는지
    // 키는 주소가 아니라 헤더로 보내는지
    @Test
    void convertsVideo() {
        youtube.expect(queryParam("maxResults", "5"))
                .andExpect(queryParam("videoEmbeddable", "true"))
                .andExpect(header("X-Goog-Api-Key", "test-key"))
                .andExpect(request -> assertThat(request.getURI().toString()).doesNotContain("test-key"))
                .andRespond(withSuccess("""
                        {"items":[{"kind":"youtube#searchResult","id":{"kind":"youtube#video","videoId":"abc12345678"},
                         "snippet":{"title":"IU &#39;밤편지&#39; &amp; Live","channelTitle":"R&amp;B TV"}}]}
                        """, MediaType.APPLICATION_JSON));

        assertThat(client.search("아이유 밤편지")).isEqualTo(List.of(new VideoResult(
                "abc12345678", "IU '밤편지' & Live", "R&B TV", "https://i.ytimg.com/vi/abc12345678/mqdefault.jpg")));
        youtube.verify();
    }
}
