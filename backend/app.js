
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
app.get("/api/tasks", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM tasks ORDER BY id DESC"
        );

        res.json(result.rows);

    } catch (err) {
        console.log(err.message);

        res.status(500).json({
            message: "Error fetching tasks"
        });
    }
});

// Add new task
app.post("/api/tasks", async (req, res) => {
    const { title } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Task title is required"
        });
    }

    if (title.trim().length > 38) {
        return res.status(400).json({
            message: "Task title cannot exceed 38 characters"
        });
    }

    try {
        const result = await db.query(
            "INSERT INTO tasks (title) VALUES ($1) RETURNING *",
            [title.trim()]
        );

        res.status(201).json({
            message: "Task added successfully",
            ...result.rows[0]
        });

    } catch (err) {
        console.log(err.message);

        res.status(500).json({
            message: "Error adding task"
        });
    }
});

// Update task status
app.patch("/api/tasks/:id", async (req, res) => {
    const { id } = req.params;
    const { completed } = req.body;

    try {
        const result = await db.query(
            "UPDATE tasks SET completed = $1 WHERE id = $2 RETURNING *",
            [completed, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task status updated successfully",
            ...result.rows[0]
        });

    } catch (err) {
        console.log(err.message);

        res.status(500).json({
            message: "Error updating task"
        });
    }
});

// Delete task
app.delete("/api/tasks/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const result = await db.query(
            "DELETE FROM tasks WHERE id = $1 RETURNING id",
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully"
        });

    } catch (err) {
        console.log(err.message);

        res.status(500).json({
            message: "Error deleting task"
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
