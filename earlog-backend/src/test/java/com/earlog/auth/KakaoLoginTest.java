package com.earlog.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.earlog.user.UserRepository;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriComponentsBuilder;

// 진짜 카카오 대신 이 테스트 안의 가짜 카카오 서버에 물어봐요
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class KakaoLoginTest {

    static final HttpServer kakao = startFakeKakao();
    static volatile boolean codeIsValid;

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UserRepository userRepository;

    MockHttpSession session;
    String state;

    static HttpServer startFakeKakao() {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
            server.createContext("/token", exchange -> {
                if (codeIsValid) {
                    respond(exchange, 200, "{\"access_token\":\"test-token\",\"token_type\":\"bearer\",\"expires_in\":3600}");
                } else {
                    respond(exchange, 400, "{\"error\":\"invalid_grant\"}");
                }
            });
            server.createContext("/me", exchange -> respond(exchange, 200,
                    "{\"id\":987654321012,\"kakao_account\":{\"profile\":{\"nickname\":\"카카오상원\"}}}"));
            server.start();
            return server;
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    static void respond(HttpExchange exchange, int status, String json) throws IOException {
        byte[] body = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().add("Content-Type", "application/json");
        exchange.sendResponseHeaders(status, body.length);
        exchange.getResponseBody().write(body);
        exchange.close();
    }

    @DynamicPropertySource
    static void useFakeKakao(DynamicPropertyRegistry registry) {
        String address = "http://127.0.0.1:" + kakao.getAddress().getPort();
        registry.add("spring.security.oauth2.client.provider.kakao.token-uri", () -> address + "/token");
        registry.add("spring.security.oauth2.client.provider.kakao.user-info-uri", () -> address + "/me");
    }

    @AfterAll
    static void stopFakeKakao() {
        kakao.stop(0);
    }

    // 로그인 시작 주소로 가서, 카카오로 보낼 때 붙은 확인용 글자(state)를 받아 둬요
    @BeforeEach
    void startLogin() throws Exception {
        codeIsValid = true;
        session = new MockHttpSession();
        String location = mockMvc.perform(get("/api/auth/start/kakao").session(session))
                .andExpect(status().isFound())
                .andReturn().getResponse().getRedirectedUrl();
        assertThat(location).startsWith("https://kauth.kakao.com/oauth/authorize").contains("scope=profile_nickname");
        state = UriComponentsBuilder.fromUriString(location).build().getQueryParams().getFirst("state")
                .replace("%3D", "=");
    }

    void expectLoginFailed() throws Exception {
        mockMvc.perform(get("/api/me").session(session)).andExpect(status().isUnauthorized());
    }

    // 성공하면 달력으로 가고, 이메일 없는 회원으로 로그인되고, 세션 번호가 바뀌는지
    @Test
    void logsInAndGoesToCalendar() throws Exception {
        String oldSessionId = session.getId();

        mockMvc.perform(get("/api/auth/callback/kakao").session(session).param("code", "ok").param("state", state))
                .andExpect(redirectedUrl("/calendar"));

        assertThat(session.getId()).isNotEqualTo(oldSessionId);
        mockMvc.perform(get("/api/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nickname").value("카카오상원"))
                .andExpect(jsonPath("$.email").isEmpty());
    }

    // 카카오 화면에서 취소하면 로그인 화면으로 돌아가는지
    @Test
    void goesBackToLoginWhenCanceled() throws Exception {
        mockMvc.perform(get("/api/auth/callback/kakao").session(session)
                        .param("error", "access_denied").param("state", state))
                .andExpect(redirectedUrl("/login?error=kakao"));
        expectLoginFailed();
    }

    // 우리가 보낸 적 없는 state로 돌아오면 막는지
    @Test
    void rejectsForgedState() throws Exception {
        long count = userRepository.count();

        mockMvc.perform(get("/api/auth/callback/kakao").session(session).param("code", "ok").param("state", "forged"))
                .andExpect(redirectedUrl("/login?error=kakao"));

        expectLoginFailed();
        assertThat(userRepository.count()).isEqualTo(count);
    }

    // 카카오가 코드를 받아 주지 않으면 로그인되지 않는지
    @Test
    void rejectsInvalidCode() throws Exception {
        codeIsValid = false;

        mockMvc.perform(get("/api/auth/callback/kakao").session(session).param("code", "bad").param("state", state))
                .andExpect(redirectedUrl("/login?error=kakao"));
        expectLoginFailed();
    }
}
