# 20 câu hỏi ôn tập - Simple Blog

20 yêu cầu thầy hay hỏi (thêm/sửa chức năng), kèm code đầy đủ và hướng dẫn sửa file nào.

Áp dụng cho project: **backend** (Express + MongoDB + JWT) + **frontend** (React SPA).

---

## Câu 1. Thêm field `author` cho bài viết

**Sửa 3 file:**

**1. `backend/db/postModel.js`** — thêm field:
```js
const PostSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  author: { type: String, required: true },   // <-- THEM
});
```

**2. `frontend/src/components/NewPost.js`** — thêm input:
```jsx
<span>Author:</span><br />
<input type="text" {...register("author", { required: true })} /><br />
{errors.author && <div style={{ color: "red" }}>Author is required</div>}
```

**3. `frontend/src/components/Post.js`** — hiển thị:
```jsx
const { title, description, author } = post;
return (
  <div style={{ padding: 20 }}>
    <h3>{title}</h3>
    <p><i>by {author}</i></p>
    <p>{description}</p>
  </div>
);
```

---

## Câu 2. Thêm `createdAt` tự động

**Sửa 1 file: `backend/db/postModel.js`**
```js
const PostSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
}, { timestamps: true });   // <-- THEM option nay
```

Mongoose tự thêm `createdAt` và `updatedAt`.

**Hiển thị ở `frontend/src/components/Post.js`:**
```jsx
const { title, description, createdAt } = post;
// ...
<p>Posted: {new Date(createdAt).toLocaleString()}</p>
```

---

## Câu 3. Thêm chức năng Xoá bài (Delete)

Backend đã có route `DELETE /api/post/:slug`. Chỉ cần làm frontend.

**Sửa `frontend/src/components/Post.js`** — thêm nút Delete:
```jsx
import { useNavigate } from "react-router-dom";
import { API_URL, USE_JWT } from "../config";
import { authFetch } from "../auth";

export default function Post() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const navigate = useNavigate();

  // ... fetch giu nguyen ...

  const handleDelete = async () => {
    if (!window.confirm("Xoa bai nay?")) return;
    const doFetch = USE_JWT ? authFetch : fetch;
    const res = await doFetch(`${API_URL}/api/post/${slug}`, { method: "DELETE" });
    if (res.ok) navigate("/posts");
    else alert("Xoa that bai!");
  };

  if (!post) return <span>Khong tim thay bai viet.</span>;
  return (
    <div style={{ padding: 20 }}>
      <h3>{post.title}</h3>
      <p>{post.description}</p>
      <button onClick={handleDelete}>Delete</button>
    </div>
  );
}
```

---

## Câu 4. Thêm chức năng Sửa bài (Edit)

**Thêm file mới: `frontend/src/components/EditPost.js`**
```jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { API_URL, USE_JWT } from "../config";
import { authFetch } from "../auth";

function EditPost() {
  const { slug } = useParams();
  const { register, handleSubmit, reset } = useForm();
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_URL}/api/post/${slug}`)
      .then((r) => r.json())
      .then((data) => reset(data));
  }, [slug, reset]);

  const onSubmit = async (data) => {
    const doFetch = USE_JWT ? authFetch : fetch;
    const res = await doFetch(`${API_URL}/api/post/${slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) { setMsg("Updated!"); setTimeout(() => navigate(`/posts/${slug}`), 800); }
    else setMsg("Update failed!");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ padding: 10 }}>
      <h3>Edit Post</h3>
      <span>Title:</span><br />
      <input {...register("title")} /><br />
      <span>Description:</span><br />
      <input {...register("description")} /><br /><br />
      <button type="submit">Save</button>
      <p>{msg}</p>
    </form>
  );
}
export default EditPost;
```

**Sửa `frontend/src/AppLayout.js`** — thêm import và route:
```jsx
import EditPost from "./components/EditPost";
// ... trong <Routes>:
<Route path="/editpost/:slug"
       element={<ProtectedRoute user={user}><EditPost /></ProtectedRoute>} />
```

**Sửa `frontend/src/components/Post.js`** — thêm nút Edit:
```jsx
import { Link } from "react-router-dom";
// ...
<Link to={`/editpost/${slug}`}>Edit</Link>
```

---

## Câu 5. Tìm kiếm bài theo title

**Sửa `backend/routes/PostRouter.js`** — thêm route:
```js
// GET /api/search?q=keyword
router.get("/search", async (req, res) => {
  const q = req.query.q || "";
  const posts = await Post.find({ title: { $regex: q, $options: "i" } });
  res.send(posts);
});
```

**Sửa `frontend/src/components/PostLists.js`** — thêm ô search:
```jsx
const [keyword, setKeyword] = useState("");

useEffect(() => {
  const url = keyword
    ? `${API_URL}/api/search?q=${encodeURIComponent(keyword)}`
    : `${API_URL}/api/posts`;
  fetch(url).then(r => r.json()).then(setData);
}, [keyword]);

return (
  <>
    <input placeholder="Search..." value={keyword}
           onChange={(e) => setKeyword(e.target.value)} />
    <ul>{data.map(d => (
      <li key={d.slug}><Link to={`/posts/${d.slug}`}><h3>{d.title}</h3></Link></li>
    ))}</ul>
  </>
);
```

---

## Câu 6. Sắp xếp bài theo title hoặc ngày

**Sửa `backend/routes/PostRouter.js`** — sửa route GET posts:
```js
router.get("/posts", async (req, res) => {
  const sort = req.query.sort || "title";        // title hoac createdAt
  const order = req.query.order === "desc" ? -1 : 1;
  const posts = await Post.find({}).sort({ [sort]: order });
  res.send(posts);
});
```

**Sửa `frontend/src/components/PostLists.js`** — thêm select:
```jsx
const [sort, setSort] = useState("title");

useEffect(() => {
  fetch(`${API_URL}/api/posts?sort=${sort}`).then(r => r.json()).then(setData);
}, [sort]);

return (
  <>
    <select value={sort} onChange={(e) => setSort(e.target.value)}>
      <option value="title">Title</option>
      <option value="createdAt">Date</option>
    </select>
    {/* ...ul... */}
  </>
);
```

---

## Câu 7. Hiển thị tổng số bài viết

**Sửa `frontend/src/components/PostLists.js`:**
```jsx
return (
  <>
    <h3>Total: {data.length} posts</h3>
    <ul>{data.map(d => (
      <li key={d.slug}><Link to={`/posts/${d.slug}`}><h3>{d.title}</h3></Link></li>
    ))}</ul>
  </>
);
```

---

## Câu 8. Validate slug không trùng (thông báo rõ ràng)

Backend đã có `unique: true`. Khi insert trùng sẽ throw error code `11000`.

**Sửa `backend/routes/PostRouter.js`** — sửa route POST:
```js
router.post("/post", async (req, res) => {
  try {
    const post = new Post(req.body);
    await post.save();
    res.send(post);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).send({ message: "Slug da ton tai!" });
    }
    res.status(500).send(error);
  }
});
```

**Sửa `frontend/src/components/NewPost.js`** — hiển thị message từ backend:
```jsx
const onSubmit = async (data) => {
  const res = await fetch(`${API_URL}/api/post`, {
    method: "post",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (res.ok) setNewPost("Post created successfully!");
  else setNewPost(body.message || "Post failed!");
};
```

---

## Câu 9. Đăng ký tài khoản (Register)

**Thêm file mới: `backend/db/userModel.js`**
```js
const mongoose = require("mongoose");
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});
module.exports = mongoose.models.User || mongoose.model("User", UserSchema);
```

**Sửa `backend/routes/AuthRouter.js`** — thêm route register, đọc user từ DB:
```js
const User = require("../db/userModel");

router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = new User({ username, password });
    await user.save();
    res.status(201).send({ message: "Registered" });
  } catch (err) {
    if (err.code === 11000) return res.status(400).send({ message: "Username ton tai" });
    res.status(500).send({ message: "Error" });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username, password });
  if (!user) return res.status(401).send("Invalid credentials");
  jwt.sign({ user: { id: user._id, username } }, secretKey, { expiresIn: "1h" },
    (err, token) => err ? res.status(500).send() : res.json({ token, username }));
});
```

**Thêm file mới: `frontend/src/components/Register.js`**
```jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";

function Register() {
  const [creds, setCreds] = useState({});
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    const res = await fetch(`${API_URL}/api/register`, {
      method: "post",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creds),
    });
    if (res.ok) { alert("Dang ky thanh cong!"); navigate("/login"); }
    else { const body = await res.json(); setMsg(body.message); }
  };

  return (
    <div style={{ padding: 10 }}>
      <h3>Register</h3>
      <input placeholder="Username"
             onChange={(e) => setCreds({ ...creds, username: e.target.value })} /><br />
      <input type="password" placeholder="Password"
             onChange={(e) => setCreds({ ...creds, password: e.target.value })} /><br />
      <button onClick={handleRegister}>Register</button>
      <p style={{ color: "red" }}>{msg}</p>
    </div>
  );
}
export default Register;
```

**Sửa `frontend/src/AppLayout.js`** — thêm link và route:
```jsx
import Register from "./components/Register";
// nav:
{!user && <Link to="/register" style={{ padding: 5 }}> Register </Link>}
// Routes:
<Route path="/register" element={<Register />} />
```

---

## Câu 10. Mã hoá password bằng bcrypt

**Thêm package** trong `backend/package.json` (`dependencies`):
```json
"bcryptjs": "^2.4.3"
```
Rồi chạy `npm install`.

**Sửa `backend/routes/AuthRouter.js`:**
```js
const bcrypt = require("bcryptjs");

router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hashed });
  await user.save();
  res.status(201).send({ message: "Registered" });
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(401).send("Invalid credentials");
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).send("Invalid credentials");
  jwt.sign({ user: { id: user._id, username } }, secretKey, { expiresIn: "1h" },
    (err, token) => err ? res.status(500).send() : res.json({ token, username }));
});
```

---

## Câu 11. Đổi mật khẩu

**Sửa `backend/routes/AuthRouter.js`** — thêm route:
```js
const verifyToken = require("../middleware/verifyToken");

router.post("/change-password", verifyToken, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const user = await User.findById(req.user.id);
  const ok = await bcrypt.compare(oldPassword, user.password);
  if (!ok) return res.status(400).send({ message: "Sai mat khau cu" });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.send({ message: "Doi mat khau thanh cong" });
});
```

**Thêm file mới `frontend/src/components/ChangePassword.js`:**
```jsx
import React, { useState } from "react";
import { API_URL } from "../config";
import { authFetch } from "../auth";

function ChangePassword() {
  const [data, setData] = useState({ oldPassword: "", newPassword: "" });
  const [msg, setMsg] = useState("");

  const submit = async () => {
    const res = await authFetch(`${API_URL}/api/change-password`, {
      method: "post",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await res.json();
    setMsg(body.message);
  };

  return (
    <div style={{ padding: 10 }}>
      <h3>Change Password</h3>
      <input type="password" placeholder="Old"
             onChange={(e) => setData({ ...data, oldPassword: e.target.value })} /><br />
      <input type="password" placeholder="New"
             onChange={(e) => setData({ ...data, newPassword: e.target.value })} /><br />
      <button onClick={submit}>Save</button>
      <p>{msg}</p>
    </div>
  );
}
export default ChangePassword;
```

**Sửa `AppLayout.js`** — thêm route `/change-password` bọc `ProtectedRoute`.

---

## Câu 12. Tự động logout khi token hết hạn

**Sửa `frontend/src/auth.js`** — kiểm tra token expired:
```js
export function isTokenExpired() {
  const token = getToken();
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp * 1000 < Date.now();
  } catch { return true; }
}

export async function authFetch(url, options = {}) {
  const token = getToken();
  if (token && isTokenExpired()) {
    clearToken();
    window.location.href = "/login";
    return;
  }
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const res = await fetch(url, { ...options, headers });
  if (res.status === 403 || res.status === 401) {
    clearToken();
    window.location.href = "/login";
  }
  return res;
}
```

---

## Câu 13. Phân quyền (admin / user)

**Sửa `backend/db/userModel.js`** — thêm field role:
```js
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user" },
});
```

**Sửa `AuthRouter.js`** — đưa role vào token:
```js
jwt.sign({ user: { id: user._id, username, role: user.role } }, secretKey, ...)
```

**Thêm file mới `backend/middleware/checkAdmin.js`:**
```js
function checkAdmin(req, res, next) {
  if (req.user && req.user.role === "admin") return next();
  res.status(403).send("Admin only");
}
module.exports = checkAdmin;
```

**Sửa `backend/routes/PostRouter.js`** — chỉ admin được xoá:
```js
const checkAdmin = require("../middleware/checkAdmin");
router.delete("/post/:slug", verifyToken, checkAdmin, async (req, res) => { /* ... */ });
```

---

## Câu 14. Thêm chức năng Comment

**Thêm file `backend/db/commentModel.js`:**
```js
const mongoose = require("mongoose");
const CommentSchema = new mongoose.Schema({
  postSlug: { type: String, required: true },
  author: { type: String, required: true },
  content: { type: String, required: true },
}, { timestamps: true });
module.exports = mongoose.models.Comment || mongoose.model("Comment", CommentSchema);
```

**Thêm file `backend/routes/CommentRouter.js`:**
```js
const express = require("express");
const Comment = require("../db/commentModel");
const router = express.Router();

router.get("/comments/:slug", async (req, res) => {
  const list = await Comment.find({ postSlug: req.params.slug }).sort({ createdAt: -1 });
  res.send(list);
});

router.post("/comments/:slug", async (req, res) => {
  const c = new Comment({ postSlug: req.params.slug, ...req.body });
  await c.save();
  res.send(c);
});

module.exports = router;
```

**Sửa `backend/index.js`:**
```js
const CommentRouter = require("./routes/CommentRouter");
app.use("/api", CommentRouter);
```

**Sửa `frontend/src/components/Post.js`** — thêm khu comment:
```jsx
const [comments, setComments] = useState([]);
const [newC, setNewC] = useState({ author: "", content: "" });

useEffect(() => {
  fetch(`${API_URL}/api/comments/${slug}`).then(r => r.json()).then(setComments);
}, [slug]);

const addComment = async () => {
  const r = await fetch(`${API_URL}/api/comments/${slug}`, {
    method: "post",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newC),
  });
  if (r.ok) {
    const c = await r.json();
    setComments([c, ...comments]);
    setNewC({ author: "", content: "" });
  }
};

// trong return them:
<h4>Comments</h4>
<input placeholder="Your name" value={newC.author}
       onChange={(e) => setNewC({ ...newC, author: e.target.value })} />
<input placeholder="Comment" value={newC.content}
       onChange={(e) => setNewC({ ...newC, content: e.target.value })} />
<button onClick={addComment}>Send</button>
<ul>{comments.map(c => (
  <li key={c._id}><b>{c.author}:</b> {c.content}</li>
))}</ul>
```

---

## Câu 15. Like bài viết

**Sửa `backend/db/postModel.js`** — thêm field:
```js
likes: { type: Number, default: 0 }
```

**Sửa `backend/routes/PostRouter.js`** — thêm route:
```js
router.post("/post/:slug/like", async (req, res) => {
  const post = await Post.findOneAndUpdate(
    { slug: req.params.slug },
    { $inc: { likes: 1 } },
    { new: true }
  );
  res.send(post);
});
```

**Sửa `frontend/src/components/Post.js`** — thêm nút Like:
```jsx
const like = async () => {
  const r = await fetch(`${API_URL}/api/post/${slug}/like`, { method: "post" });
  if (r.ok) setPost(await r.json());
};
// ... trong return:
<button onClick={like}>❤ {post.likes || 0}</button>
```

---

## Câu 16. Phân trang (Pagination)

**Sửa `backend/routes/PostRouter.js`** — sửa route `/posts`:
```js
router.get("/posts", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;
  const total = await Post.countDocuments();
  const posts = await Post.find({}).skip(skip).limit(limit);
  res.send({ posts, total, page, totalPages: Math.ceil(total / limit) });
});
```

**Sửa `frontend/src/components/PostLists.js`:**
```jsx
const [page, setPage] = useState(1);
const [info, setInfo] = useState({ totalPages: 1 });

useEffect(() => {
  fetch(`${API_URL}/api/posts?page=${page}&limit=5`)
    .then(r => r.json())
    .then((d) => { setData(d.posts); setInfo(d); });
}, [page]);

return (
  <>
    <ul>{data.map(d => <li key={d.slug}><Link to={`/posts/${d.slug}`}>{d.title}</Link></li>)}</ul>
    <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
    <span> Page {page} / {info.totalPages} </span>
    <button disabled={page >= info.totalPages} onClick={() => setPage(page + 1)}>Next</button>
  </>
);
```

---

## Câu 17. Upload ảnh cho bài viết

**Thêm package** vào `backend/package.json`:
```json
"multer": "^1.4.5-lts.1"
```

**Sửa `backend/index.js`** — serve folder uploads:
```js
const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
```

**Thêm route upload trong `PostRouter.js`:**
```js
const multer = require("multer");
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

router.post("/upload", upload.single("image"), (req, res) => {
  res.send({ url: `/uploads/${req.file.filename}` });
});
```

**Thêm field `image` vào `postModel.js`:** `image: String`

**Sửa `frontend/src/components/NewPost.js`** — thêm input file:
```jsx
const [imageUrl, setImageUrl] = useState("");

const handleUpload = async (e) => {
  const file = e.target.files[0];
  const fd = new FormData();
  fd.append("image", file);
  const r = await fetch(`${API_URL}/api/upload`, { method: "post", body: fd });
  const data = await r.json();
  setImageUrl(data.url);
};

// trong submit, them image: API_URL + imageUrl vao body
// trong form:
<input type="file" onChange={handleUpload} />
{imageUrl && <img src={API_URL + imageUrl} alt="" width="100" />}
```

---

## Câu 18. Lưu user vào localStorage để không mất khi reload

**Sửa `frontend/src/auth.js`** — thêm helper user:
```js
export const saveUser = (u) => localStorage.setItem("user", JSON.stringify(u));
export const getUser = () => JSON.parse(localStorage.getItem("user") || "null");
export const clearUser = () => localStorage.removeItem("user");
```

**Sửa `frontend/src/AppLayout.js`:**
```jsx
import { clearToken, clearUser, getUser, saveUser } from "./auth";

const [user, setUser] = useState(getUser());

const handleLogin = (u) => { saveUser(u); setUser(u); };

function logOut() {
  clearToken(); clearUser(); setUser(null); navigate("/");
}

// truyen handleLogin vao <Login onLogin={handleLogin} />
```

---

## Câu 19. Tags cho bài viết

**Sửa `postModel.js`** — thêm field:
```js
tags: { type: [String], default: [] }
```

**Sửa `NewPost.js`** — input nhập tags ngăn cách dấu phẩy:
```jsx
<input {...register("tags")} placeholder="tag1, tag2, tag3" /><br />
// trong onSubmit, truoc khi fetch:
data.tags = (data.tags || "").split(",").map(t => t.trim()).filter(Boolean);
```

**Sửa `Post.js`** — hiển thị:
```jsx
{post.tags?.map(t => (
  <span key={t} style={{ background: "#eee", padding: "2px 6px", margin: 2 }}>{t}</span>
))}
```

**Thêm route filter theo tag trong `PostRouter.js`:**
```js
router.get("/tag/:tag", async (req, res) => {
  const posts = await Post.find({ tags: req.params.tag });
  res.send(posts);
});
```

---

## Câu 20. Render description dạng Markdown

**Thêm package** vào `frontend/package.json` (`dependencies`):
```json
"react-markdown": "^9.0.1"
```
Rồi `npm install`.

**Sửa `frontend/src/components/Post.js`:**
```jsx
import ReactMarkdown from "react-markdown";

return (
  <div style={{ padding: 20 }}>
    <h3>{post.title}</h3>
    <ReactMarkdown>{post.description}</ReactMarkdown>
  </div>
);
```

Khi nhập description với cú pháp Markdown (`**bold**`, `# heading`, `[link](url)`), sẽ tự render đẹp.

---

## Quy tắc chung khi sửa code

1. **Thêm field DB** → sửa schema (`postModel.js` hoặc tạo model mới) → sửa route → sửa form frontend → sửa view frontend.
2. **Thêm route mới** → khai báo trong file router (`PostRouter.js`, `AuthRouter.js`) hoặc tạo router mới rồi `app.use("/api", ...)` trong `index.js`.
3. **Thêm trang frontend** → tạo component trong `components/` → import + `<Route>` trong `AppLayout.js` → thêm `<Link>` ở `<nav>`.
4. **Bảo vệ route frontend** → bọc bằng `<ProtectedRoute user={user}>`.
5. **Bảo vệ route backend** → thêm middleware `verifyToken` trước handler.
6. **Cài package mới** → thêm vào `dependencies` trong `package.json` rồi `npm install`.

---

## Checklist trước khi nộp bài

- [ ] Backend chạy không lỗi (`npm start`)
- [ ] Frontend chạy không lỗi
- [ ] CRUD đầy đủ với chức năng yêu cầu
- [ ] Có validate input (`required`)
- [ ] Có thông báo lỗi/thành công cho người dùng
- [ ] Đã test trên trình duyệt (golden path + edge case)
- [ ] Reset MongoDB & seed lại để demo dữ liệu sạch
