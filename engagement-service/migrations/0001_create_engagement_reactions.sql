-- engagement-service: реакции (оценка 1-5 + лайк) на сущности CMS.
-- Полиморфный таргет: 'photo' сейчас; далее 'epoch_photo', 'squad_photo' и т.д.
-- user_id — идентификатор пользователя из auth-service/users-service (без FK:
-- сервисы изолированы, связь по id — продакшен-стандарт микросервисов).

CREATE TABLE IF NOT EXISTS engagement_reactions (
    id          BIGSERIAL     PRIMARY KEY,
    target_type VARCHAR(32)   NOT NULL,
    target_id   BIGINT        NOT NULL,
    user_id     VARCHAR(64)   NOT NULL,
    rating      SMALLINT      NULL,
    is_liked    BOOLEAN       NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    -- Одна реакция на пользователя на таргет (идемпотентность при at-least-once из RMQ)
    CONSTRAINT engagement_reactions_uq UNIQUE (target_type, target_id, user_id),
    -- Оценка строго 1-5
    CONSTRAINT engagement_reactions_rating_ck CHECK (rating IS NULL OR rating BETWEEN 1 AND 5)
);

-- Агрегаты по таргету (requests: GetEngagement)
CREATE INDEX IF NOT EXISTS engagement_reactions_target_idx
    ON engagement_reactions (target_type, target_id);
