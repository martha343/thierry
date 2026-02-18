const express = require("express");
const mysql = require("mysql2");

const app = express();
app.use(express.json());

/* MySQL connection */
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "tvet"
});

/* Connect to database */
db.connect((err) => {
  if (err) {
    console.log("Database connection failed");
    return;
  }
  console.log("Connected to MySQL database");
});

/* POST: Register Student */
app.post("/students", (req, res) => {
  const { full_name, email } = req.body;

  const sql = "INSERT INTO Students (full_name, email) VALUES (?, ?)";
  db.query(sql, [full_name, email], (err) => {
    if (err) {
      res.status(500).json({ message: "Error adding student" });
      return;
    }
    res.json({ message: "Student registered successfully" });
  });
});

/* GET: List Students */
app.get("/students", (req, res) => {
  db.query("SELECT * FROM Students", (err, results) => {
    if (err) {
      res.status(500).json({ message: "Error fetching students" });
      return;
    }
    res.json(results);
  });
});

/* POST: Add Course */
app.post("/courses", (req, res) => {
  const { course_name, description } = req.body;

  const sql = "INSERT INTO Courses (course_name, description) VALUES (?, ?)";
  db.query(sql, [course_name, description], (err) => {
    if (err) {
      res.status(500).json({ message: "Error adding course" });
      return;
    }
    res.json({ message: "Course added successfully" });
  });
});

/* GET: List Courses */
app.get("/courses", (req, res) => {
  db.query("SELECT * FROM Courses", (err, results) => {
    if (err) {
      res.status(500).json({ message: "Error fetching courses" });
      return;
    }
    res.json(results);
  });
});

/* POST: Enroll Student */
app.post("/enrollments", (req, res) => {
  const { student_id, course_id } = req.body;

  const sql =
    "INSERT INTO Enrollments (student_id, course_id, enrollment_date) VALUES (?, ?, CURDATE())";

  db.query(sql, [student_id, course_id], (err) => {
    if (err) {
      res.status(500).json({ message: "Enrollment failed" });
      return;
    }
    res.json({ message: "Student enrolled successfully" });
  });
});

/* GET: View Enrollments */
app.get("/enrollments", (req, res) => {
  const sql = `
    SELECT e.enrollment_id, s.full_name, c.course_name, e.enrollment_date
    FROM Enrollments e
    JOIN Students s ON e.student_id = s.student_id
    JOIN Courses c ON e.course_id = c.course_id
  `;

  db.query(sql, (err, results) => {
    if (err) {
      res.status(500).json({ message: "Error fetching enrollments" });
      return;
    }
    res.json(results);
  });
});

/* Start server */
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
