package com.earlog.music;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.web.client.HttpClientErrorException;

@SpringBootTest
@AutoConfigureMockMvc
class VideoTest {

    @Autowired
    MockMvc mockMvc;

    @MockitoBean
    YoutubeClient youtubeClient;

    MockHttpServletRequestBuilder search(String q) {
        return get("/api/videos/search").param("q", q)
                .with(authentication(UsernamePasswordAuthenticationToken.authenticated(1L, null, List.of())));
    }

    // 로그인하지 않았거나 검색어가 빈칸이면 유튜브에 묻지 않는지 (하루 검색 횟수를 아껴요)
    @Test
    void doesNotAskYoutube() throws Exception {
        mockMvc.perform(get("/api/videos/search").param("q", "밤편지")).andExpect(status().isUnauthorized());
        mockMvc.perform(search("  ")).andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
        verifyNoInteractions(youtubeClient);
    }

    // 찾은 영상을 그대로 답하는지
    @Test
    void givesVideos() throws Exception {
        when(youtubeClient.search("밤편지")).thenReturn(List.of(new VideoResult("abc", "제목", "채널", "그림")));
        mockMvc.perform(search(" 밤편지 ")).andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value("abc"));
    }

    // 하루 검색 횟수를 다 써서 유튜브가 거절하면 502인지
    @Test
    void youtubeFailureGives502() throws Exception {
        when(youtubeClient.search("밤편지")).thenThrow(new HttpClientErrorException(HttpStatus.FORBIDDEN));
        mockMvc.perform(search("밤편지")).andExpect(status().isBadGateway());
    }
}
