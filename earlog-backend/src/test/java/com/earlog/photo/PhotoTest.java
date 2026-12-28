package com.earlog.photo;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

// 테스트 사진은 내 사진 폴더가 아니라 build 폴더에 저장해요
@SpringBootTest(properties = "earlog.photo-dir=build/test-photos")
@AutoConfigureMockMvc
class PhotoTest {

    static final byte[] JPEG = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 1, 2, 3};
    static final Long ME = 1L;
    static final Long OTHER = 2L;

    @Autowired
    MockMvc mockMvc;

    RequestPostProcessor loginAs(Long userId) {
        return authentication(UsernamePasswordAuthenticationToken.authenticated(userId, null, List.of()));
    }

    ResultActions upload(byte[] bytes) throws Exception {
        return mockMvc.perform(multipart("/api/photos")
                .file(new MockMultipartFile("photo", "scene.jpg", "image/jpeg", bytes))
                .with(csrf()).with(loginAs(ME)));
    }

    String uploadedUrl() throws Exception {
        String json = upload(JPEG).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(json, "$.photoUrl");
    }

    // 올린 사진이 그대로 다시 보이는지
    @Test
    void uploadsAndShowsMyPhoto() throws Exception {
        mockMvc.perform(get(uploadedUrl()).with(loginAs(ME)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_JPEG))
                .andExpect(content().bytes(JPEG));
    }

    // 다른 사람은 주소를 알아도 볼 수 없는지(404), 로그인하지 않으면 401인지
    @Test
    void onlyOwnerCanSee() throws Exception {
        String url = uploadedUrl();
        mockMvc.perform(get(url).with(loginAs(OTHER))).andExpect(status().isNotFound());
        mockMvc.perform(get(url)).andExpect(status().isUnauthorized());
    }

    // 이름만 .jpg인 파일과 빈 파일을 막는지
    @Test
    void rejectsFakeJpeg() throws Exception {
        for (byte[] fake : new byte[][]{"<html>".getBytes(), {}}) {
            upload(fake).andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.photo").value("JPEG 사진만 올릴 수 있어요"));
        }
    }

    // 없는 사진은 404, 이름표 모양이 아니면 400인지
    @Test
    void wrongKey() throws Exception {
        mockMvc.perform(get("/api/photos/" + UUID.randomUUID()).with(loginAs(ME))).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/photos/abc").with(loginAs(ME))).andExpect(status().isBadRequest());
    }
}
