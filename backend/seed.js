require("dotenv").config();
const mongoose = require("mongoose");
const Post = require("./db/postModel");

async function seed() {
  await mongoose.connect(process.env.DB_URL);
  await Post.deleteMany({});
  await Post.insertMany([
    {
      slug: "first-blog-post",
      title: "First Blog Post",
      description: "Lorem ipsum dolor sit amet, consectetur adip.",
    },
    {
      slug: "second-blog-post",
      title: "Second Blog Post",
      description: "Hello React Router v6",
    },
  ]);
  console.log("Seeded!");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
