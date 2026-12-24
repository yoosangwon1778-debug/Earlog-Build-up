package com.earlog.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SignupRequest (
        @NotBlank(message = "이메일을 적어 주세요")
        @Email(regexp = "^$|.+@.+\\..+", message = "이메일 모양이 아니에요 (예: you@example.com)")
        @Size(max = 255, message = "이메일 모양이 아니에요 (예: you@example.com)")
        String email,

        @NotNull(message = "비밀번호는 8자 이상으로 적어 주세요")
        @Size(min = 8, message = "비밀번호는 8자 이상으로 적어 주세요")
        String password,

        @NotBlank(message = "닉네임을 적어 주세요")
        @Size(max = 20, message = "닉네임은 20자까지 적을 수 있어요")
        String nickname
) {
    public SignupRequest {
        if(email != null) {
            email = email.strip();
        }
        if (nickname != null) {
            nickname = nickname.strip();
        }
    }
}
