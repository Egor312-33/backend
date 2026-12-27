CREATE TYPE engagement_target_type AS ENUM (
    'article',
    'video',
    'cms_streamer_photo',
    'cms_epoch_photo',
    'cms_squad_photo',
    'streamer_profile',
    'comment'
);

CREATE TYPE engagement_identity_type AS ENUM (
    'user',
    'visitor'
);

CREATE TYPE engagement_reaction_type AS ENUM (
    'poor',
    'normal',
    'good',
    'excellent'
);

CREATE TYPE engagement_vote_type AS ENUM (
    'like',
    'dislike'
);

CREATE TABLE engagement_votes (
    id              VARCHAR(64) PRIMARY KEY,

    target_type     engagement_target_type NOT NULL,
    target_id       VARCHAR(64) NOT NULL,

    user_id         VARCHAR(64) NOT NULL,

    vote_type       engagement_vote_type NOT NULL,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_engagement_votes_dislike_only_video
        CHECK (vote_type <> 'dislike' OR target_type IN ('video', 'comment'))
);

CREATE UNIQUE INDEX uq_engagement_votes_user_target
    ON engagement_votes (target_type, target_id, user_id);

CREATE INDEX idx_engagement_votes_user
    ON engagement_votes (user_id);

CREATE TABLE engagement_ratings (
    id              VARCHAR(64) PRIMARY KEY,

    target_type     engagement_target_type NOT NULL,
    target_id       VARCHAR(64) NOT NULL,

    user_id         VARCHAR(64) NOT NULL,

    reaction_type   engagement_reaction_type NOT NULL,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_engagement_ratings_not_comment
        CHECK (target_type <> 'comment')
);

CREATE UNIQUE INDEX uq_engagement_ratings_user_target
    ON engagement_ratings (target_type, target_id, user_id);

CREATE INDEX idx_engagement_ratings_user
    ON engagement_ratings (user_id);

CREATE TABLE engagement_view_events (
    event_id        VARCHAR(64) PRIMARY KEY,

    target_type     engagement_target_type NOT NULL,
    target_id       VARCHAR(64) NOT NULL,

    identity_type   engagement_identity_type NOT NULL,
    identity_id     VARCHAR(64) NOT NULL,

    viewed_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_engagement_view_events_target_time
    ON engagement_view_events (target_type, target_id, viewed_at DESC);

CREATE INDEX idx_engagement_view_events_identity_time
    ON engagement_view_events (identity_type, identity_id, viewed_at DESC);

CREATE TABLE engagement_counters (
    target_type       engagement_target_type NOT NULL,
    target_id         VARCHAR(64) NOT NULL,

    views_count       BIGINT NOT NULL DEFAULT 0,

    likes_count       BIGINT NOT NULL DEFAULT 0,
    dislikes_count    BIGINT NOT NULL DEFAULT 0,

    poor_count        BIGINT NOT NULL DEFAULT 0,
    normal_count      BIGINT NOT NULL DEFAULT 0,
    good_count        BIGINT NOT NULL DEFAULT 0,
    excellent_count   BIGINT NOT NULL DEFAULT 0,

    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (target_type, target_id),

    CONSTRAINT chk_engagement_counters_nonnegative
        CHECK (
            views_count >= 0
            AND likes_count >= 0
            AND dislikes_count >= 0
            AND poor_count >= 0
            AND normal_count >= 0
            AND good_count >= 0
            AND excellent_count >= 0
        )
);