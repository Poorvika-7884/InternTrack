
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Application status options
const STATUSES = ["Applied", "Interview", "Selected", "Rejected"];

// User database schema
const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: { type: String, required: true },

  phone: { type: String, default: "", maxlength: 15 },
  college: { type: String, default: "", maxlength: 150 },
  degree: { type: String, default: "", maxlength: 100 },
  graduationYear: { type: String, default: "" }

}, { timestamps: true });

// Internship application database schema
const applicationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },

  company: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },

  role: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },

  status: {
    type: String,
    enum: STATUSES,
    default: "Applied"
  },

  date: {
    type: String,
    default: () => new Date().toISOString().slice(0, 10)
  },

  location: {
    type: String,
    default: "",
    maxlength: 120
  },

  workMode: {
    type: String,
    enum: ["Onsite", "Offline", "Hybrid", "Remote", ""],
    default: "Onsite"
  },

  stipend: { type: String, default: "", maxlength: 50 },
  deadline: { type: String, default: "" },
  interviewDate: { type: String, default: "" },
  jobUrl: { type: String, default: "", maxlength: 500 },
  recruiter: { type: String, default: "", maxlength: 120 },
  description: { type: String, default: "", maxlength: 3000 },
  notes: { type: String, default: "", maxlength: 2000 }

}, { timestamps: true });

const User = mongoose.model("User", userSchema);
const Application = mongoose.model("Application", applicationSchema);

// Import previous JSON data when MongoDB collections are empty
async function migrateOldData() {
  const usersFile = path.join(__dirname, "users.json");
  const applicationsFile = path.join(__dirname, "applications.json");

  if (await User.countDocuments() === 0 && fs.existsSync(usersFile)) {
    const users = JSON.parse(fs.readFileSync(usersFile, "utf8"));

    if (Array.isArray(users) && users.length > 0) {
      await User.insertMany(users);
      console.log("Old users imported into MongoDB");
    }
  }

  if (
    await Application.countDocuments() === 0 &&
    fs.existsSync(applicationsFile)
  ) {
    const applications = JSON.parse(
      fs.readFileSync(applicationsFile, "utf8")
    );

    const validApplications = Array.isArray(applications)
      ? applications.filter(
          item => item.userId && item.company && item.role
        )
      : [];

    if (validApplications.length > 0) {
      await Application.insertMany(validApplications);
      console.log("Old applications imported into MongoDB");
    }

    console.log(
      `${applications.length - validApplications.length} old applications skipped`
    );
  }
}

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (name.trim().length > 80) {
      return res.status(400).json({
        message: "Name cannot exceed 80 characters"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email"
      });
    }

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      id: randomUUID(),
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword
    });

    res.status(201).json({
      message: "Registration successful"
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    res.status(error.code === 11000 ? 409 : 500).json({
      message: error.code === 11000
        ? "Email already registered"
        : "Registration failed"
    });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Login failed" });
  }
});

// Authentication middleware
function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Please log in"
    });
  }

  try {
    const token = header.split(" ")[1];

    req.user = jwt.verify(token, process.env.JWT_SECRET);

    next();
  } catch {
    res.status(401).json({
      message: "Invalid or expired login session"
    });
  }
}

// Get logged-in user profile
app.get("/api/profile", authenticate, async (req, res) => {
  try {
    const user = await User.findOne({ id: req.user.id })
      .select("id name email phone college degree graduationYear");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json(user);

  } catch (error) {
    console.error("Profile error:", error.message);

    res.status(500).json({
      message: "Failed to load profile"
    });
  }
});

// Update profile
app.put("/api/profile", authenticate, async (req, res) => {
  try {
    const { name, phone, college, degree, graduationYear } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Name is required"
      });
    }

    if (name.trim().length > 80) {
      return res.status(400).json({
        message: "Name cannot exceed 80 characters"
      });
    }

    const updates = {
      name: name.trim(),
      phone: typeof phone === "string" ? phone.trim() : "",
      college: typeof college === "string" ? college.trim() : "",
      degree: typeof degree === "string" ? degree.trim() : "",
      graduationYear: typeof graduationYear === "string"
        ? graduationYear.trim()
        : ""
    };

    if (updates.phone && !/^[0-9+\-\s()]{7,15}$/.test(updates.phone)) {
      return res.status(400).json({
        message: "Please enter a valid phone number"
      });
    }

    const user = await User.findOneAndUpdate(
      { id: req.user.id },
      updates,
      { new: true, runValidators: true }
    ).select("id name email phone college degree graduationYear");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      message: "Profile updated successfully",
      user
    });

  } catch (error) {
    console.error("Update profile error:", error.message);

    res.status(500).json({
      message: "Failed to update profile"
    });
  }
});

// ADD APPLICATION
app.post("/api/applications", authenticate, async (req, res) => {
  try {
    const {
      company, role, status, date, location, workMode,
      stipend, deadline, interviewDate, jobUrl,
      recruiter, description, notes
    } = req.body;

    if (
      typeof company !== "string" ||
      typeof role !== "string" ||
      !company.trim() ||
      !role.trim()
    ) {
      return res.status(400).json({
        message: "Company and role are required"
      });
    }

    if (company.length > 120 || role.length > 120) {
      return res.status(400).json({
        message: "Company and role must be within 120 characters"
      });
    }

    const newApplication = await Application.create({
      id: randomUUID(),
      userId: req.user.id,
      company: company.trim(),
      role: role.trim(),
      status: status || "Applied",
      date: date || new Date().toISOString().slice(0, 10),
      location: location || "",
      workMode: workMode || "Onsite",
      stipend: stipend || "",
      deadline: deadline || "",
      interviewDate: interviewDate || "",
      jobUrl: jobUrl || "",
      recruiter: recruiter || "",
      description: description || "",
      notes: notes || ""
    });

    res.status(201).json(newApplication);

  } catch (error) {
    console.error("Add application error:", error);

    res.status(400).json({
      message: error.message || "Could not add application."
    });
  }
});

// GET ALL APPLICATIONS
app.get("/api/applications", authenticate, async (req, res) => {
  try {
    const applications = await Application.find({
      userId: req.user.id
    }).sort({ createdAt: -1 });

    res.json(applications);

  } catch (error) {
    console.error("Get applications error:", error.message);

    res.status(500).json({
      message: "Failed to load applications"
    });
  }
});

// UPDATE APPLICATION
app.put("/api/applications/:id", authenticate, async (req, res) => {
  try {
    const allowedFields = [
      "company", "role", "status", "date", "location",
      "workMode", "stipend", "deadline", "interviewDate",
      "jobUrl", "recruiter", "description", "notes"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.company !== undefined &&
      (typeof updates.company !== "string" || !updates.company.trim())
    ) {
      return res.status(400).json({
        message: "Company name cannot be empty"
      });
    }

    if (
      updates.role !== undefined &&
      (typeof updates.role !== "string" || !updates.role.trim())
    ) {
      return res.status(400).json({
        message: "Role cannot be empty"
      });
    }

    if (updates.company) updates.company = updates.company.trim();
    if (updates.role) updates.role = updates.role.trim();

    const updatedApplication = await Application.findOneAndUpdate(
      {
        id: req.params.id,
        userId: req.user.id
      },
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedApplication) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.json(updatedApplication);

  } catch (error) {
    console.error("Update application error:", error.message);

    res.status(400).json({
      message: error.message || "Could not update application."
    });
  }
});

// DELETE APPLICATION
app.delete("/api/applications/:id", authenticate, async (req, res) => {
  try {
    const deletedApplication = await Application.findOneAndDelete({
      id: req.params.id,
      userId: req.user.id
    });

    if (!deletedApplication) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.json({
      message: "Application deleted successfully"
    });

  } catch (error) {
    console.error("Delete application error:", error.message);

    res.status(500).json({
      message: "Failed to delete application"
    });
  }
});

// Health check
app.get("/", (req, res) => {
  res.send("InternTrack Backend is Running!");
});

// Start server
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
      throw new Error("MONGODB_URI or JWT_SECRET is missing in .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully!");

    await migrateOldData();

    app.listen(PORT, () => {
      console.log(`InternTrack Backend running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
