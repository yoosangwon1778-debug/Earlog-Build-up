package com.earlog.auth;

import static org.assertj.core.api.Assertions.assertThat;

import com.earlog.user.User;
import com.earlog.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class KakaoLoginServiceTest {

    @Autowired
    KakaoLoginService kakaoLoginService;

    @Autowired
    UserRepository userRepository;

    User login(String kakaoId, String nickname) {
        return userRepository.findById(kakaoLoginService.findOrCreateUser(kakaoId, nickname)).orElseThrow();
    }

    // 처음 온 사람은 이메일과 비밀번호 없이 회원이 만들어지는지
    @Test
    void createsUserOnFirstLogin() {
        User user = login("test-1", " 상원 ");

        assertThat(user.getNickname()).isEqualTo("상원");
        assertThat(user.getEmail()).isNull();
        assertThat(user.getPasswordHash()).isNull();
    }

    // 다시 오면 같은 회원이고, Earlog에서 바꾼 닉네임이 그대로인지
    @Test
    void returnsSameUserAndKeepsNickname() {
        User first = login("test-1", "카카오이름");
        first.changeNickname("바꾼이름");
        long count = userRepository.count();

        User again = login("test-1", "카카오이름");

        assertThat(again.getId()).isEqualTo(first.getId());
        assertThat(again.getNickname()).isEqualTo("바꾼이름");
        assertThat(userRepository.count()).isEqualTo(count);
    }

    // 카카오 회원번호가 다르면 닉네임이 같아도 다른 회원인지
    @Test
    void createsDifferentUserForDifferentKakaoId() {
        assertThat(login("test-1", "같은이름").getId()).isNotEqualTo(login("test-2", "같은이름").getId());
    }

    // 닉네임이 없거나 길어도 우리 규칙(1~20자)에 맞는지
    @Test
    void fitsNicknameToOurRule() {
        assertThat(login("test-1", null).getNickname()).isEqualTo("카카오 회원");
        assertThat(login("test-2", "   ").getNickname()).isEqualTo("카카오 회원");
        assertThat(login("test-3", "가".repeat(25)).getNickname()).isEqualTo("가".repeat(20));
    }
}
