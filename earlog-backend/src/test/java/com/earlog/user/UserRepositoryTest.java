package com.earlog.user;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    void savesAndFindsByEmail() {
        userRepository.save(new User("test@example.com", "test-hash", "테스트"));

        User found = userRepository.findByEmail("test@example.com").orElseThrow();

        assertNotNull(found.getId());
        assertEquals("테스트", found.getNickname());
    }

    @Test
    void rejectsDuplicateEmail() {
        userRepository.save(new User("test@example.com", "test-hash", "첫번째"));

        assertThrows(DataIntegrityViolationException.class,
                () -> userRepository.saveAndFlush(new User("test@example.com", "test-hash", "두번째")));
    }
}
