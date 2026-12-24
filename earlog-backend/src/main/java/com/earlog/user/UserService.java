package com.earlog.user;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public UserResponse getMe(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse changeNickname(Long userId, String nickname) {
        User user = userRepository.findById(userId).orElseThrow();
        user.changeNickname(nickname);
        return UserResponse.from(user);
    }
}
