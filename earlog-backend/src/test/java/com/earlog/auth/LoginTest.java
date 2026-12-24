package com.earlog.auth;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.earlog.user.User;
import com.earlog.user.UserRepository;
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
class LoginTest {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @BeforeEach
    void saveUser() {
        userRepository.save(new User("login-test@earlog.com", passwordEncoder.encode("password123"), "테스트"));
    }

    ResultActions send(String path, String body, MockHttpSession session) throws Exception {
        return mockMvc.perform(post(path).with(csrf()).session(session)
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    ResultActions login(String email, String password, MockHttpSession session) throws Exception {
        return send("/api/auth/login",
                "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password), session);
    }

    // 로그인한 세션이면 401이 아니에요 (주소가 없으면 404)
    void assertLoggedIn(MockHttpSession session) throws Exception {
        int code = mockMvc.perform(get("/api/none").session(session)).andReturn().getResponse().getStatus();
        assertNotEquals(401, code);
    }

    // 맞는 비밀번호면 로그인되고, 세션 번호가 새로 바뀌어요
    @Test
    void loginKeepsSession() throws Exception {
        MockHttpSession session = new MockHttpSession();
        String before = session.getId();
        login(" login-test@earlog.com ", "password123", session).andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("login-test@earlog.com"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
        assertNotEquals(before, session.getId());
        assertLoggedIn(session);
    }

    // 비밀번호가 틀려도, 없는 이메일이어도 문구가 같아요
    @Test
    void wrongLoginGivesSameMessage() throws Exception {
        MockHttpSession session = new MockHttpSession();
        login("login-test@earlog.com", "wrong-password", session).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.password").value("이메일 또는 비밀번호가 맞지 않아요"));
        login("nobody@earlog.com", "password123", session).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.password").value("이메일 또는 비밀번호가 맞지 않아요"));
        login("login-test@earlog.com", "가".repeat(30), session).andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/none").session(session)).andExpect(status().isUnauthorized());
    }

    @Test
    void emptyLogin() throws Exception {
        login("", "", new MockHttpSession()).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.email").value("이메일을 적어 주세요"))
                .andExpect(jsonPath("$.password").value("비밀번호를 적어 주세요"));
    }

    // 가입에 성공하면 바로 로그인된 상태예요
    @Test
    void signupLogsIn() throws Exception {
        MockHttpSession session = new MockHttpSession();
        send("/api/auth/signup",
                "{\"email\":\"new@earlog.com\",\"password\":\"password123\",\"nickname\":\"새회원\"}", session)
                .andExpect(status().isCreated());
        assertLoggedIn(session);
    }

    // 로그아웃하면 세션이 사라져요
    @Test
    void logoutEndsSession() throws Exception {
        MockHttpSession session = new MockHttpSession();
        login("login-test@earlog.com", "password123", session);
        mockMvc.perform(post("/api/auth/logout").with(csrf()).session(session)).andExpect(status().isNoContent());
        assertTrue(session.isInvalid());
    }
}
