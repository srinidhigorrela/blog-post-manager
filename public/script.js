// ================= SIGNUP =================
function signup() {
    let user = signupUser.value;
    let email = signupEmail.value;
    let pass = signupPass.value;

    if (!user || !email || !pass) {
        alert("Fill all fields");
        return;
    }

    fetch("http://localhost:3000/signup", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ user, email, pass })
    })
    .then(res => res.json())
    .then(() => alert("Signup Successful ✅"));
}

// ================= LOGIN =================
function login() {
    let userInput = loginUser.value;
    let passInput = loginPass.value;

    fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ user: userInput, pass: passInput })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            localStorage.setItem("loggedInUser", data.user.username);
            window.location.href = "dashboard.html";
        } else {
            alert("Invalid Credentials ❌");
        }
    });
}
// ================= LOGOUT =================
function logout() {
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("loggedInEmail");
    window.location.href = "/index.html";
}

// ================= SWITCH FORMS =================
function showLogin() {
    document.getElementById("signupForm").style.display = "none";
    document.getElementById("loginForm").style.display = "block";
    document.getElementById("formTitle").innerText = "Login";
}

function showSignup() {
    document.getElementById("signupForm").style.display = "block";
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("formTitle").innerText = "Signup";
}

// ================= ADD POST =================
function addPost() {

    let title = document.getElementById("title").value;
    let category = document.getElementById("category").value;
    let content = document.getElementById("content").value;
    let imageInput = document.getElementById("imageInput");

    let currentUser = localStorage.getItem("loggedInUser");

    if (!title || !category || !content) {
        alert("Fill all fields");
        return;
    }

    function sendPost(imageData = "") {

        let newPost = {
            title,
            category,
            content,
            image: imageData,
            user: currentUser,
            likes: 0,
            comments: [],
            date: new Date().toLocaleString()
        };

        fetch("http://localhost:3000/addPost", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newPost)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                alert("Blog Created Successfully ✅");
            }
        });
    }

    // 🔥 👉 ADD THIS PART HERE (IMPORTANT)

    let file = imageInput.files[0];

    if (file) {

        if (file.size > 1000000) { // 1MB limit
            alert("Image too large ❌ (max 1MB)");
            return;
        }

        let reader = new FileReader();

        reader.onload = function () {
            sendPost(reader.result);
        };

        reader.readAsDataURL(file);

    } else {
        sendPost();
    }
}
// ================= LOAD POSTS =================
function loadPosts(type) {

    fetch("http://localhost:3000/getPosts")
    .then(res => res.json())
    .then(posts => {

        let currentUser = localStorage.getItem("loggedInUser");

        // ================= EDIT =================
        if (type === "edit") {

            let div = document.getElementById("editPosts");
            div.innerHTML = "";

            posts.forEach((p, i) => {

                if (p.user === currentUser) {

                    div.innerHTML += `
                    <div class="blog-card">

                        <div class="blog-image">
                            <img src="${p.image || 'https://source.unsplash.com/400x250/?blog'}">
                        </div>

                        <div class="blog-content">

                            <input type="text" id="title${i}" value="${p.title}">

                            <textarea id="content${i}">${p.content}</textarea>

                            <input type="text" id="category${i}" value="${p.category || ''}">

                            <div class="button-row">
                                <button onclick="updatePost('${p._id}', ${i})">Save</button>
                                <button onclick="deletePost('${p._id}')">Delete</button>
                            </div>

                        </div>

                    </div>`;
                }

            });
        }

        // ================= VIEW =================
        if (type === "view") {

            let div = document.getElementById("viewPosts");
            div.innerHTML = "";

            posts.forEach((p, i) => {

                div.innerHTML += `
                <div class="blog-card">

                    <div class="blog-image">
                        <img src="${p.image || 'https://source.unsplash.com/400x250/?blog'}">
                    </div>

                    <div class="blog-content">

                        <span class="category">${p.category || "General"}</span>

                        <h3>${p.title}</h3>

                        <p id="para${i}">${p.content.substring(0,120)}...</p>

                        <a href="javascript:void(0)" onclick="readMore(${i}, ${JSON.stringify(p).replace(/"/g, '&quot;')})">
                            Continue Reading
                        </a>

                        <div class="button-row">
                            ❤️ ${p.likes}

                            <button onclick="likePost('${p._id}')">Like</button>
                            <button onclick="commentPost('${p._id}')">Comment</button>
                        </div>

                    </div>

                </div>`;
            });
        }

    });
}
// ================= UPDATE POST =================
function updatePost(id, i) {

    let newTitle = document.getElementById("title" + i).value;
    let newContent = document.getElementById("content" + i).value;
    let newCategory = document.getElementById("category" + i).value;

    fetch("http://localhost:3000/updatePost", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            id,
            title: newTitle,
            content: newContent,
            category: newCategory
        })
    })
    .then(() => {
        alert("Updated Successfully ✅");
        loadPosts("edit");
    });
}

// ================= UPDATE IMAGE =================
function updateImage(event, i) {
    let file = event.target.files[0];
    let reader = new FileReader();

    reader.onload = function () {
        let posts = JSON.parse(localStorage.getItem("posts"));
        posts[i].image = reader.result;
        localStorage.setItem("posts", JSON.stringify(posts));
        loadPosts("edit");
    };

    if (file) reader.readAsDataURL(file);
}

// ================= DELETE =================
function deletePost(id) {

    fetch("http://localhost:3000/deletePost", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ id })
    })
    .then(() => loadPosts("edit"));
}

// ================= LIKE =================
function likePost(id) {

    fetch("http://localhost:3000/likePost", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ id })
    })
    .then(() => loadPosts("view"));
}

// ================= COMMENT =================
function commentPost(id) {

    let c = prompt("Enter comment");
    if (!c) return;

    fetch("http://localhost:3000/commentPost", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ id, comment: c })
    })
    .then(() => {
        alert("Comment added!");
        loadPosts("view");
    });
}

function filterCategory(cat) {

    fetch("http://localhost:3000/getPosts")
    .then(res => res.json())
    .then(posts => {

        showSection("view");

        let div = document.getElementById("viewPosts");
        div.innerHTML = "";

        let found = false;

        posts.forEach((p, i) => {

            if ((p.category || "").toLowerCase().trim() === cat.toLowerCase().trim()) {

                found = true;

                div.innerHTML += `
                <div class="blog-card">

                    <div class="blog-content">

                        <span class="category">${p.category || "General"}</span>

                        <h3>${p.title}</h3>

                        <p id="para${i}">${p.content.substring(0,120)}...</p>

                        <a href="javascript:void(0)" onclick="readMore(${i}, ${JSON.stringify(p).replace(/"/g, '&quot;')})">
                            Continue Reading
                        </a>

                        ❤️ ${p.likes}

                        <button onclick="likePost('${p._id}')">Like</button>
                        <button onclick="commentPost('${p._id}')">Comment</button>

                    </div>

                </div>`;
            }

        });

        if (!found) {
            div.innerHTML = `<h3>No blogs found 😔</h3>`;
        }

    });
}
function readMore(i, post) {

    let para = document.getElementById("para" + i);
    let link = para.nextElementSibling;

    if (link.innerText === "Continue Reading") {
        para.innerText = post.content;
        link.innerText = "Show Less";
    } else {
        para.innerText = post.content.substring(0,120) + "...";
        link.innerText = "Continue Reading";
    }
}

// ================= NAVIGATION =================
function showSection(sec) {

    ["home","create","edit","view"].forEach(s => {
        let el = document.getElementById(s);
        if (el) el.style.display = "none";
    });

    let active = document.getElementById(sec);
    if (active) active.style.display = "block";

    // 🔥 Always refresh from DB
    if (sec === "edit") {
        loadPosts("edit");
    }

    if (sec === "view") {
        loadPosts("view");
    }
}

// ================= INIT =================
window.onload = function () {

    let user = localStorage.getItem("loggedInUser");
    let email = localStorage.getItem("loggedInEmail");

    // If not logged in → redirect
    if (!user) {
        window.location.href = "index.html";
        return;
    }

    if (document.getElementById("navUser"))
        document.getElementById("navUser").innerText = user;

    if (document.getElementById("username"))
        document.getElementById("username").innerText = user;

    if (document.getElementById("useremail"))
        document.getElementById("useremail").innerText = email || "Not set";

    showSection("home");
};