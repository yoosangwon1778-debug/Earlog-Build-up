package com.earlog.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

@Component
public class KakaoLoginSuccessHandler implements AuthenticationSuccessHandler {

    private final KakaoLoginService kakaoLoginService;
    private final LoginSession loginSession;

    public KakaoLoginSuccessHandler(KakaoLoginService kakaoLoginService, LoginSession loginSession) {
        this.kakaoLoginService = kakaoLoginService;
        this.loginSession = loginSession;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User kakaoUser = (OAuth2User) authentication.getPrincipal();
        Long userId = kakaoLoginService.findOrCreateUser(kakaoUser.getName(), findNickname(kakaoUser));
        loginSession.start(userId, request, response);
        response.sendRedirect("/calendar");
    }

    private String findNickname(OAuth2User kakaoUser) {
        if (kakaoUser.getAttribute("kakao_account") instanceof Map<?, ?> account
                && account.get("profile") instanceof Map<?, ?> profile
                && profile.get("nickname") instanceof String nickname) {
            return nickname;
        }
        return null;
    }
}
