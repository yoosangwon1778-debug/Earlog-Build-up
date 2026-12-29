package com.earlog.auth;

import com.earlog.user.User;
import com.earlog.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class KakaoLoginService {

    private static final String PROVIDER = "kakao";
    private static final int MAX_NICKNAME = 20;

    private final SocialAccountRepository socialAccountRepository;
    private final UserRepository userRepository;

    public KakaoLoginService(SocialAccountRepository socialAccountRepository, UserRepository userRepository) {
        this.socialAccountRepository = socialAccountRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Long findOrCreateUser(String kakaoId, String nickname) {
        return socialAccountRepository.findByProviderAndProviderUserId(PROVIDER, kakaoId)
                .map(account -> account.getUserId())
                .orElseGet(() -> createUser(kakaoId, nickname));
    }

    private Long createUser(String kakaoId, String nickname) {
        User user = userRepository.save(new User(null, null, cleanNickname(nickname)));
        socialAccountRepository.save(new SocialAccount(user.getId(), PROVIDER, kakaoId));
        return user.getId();
    }

    private String cleanNickname(String nickname) {
        if (nickname == null || nickname.isBlank()) {
            return "카카오 회원";
        }
        String trimmed = nickname.strip();
        return trimmed.length() > MAX_NICKNAME ? trimmed.substring(0, MAX_NICKNAME) : trimmed;
    }
}