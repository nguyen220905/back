const express = require("express");
const cors = require("cors");
require("dotenv").config();

const dbConnect = require("./db/dbConnect");
const PostRouter = require("./routes/PostRouter");
const AuthRouter = require("./routes/AuthRouter");

const app = express();

dbConnect();

app.use(cors());
app.use(express.json());

app.use("/api", AuthRouter);
app.use("/api", PostRouter);

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`server listening on port ${PORT}`);
});
