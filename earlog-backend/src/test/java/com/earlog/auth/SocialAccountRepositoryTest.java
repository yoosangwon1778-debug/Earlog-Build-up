package com.earlog.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.earlog.user.User;
import com.earlog.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class SocialAccountRepositoryTest {

    @Autowired
    UserRepository userRepository;

    @Autowired
    SocialAccountRepository socialAccountRepository;

    Long saveKakaoUser(String nickname) {
        return userRepository.saveAndFlush(new User(null, null, nickname)).getId();
    }

    // 이메일과 비밀번호가 없는 회원이 여러 명 저장되고, 카카오 회원번호로 찾아지는지
    @Test
    void savesUsersWithoutEmailAndFindsByKakaoId() {
        Long first = saveKakaoUser("첫째");
        Long second = saveKakaoUser("둘째");
        socialAccountRepository.saveAndFlush(new SocialAccount(first, "kakao", "test-1"));
        socialAccountRepository.saveAndFlush(new SocialAccount(second, "kakao", "test-2"));

        assertThat(socialAccountRepository.findByProviderAndProviderUserId("kakao", "test-2"))
                .get().extracting(SocialAccount::getUserId).isEqualTo(second);
        assertThat(socialAccountRepository.findByProviderAndProviderUserId("kakao", "test-3")).isEmpty();
    }

    // 같은 카카오 회원번호로 회원을 두 번 만들 수 없는지
    @Test
    void rejectsSameKakaoIdTwice() {
        Long first = saveKakaoUser("첫째");
        Long second = saveKakaoUser("둘째");
        socialAccountRepository.saveAndFlush(new SocialAccount(first, "kakao", "test-1"));

        assertThatThrownBy(() -> socialAccountRepository.saveAndFlush(new SocialAccount(second, "kakao", "test-1")))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    // 없는 회원 번호에는 카카오 계정을 이을 수 없는지
    @Test
    void rejectsUnknownUser() {
        assertThatThrownBy(() -> socialAccountRepository.saveAndFlush(new SocialAccount(-1L, "kakao", "test-1")))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
