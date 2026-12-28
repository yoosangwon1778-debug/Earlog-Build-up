CREATE TABLE records
(
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    user_id       BIGINT        NOT NULL,
    record_date   DATE          NOT NULL,
    song          VARCHAR(200)  NOT NULL,
    artist        VARCHAR(200)  NOT NULL,
    region        VARCHAR(10)   NOT NULL,
    genre         VARCHAR(20)   NOT NULL,
    mood          VARCHAR(20)   NOT NULL,
    story         VARCHAR(2000) NOT NULL,
    cover_url     VARCHAR(500)  NOT NULL,
    music_url     VARCHAR(500)  NOT NULL,
    preview_url   VARCHAR(500)  NOT NULL,
    deezer_id     VARCHAR(20)   NOT NULL,
    cover_checked BOOLEAN       NOT NULL,
    created_at    DATETIME(6)   NOT NULL,
    updated_at    DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_records_user_date (user_id, record_date),
    CONSTRAINT fk_records_user FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE record_tags
(
    record_id BIGINT      NOT NULL,
    tag_order INT         NOT NULL,
    tag       VARCHAR(30) NOT NULL,
    PRIMARY KEY (record_id, tag_order),
    CONSTRAINT fk_record_tags_record FOREIGN KEY (record_id) REFERENCES records (id)
);
