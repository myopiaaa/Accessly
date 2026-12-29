
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const session = require("express-session");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: false
    }
}));

app.use(express.static(__dirname));

const userSchema = new mongoose.Schema({
    student_id: {
        type: String,
        required: true,
        unique: true
    },
    full_name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    course: {
        type: String,
        required: true
    },
    section: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    }
});

const User = mongoose.model("User", userSchema, "users");

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/signin.html");
});

app.post("/signup", async (req, res) => {
    try {
        const {
            student_id,
            full_name,
            email,
            course,
            section,
            password,
            confirm_password
        } = req.body;

        if (!student_id || !full_name || !email ||
            !course || !section || !password || !confirm_password) {
            return res.status(400).send("Please complete all fields.");
        }

        if (password !== confirm_password) {
            return res.status(400).send("Passwords do not match.");
        }

        if (password.length < 8) {
            return res.status(400).send("Password must be at least 8 characters.");
        }

        const existingUser = await User.findOne({
            $or: [
                { student_id: student_id },
                { email: email.toLowerCase() }
            ]
        });

        if (existingUser) {
            return res.status(409).send("Student ID or email already registered.");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            student_id,
            full_name,
            email: email.toLowerCase(),
            course,
            section,
            password: hashedPassword
        });

        res.redirect("/signin.html?registered=1");

    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).send("Something went wrong during registration.");
    }
});


app.post("/signin", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).send("Please enter your login credentials.");
        }

        const user = await User.findOne({
            $or: [
                { email: email.toLowerCase() },
                { student_id: email }
            ]
        });

        console.log("Account found:", !!user);

        if (!user) {
            return res.status(401).send("Invalid email, student ID, or password.");
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        console.log("Password matches:", passwordMatch);

        if (!passwordMatch) {
            return res.status(401).send("Invalid email, student ID, or password.");
        }

        req.session.userId = user._id;

        req.session.save((error) => {
            if (error) {
                console.error("Session save error:", error);
                return res.status(500).send("Unable to save login session.");
            }

            res.redirect("/student.html");
        });

    } catch (error) {
        console.error("Sign-in error:", error);
        res.status(500).send("Something went wrong during sign-in.");
    }
});

// GET STUDENT PROFILE
app.get("/profile", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please log in first."
            });
        }

        const user = await User.findById(req.session.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "Student account not found."
            });
        }

        res.json(user);

    } catch (error) {
        console.error("Profile loading error:", error);

        res.status(500).json({
            message: "Unable to load profile."
        });
    }
});


// UPDATE STUDENT PROFILE
app.put("/profile", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please log in first."
            });
        }

        const { course, section } = req.body;

        if (!course || !section) {
            return res.status(400).json({
                message: "Please complete all fields."
            });
        }

        const user = await User.findById(req.session.userId);

        if (!user) {
            return res.status(404).json({
                message: "Student account not found."
            });
        }

        user.course = course.trim();
        user.section = section.trim();

        await user.save();

        res.json({
            message: "Profile updated successfully!"
        });

    } catch (error) {
        console.error("Profile update error:", error);

        res.status(500).json({
            message: "Unable to update profile."
        });
    }
});


// LOG OUT
app.get("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).send("Unable to log out.");
        }

        res.clearCookie("connect.sid");
        res.redirect("/signin.html");
    });
});

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB Atlas!");

        app.listen(PORT, () => {
            console.log(`Accessly server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error);
    });
