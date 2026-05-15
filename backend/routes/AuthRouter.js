const express = require("express");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const router = express.Router();
const secretKey = process.env.JWT_SECRET;

const users = [
  { id: 1, username: "admin", password: "123" },
];

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).send("Invalid credentials");
  }

  jwt.sign(
    { user: { id: user.id, username: user.username } },
    secretKey,
    { expiresIn: "1h" },
    (err, token) => {
      if (err) {
        res.status(500).send("Error generating token");
      } else {
        res.json({ token, username: user.username });
      }
    }
  );
});

module.exports = router;
