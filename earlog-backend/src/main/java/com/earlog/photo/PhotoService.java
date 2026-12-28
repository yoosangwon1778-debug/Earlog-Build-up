package com.earlog.photo;

import com.earlog.common.FieldErrorException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PhotoService {

    private final Path photoDir;

    public PhotoService(@Value("${earlog.photo-dir}") Path photoDir) {
        this.photoDir = photoDir;
    }

    public PhotoResponse save(Long userId, MultipartFile photo) throws IOException {
        byte[] bytes = photo.getBytes();
        if (!isJpeg(bytes)) {
            throw new FieldErrorException("photo", "JPEG 사진만 올릴 수 있어요");
        }
        UUID key = UUID.randomUUID();
        Path path = pathOf(userId, key);
        Files.createDirectories(path.getParent());
        Files.write(path, bytes);
        return new PhotoResponse("/api/photos/" + key);
    }

    public Path find(Long userId, UUID key) {
        Path path = pathOf(userId, key);
        if (!Files.exists(path)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return path;
    }

    public void checkMine(Long userId, String photoUrl) {
        if (!photoUrl.isEmpty() && !Files.exists(pathOf(userId, photoUrl))) {
            throw new FieldErrorException("photoUrl", "사진을 다시 올려 주세요");
        }
    }

    @TransactionalEventListener
    public void deleteFile(PhotoUnused event) throws IOException {
        Files.deleteIfExists(pathOf(event.userId(), event.photoUrl()));
    }

    private Path pathOf(Long userId, String photoUrl) {
        return pathOf(userId, UUID.fromString(photoUrl.replace("/api/photos/", "")));
    }

    private Path pathOf(Long userId, UUID key) {
        return photoDir.resolve(userId.toString()).resolve(key + ".jpg");
    }

    private boolean isJpeg(byte[] bytes) {
        return bytes.length > 3
                && (bytes[0] & 0xFF) == 0xFF
                && (bytes[1] & 0xFF) == 0xD8
                && (bytes[2] & 0xFF) == 0xFF;
    }
}