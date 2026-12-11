-- ============================================================================
-- Blog Platform Seed Data & Analytical/CRUD Queries (PostgreSQL)
-- ============================================================================
-- Run after schema.sql:
--   psql -U postgres -d blog_db -f sql/schema.sql
--   psql -U postgres -d blog_db -f sql/seed_and_queries.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Seed Data
-- ----------------------------------------------------------------------------
INSERT INTO users (username, email, password_hash, bio) VALUES
    ('alice_dev',   'alice@example.com', '$2b$12$KIXQ8v8zY1l3Z6mN9pQ1xOexamplehash01', 'Backend engineer focused on distributed systems and PostgreSQL.'),
    ('bob_writes',  'bob@example.com',   '$2b$12$L9ZR2a4bC5d6E7fG8hI9jOexamplehash02', 'Technical writer covering cloud architecture and developer tooling.'),
    ('carol_db',    'carol@example.com', '$2b$12$M0AS3c5dD6e7F8gH9iJ0kOexamplehash03', 'Database architect exploring relational and document data modeling.'),
    ('dave_reader', 'dave@example.com',  '$2b$12$N1BT4d6eE7f8G9hI0jK1lOexamplehash04', 'Full-stack developer and avid reader of engineering blogs.');

INSERT INTO posts (user_id, title, slug, content, status, published_at) VALUES
    (1, 'Indexing Strategies in PostgreSQL',
        'indexing-strategies-in-postgresql',
        'B-tree indexes are the default in PostgreSQL, but partial and composite indexes can dramatically reduce index size and speed up filtered queries.',
        'published', '2026-11-10 09:00:00+00'),
    (1, 'Understanding ACID Transactions',
        'understanding-acid-transactions',
        'Atomicity, Consistency, Isolation, and Durability form the foundation of reliable relational database operations under concurrent workloads.',
        'published', '2026-11-14 14:30:00+00'),
    (2, 'Designing Clean REST APIs',
        'designing-clean-rest-apis',
        'Consistent resource naming, predictable HTTP status codes, and cursor-based pagination make APIs intuitive for long-term consumers.',
        'published', '2026-11-18 11:15:00+00'),
    (3, 'Referencing vs Embedding in MongoDB',
        'referencing-vs-embedding-in-mongodb',
        'While embedding works well for bounded 1:few subdocuments, referencing prevents hitting the 16 MB BSON document limit on unbounded collections.',
        'published', '2026-11-22 16:45:00+00'),
    (2, 'Zero-Downtime Schema Migrations (Draft)',
        'zero-downtime-schema-migrations',
        'Draft notes on expand-and-contract patterns for altering production tables without locking active reads and writes.',
        'draft', NULL);

INSERT INTO comments (post_id, user_id, body) VALUES
    (1, 2, 'Partial indexes cut our production index footprint by nearly 60%. Great write-up!'),
    (1, 3, 'Worth mentioning covering indexes (INCLUDE) for index-only scans as well.'),
    (1, 4, 'Clear explanation of when B-tree beats sequential scans.'),
    (2, 4, 'How does MVCC interact with Serializable isolation in high-contention tables?'),
    (3, 1, 'Cursor pagination saved us from deep-offset performance cliffs on large feeds.'),
    (4, 1, 'Using ObjectId references for comments is definitely the right call for active blogs.'),
    (4, 2, 'Agreed—bounding document growth avoids painful migrations later.');

-- ----------------------------------------------------------------------------
-- 2. Read Queries
-- ----------------------------------------------------------------------------

-- Query A: Fetch all published posts with author details (ordered newest first)
SELECT
    p.id,
    p.title,
    p.slug,
    p.published_at,
    u.id       AS author_id,
    u.username AS author_username,
    u.email    AS author_email
FROM posts p
INNER JOIN users u ON p.user_id = u.id
WHERE p.status = 'published'
ORDER BY p.published_at DESC;

-- Query B: Fetch a single post along with all its comments and commenter usernames
SELECT
    p.id          AS post_id,
    p.title       AS post_title,
    p.content     AS post_content,
    author.username AS post_author,
    c.id          AS comment_id,
    c.body        AS comment_body,
    c.created_at  AS comment_created_at,
    commenter.username AS commenter_username
FROM posts p
INNER JOIN users author ON p.user_id = author.id
LEFT JOIN comments c ON c.post_id = p.id
LEFT JOIN users commenter ON c.user_id = commenter.id
WHERE p.slug = 'indexing-strategies-in-postgresql'
ORDER BY c.created_at ASC;

-- Query C: Count total posts and total comments written by each user
-- Uses subqueries/distinct counts to avoid Cartesian multiplication between posts and comments
SELECT
    u.id,
    u.username,
    COUNT(DISTINCT p.id) AS total_posts,
    COUNT(DISTINCT c.id) AS total_comments
FROM users u
LEFT JOIN posts p    ON p.user_id = u.id
LEFT JOIN comments c ON c.user_id = u.id
GROUP BY u.id, u.username
ORDER BY total_posts DESC, total_comments DESC, u.username ASC;

-- ----------------------------------------------------------------------------
-- 3. Update & Delete Queries (Wrapped in a Transaction for Safety)
-- ----------------------------------------------------------------------------

-- Query D: Publish the draft post and update its content safely
BEGIN;

UPDATE posts
SET
    title        = 'Zero-Downtime Schema Migrations',
    content      = 'Use the expand-and-contract pattern to add columns, backfill asynchronously, and drop legacy fields without table locks.',
    status       = 'published',
    published_at = NOW(),
    updated_at   = NOW()
WHERE slug = 'zero-downtime-schema-migrations'
  AND status = 'draft'
RETURNING id, title, status, published_at;

-- Query E: Safely delete a specific comment (scoped by comment id and author)
DELETE FROM comments
WHERE id = 7
  AND user_id = 2
RETURNING id, post_id, body;

COMMIT;
