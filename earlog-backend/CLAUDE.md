# Earlog 백엔드 — 작업 규칙

노래를 장면 사진·분위기·이야기와 함께 기록하는 음악 다이어리 Earlog의 스프링부트 서버.
프론트(React)는 같은 레포의 상위 폴더에 있고 VS Code에서 작업해요. 이 폴더(`earlog-backend/`)는 인텔리제이에서 작업해요.

상위 폴더의 `CLAUDE.md`는 프론트용이에요. 둘이 다르면 **백엔드 작업에서는 이 파일을 따라요.**

## 작업 방식

- 나는 백엔드를 배우는 중이에요. **코드는 내가 직접 쳐요.** 새 코드는 내가 "작성해 줘"라고 할 때만 직접 써요.
- `CLAUDE.md`와 자잘한 수정(오타, 빠진 한 줄, 이름 안 맞음)은 나에게 시키지 말고 바로 고친 뒤, 어디를 왜 고쳤는지 알려 줘요.
- **테스트 코드는 Claude가 만들고 실행해요.** 무엇을 확인하는 테스트인지와 결과를 짧게 알려 줘요.
- 한 번에 한 단계만 알려 줘요. 단계마다 ① 어느 파일에 ② 무엇을 ③ 왜 쓰는지 ④ 어떻게 확인하는지 알려 줘요.
- 처음 나오는 어노테이션이나 개념은 한두 문장으로 설명해요.
- 단계가 끝나면 실행해서 확인한 뒤, 내 확인을 받고 다음으로 넘어가요.
- 오류가 나면 원인을 먼저 설명하고 고칠 곳을 알려 줘요.
- 문서와 코드가 다르거나 정해지지 않은 것은 임의로 정하지 말고 물어봐요.
- 설명은 한국어로 해요.

## 기술

- Java 21, Spring Boot 4.2.1, Gradle, 패키지 `com.earlog`
- MySQL 8.4, Spring Data JPA, Flyway
- 로그인: Spring Security **세션 쿠키** (JWT 쓰지 않음)
- 인터넷 예제는 Spring Boot 3 기준이 많아요. 의존성 이름과 설정은 Boot 4.2 공식 문서로 확인해요.
- 의존성은 그 단계에 필요할 때만 추가해요.

## 지켜야 할 결정

- **기록은 하루에 몇 개든 등록할 수 있어요.** 기획서에 남은 "하루 한 곡·하루 1개"보다 이 결정이 우선이에요. 프론트에는 이미 반영됐어요.
- 기록은 날짜가 아니라 **ID**로 조회·수정·삭제해요. `(user_id, record_date)`에 중복 금지를 걸지 않고 조회용 인덱스만 둬요. 같은 날짜 안에서는 `createdAt`이 빠른 기록이 먼저예요.
- 회원가입 규칙: 이메일 형식 확인, 비밀번호는 8자 이상이고 72바이트 이하(BCrypt 한계), 닉네임은 앞뒤 공백을 빼고 1~20자예요. 가입에 성공하면 **바로 로그인된 상태**가 돼요.
- 기록과 사진은 **본인 것만** 볼 수 있어요. 회원 ID는 요청에서 받지 않고 로그인 정보에서 꺼내요. 다른 사람 것은 404로 답해요.
- 통계·보관함은 프론트가 기록 목록에서 계산해요. API를 따로 만들지 않아요.
- 분류값은 상위 폴더의 `src/constants/taxonomy.js`와 똑같이 맞추고 서버에서도 검사해요.
  - 지역: `K` `J` `GLOBAL`
  - 장르: `발라드` `댄스` `힙합` `R&B` `인디` `록` `OST` `기타` (JSON에서 한글 그대로)
  - 분위기: `CALM` `FLUTTER` `EXCITED` `FOCUS` `GLOOMY`
- 상황 태그는 최대 3개, 같은 기록 안에서 중복 금지
- 기록 JSON의 이름은 프론트와 맞춰요: `id` `date` `song` `artist` `region` `genre` `mood` `story` `tags` `photoUrl` `coverUrl` `musicUrl` `previewUrl` `deezerId` `coverChecked` `createdAt` `updatedAt`
- `deezerId`는 Deezer 곡 번호예요. Deezer 미리듣기 주소는 15분 뒤 막혀서 저장하지 않고, `previewUrl`은 iTunes 곡에만 있어요.
- `coverChecked`(true/false)는 꼭 보내야 하는 값이에요. 프론트는 항상 `true`로 보내요. 옛 기록의 커버를 자동으로 찾던 기능에 쓰던 값인데, 그 기능은 12/28에 없앴어요.
- 시각은 한국 시간 `2026-12-23T11:08:00` 형식으로 응답해요. 프론트가 글자를 잘라 쓰기 때문에 UTC(`Z`)로 주면 9시간 어긋나 보여요.
- 사진 (12/28 결정): JPEG만, 최대 5MB. 프론트가 긴 변 1200px 이하 JPEG(품질 0.8)로 줄여서 보내요. 파일은 레포 밖 폴더(`earlog.photo-dir`, 기본 `사용자폴더/earlog-photos`)의 `회원번호/UUID.jpg`에 저장하고, DB에는 `photoUrl`(`/api/photos/UUID`)만 저장해요. 사진이 없으면 `photoUrl`은 빈 글자예요.
- 기록에서 사진을 바꾸거나 빼면 옛 파일을, 기록을 삭제하면 그 사진 파일을 지워요. DB 저장이 성공한 뒤에 지우고, 다른 기록이 같은 사진을 쓰고 있으면 지우지 않아요.
- 브라우저(localStorage)에 있던 기록은 서버로 옮기지 않아요. 새 회원은 샘플 기록 없이 빈 달력으로 시작해요. (12/28 결정)
- 카카오 로그인 (12/29 결정): 회원번호와 닉네임만 받고 **이메일은 받지 않아요**. 카카오 회원은 `users`의 이메일과 비밀번호가 비어 있어요(NULL). 이메일로 가입한 회원과 자동으로 합치지 않고 서로 다른 회원으로 둬요. 카카오 개발자 사이트의 앱은 지도 앱과 따로 만들어요.

## 테이블

| 테이블 | 내용 | 시점 |
|---|---|---|
| `users` | 이메일(중복 금지), 비밀번호 해시, 닉네임 | 1차 |
| `records` | 노래 기록 | 1차 |
| `record_tags` | 기록의 상황 태그 | 1차 |
| `social_accounts` | 카카오 회원번호 | 카카오 로그인 때 |
| `play_events` | 앱 안에서 재생한 기록 | 나중에 |

테이블은 Flyway 파일(`src/main/resources/db/migration/`)로만 바꿔요. 이미 실행된 파일은 고치지 않고 새 파일을 추가해요.

## API

| 요청 | 하는 일 |
|---|---|
| `POST /api/auth/signup` · `login` · `logout` | 회원가입 · 로그인 · 로그아웃 |
| `GET /api/me` · `PATCH /api/me` | 내 정보 · 닉네임 변경 |
| `GET /api/records` · `POST /api/records` | 내 기록 전체 · 새 기록 |
| `PUT /api/records/{id}` · `DELETE /api/records/{id}` | 수정 · 삭제 |
| `POST /api/photos` · `GET /api/photos/{key}` | 사진 올리기 · 내 사진 보기 |
| `GET /api/music/search?q=` | iTunes + Deezer 곡 검색 |
| `GET /api/music/deezer/{id}/preview` | 새 미리듣기 주소 |
| `GET /api/videos/search?q=` | 유튜브 영상 검색 |

- 입력값 오류는 400과 칸별 오류 문구, 로그인하지 않았으면 401
- 엔티티를 그대로 응답하지 않고 요청·응답용 DTO(`record`)를 따로 만들어요. 비밀번호 해시는 절대 응답에 넣지 않아요.

## 폴더 구조

기능별로 나눠요: `com.earlog.user`, `auth`, `record`, `photo`, `music`, 공통은 `common`.
각 기능 안에서 Controller(요청·응답) → Service(규칙) → Repository(DB) 순서로 불러요.
노래 기록 엔티티는 자바의 `record`와 헷갈리지 않게 `SongRecord`로 이름 지어요.

## 작업 순서

한 단계가 끝나면 이 목록에 체크해요.

- [x] 1. 프로젝트 만들기: `localhost:8080/api/health`가 응답
- [x] 2. MySQL 연결, `users` 테이블
- [x] 3. 회원가입·로그인·로그아웃·내 정보 API
- [x] 4. 프론트와 첫 연결: `vite.config.js`에서 `/api`를 `localhost:8080`으로 넘기고 로그인 화면 연결
- [x] 5. 기록 API와 화면 연결
- [x] 6. 사진 저장 (올리기, 보기, 안 쓰는 파일 지우기, 화면 연결)
- [x] 7. 음악·유튜브 검색을 서버로 옮기기
- [x] 8. 카카오 로그인 (서버 로그인, 화면 버튼, 쓰던 글로 돌아가기)
- [ ] 9. 재생 기록
- [ ] 10. 배포 (그 전에: 어느 기록에도 연결되지 않은 사진 파일 정리)

지금 단계에 필요 없는 기능은 미리 만들지 않아요.

## 보안

- DB 비밀번호와 API 키는 코드나 Git에 넣지 않고 환경 변수로 읽어요. (`EARLOG_DB_PASSWORD`, `EARLOG_YOUTUBE_API_KEY`, `EARLOG_KAKAO_CLIENT_ID`, `EARLOG_KAKAO_CLIENT_SECRET`)
- 비밀번호는 BCrypt로 저장하고 로그에 남기지 않아요.
- 쿠키 로그인이라 CSRF 방어를 끄지 않아요. Spring Security의 SPA용 설정 `csrf.spa()`를 써요.
- 로그인 유지 시간은 마지막 요청부터 2시간이에요 (`server.servlet.session.timeout=2h`, 12/28 결정).

## 테스트

- 기능마다 최소한 정상 동작, 잘못된 입력, **다른 사람의 기록에 접근하는 경우**를 확인해요.
- 실행: `./gradlew test` (Windows는 `gradlew.bat test`)

## Git

- 기능마다 브랜치를 만들어요 (예: `feat/backend-auth`).
- 커밋과 푸시는 내가 하라고 할 때만 해요.
- 커밋 메시지에 `Co-Authored-By: Claude …` 줄을 넣지 않아요.
