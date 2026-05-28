const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

// ================= MIDDLEWARE =================

// 🔥 MUST BE FIRST
app.use(cors());

// 🔥 INCREASE LIMIT (important)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// STATIC FILES
app.use(express.static(path.join(__dirname, "public")));


// ================= DB CONNECTION =================

mongoose.connect("mongodb+srv://srinidhigorrela44_db_user:jOrm6skLOmdjlGxr@cluster0.piroqsf.mongodb.net/blogApp")
.then(() => console.log("MongoDB Atlas Connected ✅"))
.catch(err => console.log("DB ERROR:", err));


// ================= SCHEMA =================

const User = mongoose.model("User", {
    username: String,
    email: String,
    password: String
});

const Post = mongoose.model("Post", {
    title: String,
    content: String,
    category: String,
    image: String,
    user: String,
    likes: { type: Number, default: 0 },
    comments: { type: Array, default: [] },
    date: String
});


// ================= ROUTES =================

// SIGNUP
app.post("/signup", async (req, res) => {
    try {
        const { user, email, pass } = req.body;

        await User.create({
            username: user,
            email,
            password: pass
        });

        res.json({ success: true });

    } catch (err) {
        console.error(err);
        res.json({ success: false });
    }
});

// LOGIN
app.post("/login", async (req, res) => {
    try {
        const { user, pass } = req.body;

        let found = await User.findOne({
            username: user,
            password: pass
        });

        if (found) res.json({ success: true, user: found });
        else res.json({ success: false });

    } catch (err) {
        console.error(err);
        res.json({ success: false });
    }
});

// ADD POST
app.post("/addPost", async (req, res) => {
    try {
        console.log("DATA RECEIVED");

        await Post.create(req.body);

        console.log("DATA SAVED");

        res.json({ success: true });

    } catch (err) {
        console.error("ERROR:", err);
        res.status(500).json({ success: false });
    }
});

// GET POSTS
app.get("/getPosts", async (req, res) => {
    try {
        let posts = await Post.find();
        res.json(posts);
    } catch (err) {
        console.error(err);
        res.json([]);
    }
});

// LIKE
app.post("/likePost", async (req, res) => {
    await Post.findByIdAndUpdate(req.body.id, {
        $inc: { likes: 1 }
    });
    res.json({ success: true });
});

// DELETE
app.post("/deletePost", async (req, res) => {
    await Post.findByIdAndDelete(req.body.id);
    res.json({ success: true });
});

// COMMENT
app.post("/commentPost", async (req, res) => {
    const { id, comment } = req.body;

    await Post.findByIdAndUpdate(id, {
        $push: { comments: comment }
    });

    res.json({ success: true });
});

// UPDATE
app.post("/updatePost", async (req, res) => {
    const { id, title, content, category } = req.body;

    await Post.findByIdAndUpdate(id, {
        title,
        content,
        category
    });

    res.json({ success: true });
});


// ================= START =================

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT} 🚀`);
});