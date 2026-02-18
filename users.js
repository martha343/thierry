const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./dbConnect");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { full_name, username, email, password } = req.body;

  if (!full_name || !username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const query =
      "INSERT INTO users (full_name, username, email, password) VALUES (?, ?, ?, ?)";

    db.execute(
      query,
      [full_name, username, email, hashedPassword],
      (err, result) => {
        if (err) {
          console.log("Error occurred:", err);
          return res.status(500).json({ message: "Database error" });
        }

        res.status(201).json({
          message: "User created successfully"
        });
      }
    );
  } catch (error) {
    console.log("Server error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const query = "SELECT * FROM users WHERE email = ?";

  db.execute(query, [email], async (err, results) => {
    if (err) {
      console.log("Database error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      "schoolsecret",
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token
    });
  });
});

module.exports = router;