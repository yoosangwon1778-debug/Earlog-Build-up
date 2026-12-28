package com.earlog.record;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import org.hibernate.validator.constraints.UniqueElements;

public record RecordRequest(
        @NotNull(message = "날짜를 골라 주세요")
        LocalDate date,

        @NotBlank(message = "곡명을 적어 주세요")
        @Size(max = 200, message = "곡명은 200자까지 적을 수 있어요")
        String song,

        @NotBlank(message = "아티스트를 적어 주세요")
        @Size(max = 200, message = "아티스트는 200자까지 적을 수 있어요")
        String artist,

        @NotNull(message = "지역을 골라 주세요")
        @Pattern(regexp = "K|J|GLOBAL", message = "지역을 다시 골라 주세요")
        String region,

        @NotNull(message = "장르를 골라 주세요")
        @Pattern(regexp = "발라드|댄스|힙합|R&B|인디|록|OST|기타", message = "장르를 다시 골라 주세요")
        String genre,

        @NotNull(message = "분위기를 골라 주세요")
        @Pattern(regexp = "CALM|FLUTTER|EXCITED|FOCUS|GLOOMY", message = "분위기를 다시 골라 주세요")
        String mood,

        @Size(max = 2000, message = "이야기는 2000자까지 적을 수 있어요")
        String story,

        @Pattern(regexp = "^$|/api/photos/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}", message = "사진을 다시 올려 주세요")
        String photoUrl,

        @Size(max = 3, message = "태그는 3개까지 달 수 있어요")
        @UniqueElements(message = "같은 태그가 두 번 들어 있어요")
        List<@NotBlank(message = "빈 태그는 달 수 없어요") @Size(max = 30, message = "태그는 30자까지 적을 수 있어요") String> tags,

        @Size(max = 500, message = "커버 주소가 너무 길어요")
        String coverUrl,

        @Size(max = 500, message = "링크가 너무 길어요")
        String musicUrl,

        @Size(max = 500, message = "미리듣기 주소가 너무 길어요")
        String previewUrl,

        @Size(max = 20, message = "곡 번호가 너무 길어요")
        String deezerId,

        boolean coverChecked
) {
    public RecordRequest {
        song = clean(song);
        artist = clean(artist);
        story = clean(story);
        photoUrl = clean(photoUrl);
        coverUrl = clean(coverUrl);
        musicUrl = clean(musicUrl);
        previewUrl = clean(previewUrl);
        deezerId = clean(deezerId);
        if (tags == null) {
            tags = List.of();
        }
    }

    private static String clean(String text) {
        return text == null ? "" : text.strip();
    }
}