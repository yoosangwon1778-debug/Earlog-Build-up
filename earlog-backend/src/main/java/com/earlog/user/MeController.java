package com.earlog.user;


import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me")
public class MeController {
    private final UserService userService;

    public MeController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public UserResponse getMe(@AuthenticationPrincipal Long userId) {
        return userService.getMe(userId);
    }

    @PatchMapping
    public UserResponse changeNickname(@AuthenticationPrincipal Long userId,
                                       @Valid @RequestBody NicknameRequest body) {
        return userService.changeNickname(userId, body.nickname());
    }
}
