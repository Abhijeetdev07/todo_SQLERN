const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Todo App Backend is Running!");
});

// Get all tasks
app.get("/api/tasks", (req, res) => {
    const sql = "SELECT * FROM tasks ORDER BY id DESC";

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching tasks"
            });
        }

        res.json(results);
    });
});

// Add new task
app.post("/api/tasks", (req, res) => {
    const { title } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Task title is required"
        });
    }

    const sql = "INSERT INTO tasks (title) VALUES (?)";

    db.query(sql, [title.trim()], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error adding task"
            });
        }

        res.status(201).json({
            message: "Task added successfully",
            id: result.insertId,
            title: title.trim(),
            completed: 0
        });
    });
});




// Update task status
app.patch("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    const { completed } = req.body;

    const sql = "UPDATE tasks SET completed = ? WHERE id = ?";

    db.query(sql, [completed, id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error updating task"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task status updated successfully",
            id: Number(id),
            completed
        });
    });
});



// Delete task
app.delete("/api/tasks/:id", (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM tasks WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error deleting task"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully"
        });
    });
});




// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
