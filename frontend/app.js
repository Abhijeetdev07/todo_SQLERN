
const API_URL = "https://todo-backend-96pm.onrender.com/api/tasks";

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

// Get all tasks
async function getTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const tasks = await response.json();

        displayTasks(tasks);

    } catch (error) {
        console.log("Error fetching tasks:", error);
    }
}


// Display tasks
function displayTasks(tasks) {
    taskList.innerHTML = "";

    tasks.forEach((task) => {
        const li = document.createElement("li");

        // Task title
        const span = document.createElement("span");
        span.textContent = task.title;

        // PostgreSQL returns true / false
        if (task.completed === true) {
            span.style.textDecoration = "line-through";
            span.style.color = "gray";
        }

        // Toggle completed status
        span.addEventListener("click", () => {
            updateTask(task.id, task.completed);
        });

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteTask(task.id, deleteBtn);
        });

        li.appendChild(span);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });
}


// Update task status
async function updateTask(id, completed) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                completed: !completed
            })
        });

        if (!response.ok) {
            throw new Error("Failed to update task");
        }

        await getTasks();

    } catch (error) {
        console.log("Error updating task:", error);
    }
}


// Delete task
async function deleteTask(id, deleteBtn) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
        return;
    }

    deleteBtn.disabled = true;
    deleteBtn.textContent = "Deleting...";

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        await getTasks();

    } catch (error) {
        console.log("Error deleting task:", error);

    } finally {
        deleteBtn.disabled = false;
        deleteBtn.textContent = "Delete";
    }
}


// Add new task
async function addTask() {
    const title = taskInput.value.trim();

    if (!title) {
        alert("Please enter a task");
        return;
    }

    if (title.length >= 40) {
        alert("Task title cannot exceed 40 characters.");
        return;
    }

    addBtn.disabled = true;
    addBtn.textContent = "Adding...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        taskInput.value = "";

        await getTasks();

    } catch (error) {
        console.log("Error adding task:", error);

    } finally {
        addBtn.disabled = false;
        addBtn.textContent = "Add";
    }
}


// Add button click event
addBtn.addEventListener("click", addTask);


// Load tasks when page opens
getTasks();
