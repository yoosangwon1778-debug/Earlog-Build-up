package com.earlog.record;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.earlog.photo.PhotoService;
import com.earlog.user.User;
import com.earlog.user.UserRepository;
import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

// 테스트 사진은 내 사진 폴더가 아니라 build 폴더에 저장해요
@SpringBootTest(properties = "earlog.photo-dir=build/test-photos")
@AutoConfigureMockMvc
@Transactional
class RecordPhotoTest {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PhotoService photoService;

    @Autowired
    EntityManager entityManager;

    Long me;
    Long other;

    @BeforeEach
    void saveUsers() {
        me = userRepository.save(new User("photo-me@earlog.com", "x", "나")).getId();
        other = userRepository.save(new User("photo-other@earlog.com", "x", "다른사람")).getId();
    }

    RequestPostProcessor loginAs(Long userId) {
        return authentication(UsernamePasswordAuthenticationToken.authenticated(userId, null, List.of()));
    }

    String upload(Long userId) throws Exception {
        byte[] jpeg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 1};
        return photoService.save(userId, new MockMultipartFile("photo", jpeg)).photoUrl();
    }

    ResultActions send(MockHttpServletRequestBuilder request, String photoJson) throws Exception {
        String body = """
                {"date":"2026-12-24","song":"봄날","artist":"방탄소년단","region":"K","genre":"R&B","mood":"CALM",
                 "tags":[],"coverChecked":true%s}
                """.formatted(photoJson);
        return mockMvc.perform(request.with(csrf()).with(loginAs(me))
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    String photo(String url) {
        return ",\"photoUrl\":\"" + url + "\"";
    }

    // DB에 실제로 저장된 사진 주소를 다시 읽어서 확인해요
    void savedPhotoIs(String url) throws Exception {
        entityManager.flush();
        entityManager.clear();
        mockMvc.perform(get("/api/records").with(loginAs(me)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].photoUrl").value(url));
    }

    // 사진과 함께 저장하고, 다른 사진으로 바꾸고, 빼는 것까지 되는지
    @Test
    void savesChangesAndRemovesPhoto() throws Exception {
        String first = upload(me);
        String second = upload(me);
        String json = send(post("/api/records"), photo(first)).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        savedPhotoIs(first);

        String url = "/api/records/" + JsonPath.read(json, "$.id");
        send(put(url), photo(second)).andExpect(status().isOk());
        savedPhotoIs(second);
        send(put(url), photo("")).andExpect(status().isOk());
        savedPhotoIs("");
    }

    // 사진 없이 보내도 저장되고 빈 글자로 돌아오는지
    @Test
    void photoIsOptional() throws Exception {
        send(post("/api/records"), "").andExpect(status().isCreated());
        savedPhotoIs("");
    }

    // 남의 사진, 없는 사진, 다른 사이트 주소, 사진 내용을 통째로 넣은 글자를 막는지
    @Test
    void rejectsPhotoThatIsNotMine() throws Exception {
        String mine = upload(me);
        String json = send(post("/api/records"), photo(mine)).andReturn().getResponse().getContentAsString();
        String url = "/api/records/" + JsonPath.read(json, "$.id");

        for (String bad : List.of(upload(other), "/api/photos/" + UUID.randomUUID(),
                "https://example.com/a.jpg", "data:image/jpeg;base64,abcd")) {
            for (MockHttpServletRequestBuilder request : List.of(post("/api/records"), put(url))) {
                send(request, photo(bad)).andExpect(status().isBadRequest())
                        .andExpect(jsonPath("$.photoUrl").value("사진을 다시 올려 주세요"));
            }
        }
        savedPhotoIs(mine);
    }
}
