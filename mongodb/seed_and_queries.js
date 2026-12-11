// ============================================================================
// Blog Platform Seed Data & Queries (MongoDB)
// ============================================================================
// Run after schema_validation.js:
//   mongosh "mongodb://localhost:27017/blog_db" mongodb/schema_validation.js mongodb/seed_and_queries.js
// ============================================================================

// Pre-generate ObjectIds so references stay consistent across collections
const aliceId = new ObjectId();
const bobId   = new ObjectId();
const carolId = new ObjectId();
const daveId  = new ObjectId();

const post1Id = new ObjectId();
const post2Id = new ObjectId();
const post3Id = new ObjectId();
const post4Id = new ObjectId();
const post5Id = new ObjectId();

const comment7Id = new ObjectId();

// ----------------------------------------------------------------------------
// 1. Seed Data (Matching PostgreSQL Dataset)
// ----------------------------------------------------------------------------
db.users.insertMany([
  {
    _id: aliceId,
    username: "alice_dev",
    email: "alice@example.com",
    password_hash: "$2b$12$KIXQ8v8zY1l3Z6mN9pQ1xOexamplehash01",
    bio: "Backend engineer focused on distributed systems and PostgreSQL.",
    created_at: new Date("2026-11-01T08:00:00Z")
  },
  {
    _id: bobId,
    username: "bob_writes",
    email: "bob@example.com",
    password_hash: "$2b$12$L9ZR2a4bC5d6E7fG8hI9jOexamplehash02",
    bio: "Technical writer covering cloud architecture and developer tooling.",
    created_at: new Date("2026-11-02T09:30:00Z")
  },
  {
    _id: carolId,
    username: "carol_db",
    email: "carol@example.com",
    password_hash: "$2b$12$M0AS3c5dD6e7F8gH9iJ0kOexamplehash03",
    bio: "Database architect exploring relational and document data modeling.",
    created_at: new Date("2026-11-03T10:15:00Z")
  },
  {
    _id: daveId,
    username: "dave_reader",
    email: "dave@example.com",
    password_hash: "$2b$12$N1BT4d6eE7f8G9hI0jK1lOexamplehash04",
    bio: "Full-stack developer and avid reader of engineering blogs.",
    created_at: new Date("2026-11-04T12:00:00Z")
  }
]);

db.posts.insertMany([
  {
    _id: post1Id,
    user_id: aliceId,
    title: "Indexing Strategies in PostgreSQL",
    slug: "indexing-strategies-in-postgresql",
    content: "B-tree indexes are the default in PostgreSQL, but partial and composite indexes can dramatically reduce index size and speed up filtered queries.",
    status: "published",
    published_at: new Date("2026-11-10T09:00:00Z"),
    created_at: new Date("2026-11-09T18:00:00Z"),
    updated_at: new Date("2026-11-10T09:00:00Z")
  },
  {
    _id: post2Id,
    user_id: aliceId,
    title: "Understanding ACID Transactions",
    slug: "understanding-acid-transactions",
    content: "Atomicity, Consistency, Isolation, and Durability form the foundation of reliable relational database operations under concurrent workloads.",
    status: "published",
    published_at: new Date("2026-11-14T14:30:00Z"),
    created_at: new Date("2026-11-13T16:00:00Z"),
    updated_at: new Date("2026-11-14T14:30:00Z")
  },
  {
    _id: post3Id,
    user_id: bobId,
    title: "Designing Clean REST APIs",
    slug: "designing-clean-rest-apis",
    content: "Consistent resource naming, predictable HTTP status codes, and cursor-based pagination make APIs intuitive for long-term consumers.",
    status: "published",
    published_at: new Date("2026-11-18T11:15:00Z"),
    created_at: new Date("2026-11-17T10:00:00Z"),
    updated_at: new Date("2026-11-18T11:15:00Z")
  },
  {
    _id: post4Id,
    user_id: carolId,
    title: "Referencing vs Embedding in MongoDB",
    slug: "referencing-vs-embedding-in-mongodb",
    content: "While embedding works well for bounded 1:few subdocuments, referencing prevents hitting the 16 MB BSON document limit on unbounded collections.",
    status: "published",
    published_at: new Date("2026-11-22T16:45:00Z"),
    created_at: new Date("2026-11-21T15:20:00Z"),
    updated_at: new Date("2026-11-22T16:45:00Z")
  },
  {
    _id: post5Id,
    user_id: bobId,
    title: "Zero-Downtime Schema Migrations (Draft)",
    slug: "zero-downtime-schema-migrations",
    content: "Draft notes on expand-and-contract patterns for altering production tables without locking active reads and writes.",
    status: "draft",
    published_at: null,
    created_at: new Date("2026-11-25T09:00:00Z"),
    updated_at: new Date("2026-11-25T09:00:00Z")
  }
]);

db.comments.insertMany([
  {
    _id: new ObjectId(),
    post_id: post1Id,
    user_id: bobId,
    body: "Partial indexes cut our production index footprint by nearly 60%. Great write-up!",
    created_at: new Date("2026-11-10T10:15:00Z")
  },
  {
    _id: new ObjectId(),
    post_id: post1Id,
    user_id: carolId,
    body: "Worth mentioning covering indexes (INCLUDE) for index-only scans as well.",
    created_at: new Date("2026-11-10T11:40:00Z")
  },
  {
    _id: new ObjectId(),
    post_id: post1Id,
    user_id: daveId,
    body: "Clear explanation of when B-tree beats sequential scans.",
    created_at: new Date("2026-11-11T08:05:00Z")
  },
  {
    _id: new ObjectId(),
    post_id: post2Id,
    user_id: daveId,
    body: "How does MVCC interact with Serializable isolation in high-contention tables?",
    created_at: new Date("2026-11-15T09:20:00Z")
  },
  {
    _id: new ObjectId(),
    post_id: post3Id,
    user_id: aliceId,
    body: "Cursor pagination saved us from deep-offset performance cliffs on large feeds.",
    created_at: new Date("2026-11-18T14:50:00Z")
  },
  {
    _id: new ObjectId(),
    post_id: post4Id,
    user_id: aliceId,
    body: "Using ObjectId references for comments is definitely the right call for active blogs.",
    created_at: new Date("2026-11-22T18:10:00Z")
  },
  {
    _id: comment7Id,
    post_id: post4Id,
    user_id: bobId,
    body: "Agreed—bounding document growth avoids painful migrations later.",
    created_at: new Date("2026-11-23T07:30:00Z")
  }
]);

// ----------------------------------------------------------------------------
// 2. Read & Aggregation Queries
// ----------------------------------------------------------------------------

// Query A: Simple find() for all published posts sorted newest first
print("\n--- Published Posts (find) ---");
db.posts
  .find(
    { status: "published" },
    { title: 1, slug: 1, published_at: 1, user_id: 1 }
  )
  .sort({ published_at: -1 })
  .forEach(printjson);

// Query B: Aggregation Pipeline - Published posts with author info and comment counts
print("\n--- Published Posts with Author & Comment Count (Aggregation) ---");
db.posts.aggregate([
  { $match: { status: "published" } },
  { $sort: { published_at: -1 } },
  {
    $lookup: {
      from: "users",
      localField: "user_id",
      foreignField: "_id",
      as: "author"
    }
  },
  { $unwind: "$author" },
  {
    $lookup: {
      from: "comments",
      localField: "_id",
      foreignField: "post_id",
      as: "post_comments"
    }
  },
  {
    $project: {
      _id: 1,
      title: 1,
      slug: 1,
      published_at: 1,
      author_username: "$author.username",
      author_email: "$author.email",
      comment_count: { $size: "$post_comments" }
    }
  }
]).forEach(printjson);

// Query C: Fetch a single post with its comments and commenter usernames
print("\n--- Single Post with Populated Comments ---");
db.posts.aggregate([
  { $match: { slug: "indexing-strategies-in-postgresql" } },
  {
    $lookup: {
      from: "users",
      localField: "user_id",
      foreignField: "_id",
      as: "author"
    }
  },
  { $unwind: "$author" },
  {
    $lookup: {
      from: "comments",
      let: { postId: "$_id" },
      pipeline: [
        { $match: { $expr: { $eq: ["$post_id", "$$postId"] } } },
        { $sort: { created_at: 1 } },
        {
          $lookup: {
            from: "users",
            localField: "user_id",
            foreignField: "_id",
            as: "commenter"
          }
        },
        { $unwind: "$commenter" },
        {
          $project: {
            _id: 1,
            body: 1,
            created_at: 1,
            commenter_username: "$commenter.username"
          }
        }
      ],
      as: "comments"
    }
  },
  {
    $project: {
      title: 1,
      content: 1,
      post_author: "$author.username",
      comments: 1
    }
  }
]).forEach(printjson);

// Query D: Count total posts and comments per user
print("\n--- Post & Comment Counts per User ---");
db.users.aggregate([
  {
    $lookup: {
      from: "posts",
      localField: "_id",
      foreignField: "user_id",
      as: "user_posts"
    }
  },
  {
    $lookup: {
      from: "comments",
      localField: "_id",
      foreignField: "user_id",
      as: "user_comments"
    }
  },
  {
    $project: {
      username: 1,
      total_posts: { $size: "$user_posts" },
      total_comments: { $size: "$user_comments" }
    }
  },
  { $sort: { total_posts: -1, total_comments: -1, username: 1 } }
]).forEach(printjson);

// ----------------------------------------------------------------------------
// 3. Update & Delete Queries
// ----------------------------------------------------------------------------

// Query E: Publish the draft post and update its content
const updateResult = db.posts.updateOne(
  { slug: "zero-downtime-schema-migrations", status: "draft" },
  {
    $set: {
      title: "Zero-Downtime Schema Migrations",
      content: "Use the expand-and-contract pattern to add columns, backfill asynchronously, and drop legacy fields without table locks.",
      status: "published",
      published_at: new Date(),
      updated_at: new Date()
    }
  }
);
print("\n--- Update Draft Post Result ---");
printjson(updateResult);

// Query F: Safely delete a specific comment scoped by _id and user_id
const deleteResult = db.comments.deleteOne({
  _id: comment7Id,
  user_id: bobId
});
print("\n--- Delete Comment Result ---");
printjson(deleteResult);
