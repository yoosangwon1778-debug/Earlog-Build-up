package com.earlog.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NicknameRequest(
        @NotBlank(message = "닉네임을 적어 주세요")
        @Size(max = 20, message = "닉네임은 20자까지 적을 수 있어요")
        String nickname
) {
    public NicknameRequest {
        if (nickname != null) {
            nickname = nickname.strip();
        }
    }
}
