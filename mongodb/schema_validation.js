// ============================================================================
// Blog Platform Collection Schema Validation (MongoDB)
// ============================================================================
// Run in mongosh:
//   mongosh "mongodb://localhost:27017/blog_db" mongodb/schema_validation.js
//
// Architecture Decision: Referencing vs. Unbounded Embedding
// ----------------------------------------------------------------------------
// This schema stores `users`, `posts`, and `comments` in separate collections
// linked via ObjectId references (`posts.user_id`, `comments.post_id`,
// `comments.user_id`) rather than embedding comments inside `posts`.
//
// Why Referencing Was Chosen:
//   1. 16 MB BSON Document Limit: Popular posts can accumulate thousands of
//      comments. Unbounded array embedding risks hitting MongoDB's 16 MB limit.
//   2. Write Contention & Document Relocation: Appending comments to an
//      embedded array rewrites the parent post document on disk.
//   3. Independent Pagination & Filtering: Separate `comments` documents allow
//      efficient cursor/skip pagination, sorting, and per-user moderation
//      without loading the entire post body.
// ============================================================================

// Clean up existing collections for idempotent execution
db.comments.drop();
db.posts.drop();
db.users.drop();

// ----------------------------------------------------------------------------
// 1. Users Collection
// ----------------------------------------------------------------------------
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      title: "User Document Validation",
      required: ["username", "email", "password_hash", "created_at"],
      additionalProperties: false,
      properties: {
        _id: {
          bsonType: "objectId"
        },
        username: {
          bsonType: "string",
          minLength: 3,
          maxLength: 50,
          description: "Unique handle (3-50 characters), required."
        },
        email: {
          bsonType: "string",
          pattern: "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
          description: "Unique valid email address, required."
        },
        password_hash: {
          bsonType: "string",
          minLength: 10,
          description: "Hashed user password, required."
        },
        bio: {
          bsonType: ["string", "null"],
          description: "Optional user biography."
        },
        created_at: {
          bsonType: "date",
          description: "Account creation timestamp, required."
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

db.users.createIndex({ username: 1 }, { unique: true });
db.users.createIndex({ email: 1 }, { unique: true });

// ----------------------------------------------------------------------------
// 2. Posts Collection
// ----------------------------------------------------------------------------
db.createCollection("posts", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      title: "Post Document Validation",
      required: ["user_id", "title", "slug", "content", "status", "created_at", "updated_at"],
      additionalProperties: false,
      properties: {
        _id: {
          bsonType: "objectId"
        },
        user_id: {
          bsonType: "objectId",
          description: "Reference to users._id, required."
        },
        title: {
          bsonType: "string",
          minLength: 1,
          maxLength: 200,
          description: "Post title, required."
        },
        slug: {
          bsonType: "string",
          minLength: 1,
          maxLength: 220,
          description: "Unique URL-friendly slug, required."
        },
        content: {
          bsonType: "string",
          minLength: 1,
          description: "Post body content, required."
        },
        status: {
          enum: ["draft", "published", "archived"],
          description: "Publication state, required."
        },
        published_at: {
          bsonType: ["date", "null"],
          description: "Timestamp when post was published, or null for drafts."
        },
        created_at: {
          bsonType: "date",
          description: "Creation timestamp, required."
        },
        updated_at: {
          bsonType: "date",
          description: "Last update timestamp, required."
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

db.posts.createIndex({ slug: 1 }, { unique: true });
db.posts.createIndex({ user_id: 1 });
db.posts.createIndex(
  { published_at: -1 },
  { partialFilterExpression: { status: "published" } }
);

// ----------------------------------------------------------------------------
// 3. Comments Collection
// ----------------------------------------------------------------------------
db.createCollection("comments", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      title: "Comment Document Validation",
      required: ["post_id", "user_id", "body", "created_at"],
      additionalProperties: false,
      properties: {
        _id: {
          bsonType: "objectId"
        },
        post_id: {
          bsonType: "objectId",
          description: "Reference to posts._id, required."
        },
        user_id: {
          bsonType: "objectId",
          description: "Reference to users._id, required."
        },
        body: {
          bsonType: "string",
          minLength: 1,
          description: "Non-empty comment text, required."
        },
        created_at: {
          bsonType: "date",
          description: "Comment creation timestamp, required."
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

db.comments.createIndex({ post_id: 1, created_at: 1 });
db.comments.createIndex({ user_id: 1 });

print("Schema validation and indexes created for users, posts, and comments.");
