package com.earlog.record;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.earlog.user.User;
import com.earlog.user.UserRepository;
import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import java.util.List;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class RecordTest {

    static final String BODY = """
            {"date":"2026-12-24","song":"봄날","artist":"방탄소년단","region":"K","genre":"R&B","mood":"CALM",
             "story":"눈이 왔다","tags":["새벽","퇴근길"],"coverUrl":"https://example.com/c.jpg","musicUrl":"https://example.com/m",
             "previewUrl":"https://example.com/p","deezerId":"123","coverChecked":true}
            """;

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UserRepository userRepository;

    @Autowired
    EntityManager entityManager;

    Long me;
    Long other;

    @BeforeEach
    void saveUsers() {
        me = userRepository.save(new User("record-me@earlog.com", "x", "나")).getId();
        other = userRepository.save(new User("record-other@earlog.com", "x", "다른사람")).getId();
    }

    RequestPostProcessor loginAs(Long userId) {
        return authentication(UsernamePasswordAuthenticationToken.authenticated(userId, null, List.of()));
    }

    ResultActions create(Long userId, String body) throws Exception {
        return mockMvc.perform(post("/api/records").with(csrf()).with(loginAs(userId))
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    // DB에 실제로 저장된 것을 다시 읽게 해요
    ResultActions list(Long userId) throws Exception {
        entityManager.flush();
        entityManager.clear();
        return mockMvc.perform(get("/api/records").with(loginAs(userId))).andExpect(status().isOk());
    }

    // 저장한 값이 칸마다 제자리에 그대로 돌아오는지
    @Test
    void savesEveryField() throws Exception {
        create(me, BODY).andExpect(status().isCreated()).andExpect(jsonPath("$.id").isNumber());

        list(me)
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].date").value("2026-12-24"))
                .andExpect(jsonPath("$[0].song").value("봄날"))
                .andExpect(jsonPath("$[0].artist").value("방탄소년단"))
                .andExpect(jsonPath("$[0].region").value("K"))
                .andExpect(jsonPath("$[0].genre").value("R&B"))
                .andExpect(jsonPath("$[0].mood").value("CALM"))
                .andExpect(jsonPath("$[0].story").value("눈이 왔다"))
                .andExpect(jsonPath("$[0].tags", Matchers.contains("새벽", "퇴근길")))
                .andExpect(jsonPath("$[0].coverUrl").value("https://example.com/c.jpg"))
                .andExpect(jsonPath("$[0].musicUrl").value("https://example.com/m"))
                .andExpect(jsonPath("$[0].previewUrl").value("https://example.com/p"))
                .andExpect(jsonPath("$[0].deezerId").value("123"))
                .andExpect(jsonPath("$[0].coverChecked").value(true))
                .andExpect(jsonPath("$[0].createdAt", Matchers.matchesPattern("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}")));
    }

    // 하루에 여러 곡을 저장할 수 있고, 날짜 → 먼저 등록한 순서로 나오는지
    @Test
    void manySongsInOneDayInOrder() throws Exception {
        create(me, BODY.replace("봄날", "첫 번째")).andExpect(status().isCreated());
        create(me, BODY.replace("봄날", "두 번째")).andExpect(status().isCreated());
        create(me, BODY.replace("봄날", "전날 곡").replace("2026-12-24", "2026-12-23")).andExpect(status().isCreated());

        list(me).andExpect(jsonPath("$[*].song", Matchers.contains("전날 곡", "첫 번째", "두 번째")));
    }

    // 다른 사람 목록에는 내 기록이 없고, userId를 끼워 보내도 내 것으로 저장되는지
    @Test
    void onlyMyRecords() throws Exception {
        create(me, BODY.replaceFirst("\\{", "{\"userId\":" + other + ",")).andExpect(status().isCreated());

        list(other).andExpect(jsonPath("$.length()").value(0));
        list(me).andExpect(jsonPath("$.length()").value(1));
    }

    // 로그인하지 않으면 볼 수도 저장할 수도 없는지
    @Test
    void needsLogin() throws Exception {
        mockMvc.perform(get("/api/records")).andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/records").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isUnauthorized());
    }

    // 꼭 필요한 칸이 비면 칸마다 문구가 나오는지
    @Test
    void emptyFields() throws Exception {
        create(me, "{\"song\":\" \",\"coverChecked\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.date").value("날짜를 골라 주세요"))
                .andExpect(jsonPath("$.song").value("곡명을 적어 주세요"))
                .andExpect(jsonPath("$.artist").value("아티스트를 적어 주세요"))
                .andExpect(jsonPath("$.region").exists())
                .andExpect(jsonPath("$.genre").exists())
                .andExpect(jsonPath("$.mood").exists());
    }

    // 정해 둔 분류값은 모두 되고, 없는 값은 막는지
    @Test
    void taxonomy() throws Exception {
        for (String region : List.of("K", "J", "GLOBAL")) {
            create(me, BODY.replace("\"K\"", "\"" + region + "\"")).andExpect(status().isCreated());
        }
        for (String genre : List.of("발라드", "댄스", "힙합", "R&B", "인디", "록", "OST", "기타")) {
            create(me, BODY.replace("R&B", genre)).andExpect(status().isCreated());
        }
        for (String mood : List.of("CALM", "FLUTTER", "EXCITED", "FOCUS", "GLOOMY")) {
            create(me, BODY.replace("CALM", mood)).andExpect(status().isCreated());
        }
        create(me, BODY.replace("\"K\"", "\"k\"").replace("R&B", "재즈").replace("CALM", "HAPPY"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.region").exists())
                .andExpect(jsonPath("$.genre").exists())
                .andExpect(jsonPath("$.mood").exists());
    }

    // 태그는 3개까지, 같은 태그는 한 번만
    @Test
    void tagRules() throws Exception {
        String tags = "[\"새벽\",\"퇴근길\"]";
        create(me, BODY.replace(tags, "[\"a\",\"b\",\"c\"]")).andExpect(status().isCreated());
        create(me, BODY.replace(tags, "[]")).andExpect(status().isCreated());
        create(me, BODY.replace(tags, "[\"a\",\"b\",\"c\",\"d\"]"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.tags").value("태그는 3개까지 달 수 있어요"));
        create(me, BODY.replace(tags, "[\"a\",\"a\"]"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.tags").value("같은 태그가 두 번 들어 있어요"));
    }

    // 이야기 2000자는 DB에도 들어가고 2001자는 막는지
    @Test
    void storyLength() throws Exception {
        create(me, BODY.replace("눈이 왔다", "가".repeat(2000))).andExpect(status().isCreated());
        create(me, BODY.replace("눈이 왔다", "가".repeat(2001)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.story").exists());
    }

    // 기록 하나를 저장하고 번호를 돌려줘요
    Long createdId() throws Exception {
        String json = create(me, BODY).andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(json, "$.id")).longValue();
    }

    ResultActions update(Long userId, Long id, String body) throws Exception {
        return mockMvc.perform(put("/api/records/" + id).with(csrf()).with(loginAs(userId))
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    ResultActions remove(Long userId, Long id) throws Exception {
        return mockMvc.perform(delete("/api/records/" + id).with(csrf()).with(loginAs(userId)));
    }

    // 내 기록을 수정하면 DB까지 바뀌고, 기록이 늘어나지 않는지
    @Test
    void updatesMyRecord() throws Exception {
        Long id = createdId();
        update(me, id, BODY.replace("봄날", "밤편지").replace("[\"새벽\",\"퇴근길\"]", "[\"산책\"]"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id));

        list(me)
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].song").value("밤편지"))
                .andExpect(jsonPath("$[0].tags", Matchers.contains("산책")));
    }

    // 잘못된 값으로 수정하면 막고, 원래 내용이 남는지
    @Test
    void rejectsWrongUpdate() throws Exception {
        Long id = createdId();
        update(me, id, BODY.replace("봄날", " "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.song").value("곡명을 적어 주세요"));

        list(me).andExpect(jsonPath("$[0].song").value("봄날"));
    }

    // 내 기록을 지우면 목록에서 사라지고, 또 지우면 404인지
    @Test
    void deletesMyRecord() throws Exception {
        Long id = createdId();
        remove(me, id).andExpect(status().isNoContent());

        list(me).andExpect(jsonPath("$.length()").value(0));
        remove(me, id).andExpect(status().isNotFound());
    }

    // 다른 사람은 내 기록을 고치거나 지울 수 없고(404), 내 기록은 그대로인지
    @Test
    void cannotTouchOtherRecords() throws Exception {
        Long id = createdId();
        update(other, id, BODY.replace("봄날", "바뀜")).andExpect(status().isNotFound());
        remove(other, id).andExpect(status().isNotFound());

        list(me).andExpect(jsonPath("$[0].song").value("봄날"));
    }
}
