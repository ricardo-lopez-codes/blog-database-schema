-- ============================================================================
-- Blog Platform Relational Schema (PostgreSQL)
-- ============================================================================
-- Entities: users, posts, comments
-- Relationships:
--   - A user can author many posts (1:N)
--   - A post can receive many comments (1:N)
--   - A user can write many comments (1:N)
-- ============================================================================

-- Drop tables in reverse dependency order for clean re-runs
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ----------------------------------------------------------------------------
-- 1. Users Table
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    bio           TEXT,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_users_username_len CHECK (CHAR_LENGTH(TRIM(username)) >= 3),
    CONSTRAINT chk_users_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- ----------------------------------------------------------------------------
-- 2. Posts Table
-- ----------------------------------------------------------------------------
CREATE TABLE posts (
    id           SERIAL PRIMARY KEY,
    user_id      INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title        VARCHAR(200) NOT NULL,
    slug         VARCHAR(220) NOT NULL UNIQUE,
    content      TEXT         NOT NULL,
    status       VARCHAR(20)  NOT NULL DEFAULT 'draft',
    published_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_posts_status CHECK (status IN ('draft', 'published', 'archived'))
);

-- Index on foreign key for fast author post lookups and joins
CREATE INDEX idx_posts_user_id ON posts(user_id);

-- Partial index for fast retrieval of published posts ordered by publish date
CREATE INDEX idx_posts_published_at ON posts(published_at DESC) WHERE status = 'published';

-- ----------------------------------------------------------------------------
-- 3. Comments Table
-- ----------------------------------------------------------------------------
CREATE TABLE comments (
    id         SERIAL PRIMARY KEY,
    post_id    INTEGER     NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id    INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body       TEXT        NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_comments_body_nonempty CHECK (CHAR_LENGTH(TRIM(body)) > 0)
);

-- Indexes on foreign keys for fast comment loading per post and per user
CREATE INDEX idx_comments_post_id ON comments(post_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
