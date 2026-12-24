package com.earlog.auth;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class SignupValidationTest {

    @Autowired
    MockMvc mockMvc;

    ResultActions signup(String email, String password, String nickname) throws Exception {
        String body = "{\"email\":\"%s\",\"password\":\"%s\",\"nickname\":\"%s\"}".formatted(email, password, nickname);
        return mockMvc.perform(post("/api/auth/signup").with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    // 세 칸이 모두 비면 세 문구를 한꺼번에 줘요
    @Test
    void emptyFields() throws Exception {
        signup("", "", "   ").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.email").value("이메일을 적어 주세요"))
                .andExpect(jsonPath("$.password").value("비밀번호는 8자 이상으로 적어 주세요"))
                .andExpect(jsonPath("$.nickname").value("닉네임을 적어 주세요"));
    }

    // JSON에 칸이 아예 없어도 500이 아니라 400이에요
    @Test
    void missingFields() throws Exception {
        mockMvc.perform(post("/api/auth/signup").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.email").exists())
                .andExpect(jsonPath("$.password").exists())
                .andExpect(jsonPath("$.nickname").exists());
    }

    @Test
    void wrongEmailFormat() throws Exception {
        signup("abc", "password123", "테스트").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.email").value("이메일 모양이 아니에요 (예: you@example.com)"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    // 한글은 한 글자가 3바이트라 24자(72바이트)는 되고 25자(75바이트)는 안 돼요
    @Test
    void passwordByteLimit() throws Exception {
        signup("bytes-ok@earlog.com", "가".repeat(24), "테스트").andExpect(status().isCreated());
        signup("bytes-no@earlog.com", "가".repeat(25), "테스트").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.password").value("비밀번호가 너무 길어요"));
    }

    // 닉네임은 앞뒤 공백을 빼고 20자까지예요
    @Test
    void nicknameLength() throws Exception {
        signup("nick-ok@earlog.com", "password123", "  " + "가".repeat(20) + "  ").andExpect(status().isCreated())
                .andExpect(jsonPath("$.nickname").value("가".repeat(20)));
        signup("nick-no@earlog.com", "password123", "가".repeat(21)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.nickname").value("닉네임은 20자까지 적을 수 있어요"));
    }

    // 대문자만 다른 이메일도 같은 이메일이에요
    @Test
    void duplicateEmail() throws Exception {
        signup("dup@earlog.com", "password123", "테스트").andExpect(status().isCreated());
        signup("DUP@earlog.com", "password123", "테스트").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.email").value("이미 가입된 이메일이에요"));
    }

    // 프론트와 똑같이 점이 없는 주소는 거절하고, 앞뒤 공백은 빼고 저장해요
    @Test
    void emailMatchesFrontRules() throws Exception {
        signup("a@b", "password123", "테스트").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.email").value("이메일 모양이 아니에요 (예: you@example.com)"));
        signup("  space@earlog.com ", "password123", "테스트").andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("space@earlog.com"));
    }
}
