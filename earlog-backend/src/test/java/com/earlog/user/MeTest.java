package com.earlog.user;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class MeTest {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @Autowired
    EntityManager entityManager;

    User me;
    User other;
    MockHttpSession session;

    // 회원 두 명을 저장하고 '나'로 실제 로그인해요
    @BeforeEach
    void login() throws Exception {
        me = userRepository.save(new User("me-test@earlog.com", passwordEncoder.encode("password123"), "나"));
        other = userRepository.save(new User("other-test@earlog.com", passwordEncoder.encode("password123"), "다른사람"));
        session = new MockHttpSession();
        mockMvc.perform(post("/api/auth/login").with(csrf()).session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"me-test@earlog.com\",\"password\":\"password123\"}"))
                .andExpect(status().isOk());
    }

    ResultActions changeNickname(String body) throws Exception {
        return mockMvc.perform(patch("/api/me").with(csrf()).session(session)
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    String savedNickname(User user) {
        entityManager.flush();
        entityManager.clear();
        return userRepository.findById(user.getId()).orElseThrow().getNickname();
    }

    // 내 정보가 나오고 비밀번호 해시는 없어요
    @Test
    void showsMyInfo() throws Exception {
        mockMvc.perform(get("/api/me").session(session)).andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(me.getId()))
                .andExpect(jsonPath("$.email").value("me-test@earlog.com"))
                .andExpect(jsonPath("$.nickname").value("나"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    // 로그인하지 않으면 보기도 바꾸기도 401이에요
    @Test
    void needsLogin() throws Exception {
        mockMvc.perform(get("/api/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(patch("/api/me").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"nickname\":\"새이름\"}"))
                .andExpect(status().isUnauthorized());
    }

    // 앞뒤 공백을 빼고 DB까지 바뀌어요
    @Test
    void changesNickname() throws Exception {
        changeNickname("{\"nickname\":\"  새이름 \"}").andExpect(status().isOk())
                .andExpect(jsonPath("$.nickname").value("새이름"));
        assertEquals("새이름", savedNickname(me));
    }

    // 다른 사람의 id를 끼워 보내도 내 닉네임만 바뀌어요
    @Test
    void cannotChangeOtherUser() throws Exception {
        changeNickname("{\"id\":%d,\"nickname\":\"새이름\"}".formatted(other.getId()));
        assertEquals("다른사람", savedNickname(other));
        assertEquals("새이름", savedNickname(me));
    }

    // 잘못된 닉네임은 400이고 바뀌지 않아요
    @Test
    void rejectsWrongNickname() throws Exception {
        changeNickname("{\"nickname\":\"   \"}").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.nickname").value("닉네임을 적어 주세요"));
        changeNickname("{\"nickname\":\"%s\"}".formatted("가".repeat(21))).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.nickname").value("닉네임은 20자까지 적을 수 있어요"));
        assertEquals("나", savedNickname(me));
    }
}
