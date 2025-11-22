const API_URL = "http://localhost:8080/tasks";

document.addEventListener("DOMContentLoaded", () => {
    loadTasks();

    const addBtn = document.getElementById("addBtn");
    const input = document.getElementById("taskInput");

    // Disable add button initially if input empty
    addBtn.disabled = !input.value.trim();

    input.addEventListener("input", () => {
        addBtn.disabled = !input.value.trim();
    });

    addBtn.addEventListener("click", createTask);
});

async function loadTasks() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(`Failed to load tasks: ${res.status}`);
        const tasks = await res.json();
        renderTasks(tasks);
    } catch (err) {
        console.error(err);
        alert("Error loading tasks. See console for details.");
    }
}
function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    };
    document.getElementById("datetime").textContent = now.toLocaleString("en-US", options);
}

setInterval(updateDateTime, 1000); // update every second
updateDateTime(); // initial load

function renderTasks(tasks) {
    const list = document.getElementById("taskList");
    list.innerHTML = "";

    tasks.forEach((task) => {
        const li = document.createElement("li");
        li.className = task.completed ? "completed" : "";

        const title = document.createElement("span");
        title.textContent = task.title;

        const actions = document.createElement("div");
        actions.className = "actions";

        // Toggle complete
        const completeBtn = document.createElement("button");
        completeBtn.textContent = "✔";
        completeBtn.onclick = () => toggleComplete(task);

        // Edit
        const editBtn = document.createElement("button");
        editBtn.textContent = "✎";
        editBtn.onclick = () => editTask(task);

        // Delete
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🗑";
        deleteBtn.onclick = () => deleteTask(task.id);

        actions.appendChild(completeBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(title);
        li.appendChild(actions);

        list.appendChild(li);
    });
}

async function createTask() {
    const input = document.getElementById("taskInput");
    const title = input.value.trim();
    if (!title) return;

    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, completed: false }),
        });
        if (!res.ok) throw new Error(`Failed to create task: ${res.status}`);
        input.value = "";
        document.getElementById("addBtn").disabled = true;
        loadTasks();
    } catch (err) {
        console.error(err);
        alert("Error creating task. See console for details.");
    }
}

async function toggleComplete(task) {
    try {
        const res = await fetch(`${API_URL}/${task.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title: task.title,
                completed: !task.completed,
            }),
        });
        if (!res.ok) throw new Error(`Failed to toggle task: ${res.status}`);
        loadTasks();
    } catch (err) {
        console.error(err);
        alert("Error updating task. See console for details.");
    }
}

async function editTask(task) {
    const newTitle = prompt("Edit task:", task.title);
    if (newTitle === null) return;

    try {
        const res = await fetch(`${API_URL}/${task.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title: newTitle,
                completed: task.completed,
            }),
        });
        if (!res.ok) throw new Error(`Failed to edit task: ${res.status}`);
        loadTasks();
    } catch (err) {
        console.error(err);
        alert("Error editing task. See console for details.");
    }
}

async function deleteTask(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error(`Failed to delete task: ${res.status}`);
        loadTasks();
    } catch (err) {
        console.error(err);
        alert("Error deleting task. See console for details.");
    }
}
