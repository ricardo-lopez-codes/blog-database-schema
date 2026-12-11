# Blog Platform Database Design (PostgreSQL & MongoDB)

A complete, production-oriented database design repository for a blog platform with **Users**, **Posts**, and **Comments**, implemented in both **PostgreSQL** (relational) and **MongoDB** (document/NoSQL) with matching seed datasets, constraints, indexes, and analytical/CRUD queries.

---

## Repository Structure

```text
blog-database-design/
├── README.md                      # Architecture overview, ER diagram, and run instructions
├── diagram/
│   └── schema_diagram.html        # Standalone dark-themed ER + MongoDB visual diagram
├── sql/
│   ├── schema.sql                 # PostgreSQL DDL (tables, constraints, indexes)
│   └── seed_and_queries.sql       # Sample data + JOIN, aggregation, UPDATE, DELETE queries
└── mongodb/
    ├── schema_validation.js       # MongoDB $jsonSchema validators & indexes
    └── seed_and_queries.js        # Matching seed data + CRUD & aggregation pipelines
```

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ POSTS : "authors (user_id)"
    USERS ||--o{ COMMENTS : "writes (user_id)"
    POSTS ||--o{ COMMENTS : "receives (post_id)"

    USERS {
        serial id PK
        varchar(50) username UK "NOT NULL"
        varchar(255) email UK "NOT NULL"
        varchar(255) password_hash "NOT NULL"
        text bio
        timestamptz created_at "DEFAULT NOW()"
    }

    POSTS {
        serial id PK
        integer user_id FK "ON DELETE CASCADE"
        varchar(200) title "NOT NULL"
        varchar(220) slug UK "NOT NULL"
        text content "NOT NULL"
        varchar(20) status "draft|published|archived"
        timestamptz published_at
        timestamptz created_at "DEFAULT NOW()"
        timestamptz updated_at "DEFAULT NOW()"
    }

    COMMENTS {
        serial id PK
        integer post_id FK "ON DELETE CASCADE"
        integer user_id FK "ON DELETE CASCADE"
        text body "NOT NULL"
        timestamptz created_at "DEFAULT NOW()"
    }
```

---

## Entity-Relationship Summary

| Entity | Role | Key Constraints & Indexes |
| :--- | :--- | :--- |
| **Users** | Registered authors and commenters | `id` PK, `username` & `email` `UNIQUE NOT NULL`, email regex & length checks |
| **Posts** | Blog articles with lifecycle status | `id` PK, `user_id` FK (`ON DELETE CASCADE`), `slug` `UNIQUE NOT NULL`, `status` check (`draft`, `published`, `archived`), index on `user_id`, partial index on `published_at DESC` |
| **Comments** | Reader replies on posts | `id` PK, `post_id` FK & `user_id` FK (`ON DELETE CASCADE`), non-empty `body` check, indexes on `post_id` and `user_id` |

### Relational vs. Document Modeling Decision

- **PostgreSQL (`sql/schema.sql`)**: Enforces strict referential integrity via `FOREIGN KEY ... ON DELETE CASCADE` and normalized tables.
- **MongoDB (`mongodb/schema_validation.js`)**: Uses `$jsonSchema` validation (`validationLevel: "strict"`) across three collections (`users`, `posts`, `comments`) linked by `ObjectId` references rather than embedding comments inside `posts`. Referencing avoids the **16 MB BSON document size limit** on popular posts, eliminates parent-document rewrite contention on new comments, and enables efficient comment pagination via `{ post_id: 1, created_at: 1 }`.

---

## How to Run & Test

### 1. PostgreSQL

Ensure PostgreSQL is running and `psql` is available in your terminal.

```bash
# Create the database
createdb blog_db

# Apply schema (tables, constraints, indexes)
psql -d blog_db -f sql/schema.sql

# Insert seed data and run analytical/CRUD queries
psql -d blog_db -f sql/seed_and_queries.sql
```

*(On Windows with a specific user, pass `-U postgres` to `createdb` and `psql`.)*

### 2. MongoDB

Ensure MongoDB (`mongod`) is running and `mongosh` is installed.

```bash
# Create collections with $jsonSchema validation and indexes
mongosh "mongodb://localhost:27017/blog_db" mongodb/schema_validation.js

# Insert matching seed data and execute find, aggregate, updateOne, and deleteOne queries
mongosh "mongodb://localhost:27017/blog_db" mongodb/seed_and_queries.js
```

You can also run both files in one command:

```bash
mongosh "mongodb://localhost:27017/blog_db" mongodb/schema_validation.js mongodb/seed_and_queries.js
```

### 3. Visual ER & Document Diagram

Open `diagram/schema_diagram.html` directly in any modern browser to view the high-contrast `#0d1117` dark-themed ER diagram alongside the MongoDB reference architecture. Use the **Export ER SVG** or **Export ER PNG (2x)** buttons in the header (or take a screenshot) for submissions.
