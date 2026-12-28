package com.earlog.record;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.earlog.photo.PhotoService;
import com.earlog.user.User;
import com.earlog.user.UserRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.support.TransactionTemplate;

// 사진은 DB 저장이 끝난 뒤에 지워져요. 그래서 여기서는 진짜로 저장하고, 끝나면 만든 것만 지워요
@SpringBootTest(properties = "earlog.photo-dir=build/test-photos")
@AutoConfigureMockMvc
class RecordPhotoCleanupTest {

    @Autowired
    RecordService recordService;

    @Autowired
    PhotoService photoService;

    @Autowired
    UserRepository userRepository;

    @Autowired
    TransactionTemplate transaction;

    Long me;

    @BeforeEach
    void saveUser() {
        me = userRepository.save(new User("photo-cleanup@earlog.com", "x", "나")).getId();
    }

    @AfterEach
    void removeUser() {
        recordService.getAll(me).forEach(r -> recordService.delete(me, r.id()));
        userRepository.deleteById(me);
    }

    String upload() throws Exception {
        byte[] jpeg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 1};
        return photoService.save(me, new MockMultipartFile("photo", jpeg)).photoUrl();
    }

    RecordRequest request(String photoUrl) {
        return new RecordRequest(LocalDate.of(2026, 12, 24), "봄날", "방탄소년단", "K", "R&B", "CALM", "", photoUrl,
                List.of(), "", "", "", "", true);
    }

    boolean fileExists(String photoUrl) {
        return Files.exists(Path.of("build/test-photos", me.toString(), photoUrl.replace("/api/photos/", "") + ".jpg"));
    }

    // 다른 사진으로 바꾸거나 빼면 옛 파일이 지워지고, 글만 고치면 그대로 있는지
    @Test
    void changingPhotoDeletesOldFile() throws Exception {
        String first = upload();
        String second = upload();
        Long id = recordService.create(me, request(first)).id();

        recordService.update(me, id, request(first));
        assertTrue(fileExists(first));

        recordService.update(me, id, request(second));
        assertFalse(fileExists(first));
        assertTrue(fileExists(second));

        recordService.update(me, id, request(""));
        assertFalse(fileExists(second));
    }

    // 같은 사진을 쓰는 기록이 남아 있으면 두고, 마지막 기록까지 지우면 파일도 지워지는지
    @Test
    void sharedPhotoStaysUntilLastRecordIsDeleted() throws Exception {
        String photo = upload();
        Long first = recordService.create(me, request(photo)).id();
        Long second = recordService.create(me, request(photo)).id();

        recordService.delete(me, first);
        assertTrue(fileExists(photo));

        recordService.delete(me, second);
        assertFalse(fileExists(photo));
    }

    // DB 저장이 취소되면 사진 파일도 그대로 남는지
    @Test
    void rollbackKeepsFile() throws Exception {
        String photo = upload();
        Long id = recordService.create(me, request(photo)).id();

        transaction.executeWithoutResult(status -> {
            recordService.delete(me, id);
            status.setRollbackOnly();
        });

        assertTrue(fileExists(photo));
    }
}
