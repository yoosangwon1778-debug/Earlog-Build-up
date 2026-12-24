package com.earlog.auth;
import com.earlog.common.FieldErrorException;
import com.earlog.user.User;
import com.earlog.user.UserRepository;
import com.earlog.user.UserResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse signup(SignupRequest request) {
        if (request.password().getBytes(StandardCharsets.UTF_8).length>72) {
            throw new FieldErrorException("password", "비밀번호가 너무 길어요");
        }
        if (userRepository.existsByEmail(request.email())) {
            throw new FieldErrorException("email", "이미 가입된 이메일이에요");
        }
        String passwordHash = passwordEncoder.encode(request.password());
        User user = new User(request.email(), passwordHash, request.nickname());
        return UserResponse.from(userRepository.save(user));
    }
}
