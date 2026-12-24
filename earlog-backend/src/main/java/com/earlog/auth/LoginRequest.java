package com.earlog.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

public record LoginRequest(
        @NotBlank(message = "이메일을 적어 주세요")
        String email,

        @NotEmpty(message = "비밀번호를 적어 주세요")
        String password
) {
    public LoginRequest {
        if (email != null) {
            email = email.strip();
        }
    }
}
