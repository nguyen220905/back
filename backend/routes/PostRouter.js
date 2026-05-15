const express = require("express");
const Post = require("../db/postModel");
const verifyToken = require("../middleware/verifyToken");

const router = express.Router();

router.get("/posts", async (request, response) => {
  try {
    const posts = await Post.find({});
    response.send(posts);
  } catch (error) {
    response.status(500).send({ error });
  }
});

router.get("/post/:slug", async (request, response) => {
  try {
    const post = await Post.findOne({ slug: request.params.slug });
    if (!post) return response.status(404).send("Not found");
    response.send(post);
  } catch (error) {
    response.status(500).send({ error });
  }
});

router.post("/post", verifyToken, async (request, response) => {
  const post = new Post(request.body);
  try {
    await post.save();
    response.send(post);
  } catch (error) {
    response.status(500).send(error);
  }
});

router.patch("/post/:slug", verifyToken, async (request, response) => {
  try {
    const post = await Post.findOneAndUpdate(
      { slug: request.params.slug },
      request.body,
      { new: true }
    );
    if (!post) return response.status(404).send("Post wasn't found");
    response.send(post);
  } catch (error) {
    response.status(500).send({ error });
  }
});

router.delete("/post/:slug", verifyToken, async (request, response) => {
  try {
    const post = await Post.findOneAndDelete({ slug: request.params.slug });
    if (!post) {
      return response.status(404).send("Post wasn't found");
    }
    response.status(204).send();
  } catch (error) {
    response.status(500).send({ error });
  }
});

router.get("/dashboard", verifyToken, (req, res) => {
  res.send(`Welcome to the Dashboard, ${req.user.username}!`);
});

module.exports = router;
