package com.earlog.music;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class MusicTest {

    @Autowired
    MockMvc mockMvc;

    // 로그인하지 않으면 검색할 수 없는지
    @Test
    void needsLogin() throws Exception {
        mockMvc.perform(get("/api/music/search").param("q", "밤편지")).andExpect(status().isUnauthorized());
    }

    // 검색어가 빈칸뿐이면 빈 목록을 주는지
    @Test
    void blankTermGivesEmptyList() throws Exception {
        mockMvc.perform(get("/api/music/search").param("q", "  ")
                        .with(authentication(UsernamePasswordAuthenticationToken.authenticated(1L, null, List.of()))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }
}
