const taskInput = document.getElementById("taskInput");
const deadlineInput = document.getElementById("deadlineInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-buttons button");
const toggleThemeBtn = document.getElementById("toggleTheme");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

renderTasks();

// adding task
addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTask();
});

function addTask() {
  const text = taskInput.value.trim();
  const deadline = deadlineInput.value;

  if (text === "") return alert("Please enter a task!");
  if (tasks.some((t) => t.text === text)) return alert("Task already exists!");

  const task = {
    text,
    completed: false,
    deadline: deadline || null,
    id: Date.now(),
  };

  tasks.push(task);
  saveAndRender();
  taskInput.value = "";
  deadlineInput.value = "";
}

// render tasks
function renderTasks(filter = "all", search = "") {
  taskList.innerHTML = "";
  let filtered = tasks;

  // filter status
  if (filter === "completed") filtered = tasks.filter((t) => t.completed);
  else if (filter === "pending") filtered = tasks.filter((t) => !t.completed);

  // filter search
  if (search)
    filtered = filtered.filter((t) =>
      t.text.toLowerCase().includes(search.toLowerCase())
    );

  // sort deadline
  filtered.sort((a, b) => {
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return new Date(a.deadline) - new Date(b.deadline);
  });

  filtered.forEach((t) => {
    const li = document.createElement("li");
    li.classList.add("fade");
    if (t.completed) li.classList.add("completed");

    const span = document.createElement("span");
    span.textContent = t.text;

    const deadline = document.createElement("span");
    deadline.classList.add("deadline");
    if (t.deadline) deadline.textContent = `(Due: ${t.deadline})`;

    // double click edit
    span.addEventListener("dblclick", () => editTask(t.id));

    const completeBtn = document.createElement("button");
    completeBtn.textContent = "✔";
    completeBtn.classList.add("complete-btn");
    completeBtn.addEventListener("click", () => toggleComplete(t.id));

    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️";
    editBtn.classList.add("edit-btn");
    editBtn.addEventListener("click", () => editTask(t.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "🗑";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.addEventListener("click", () => deleteTask(t.id));

    li.appendChild(span);
    li.appendChild(deadline);
    li.appendChild(completeBtn);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });

  updateCount();
}

//  update Counter
function updateCount() {
  taskCount.textContent = `${tasks.length} task${
    tasks.length !== 1 ? "s" : ""
  }`;
}

//  save ke local
function saveAndRender() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks(currentFilter, searchInput.value);
}

// toggle complete
function toggleComplete(id) {
  tasks = tasks.map((t) =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  saveAndRender();
}

// delete task
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveAndRender();
}

// edit task
function editTask(id) {
  const task = tasks.find((t) => t.id === id);
  const newText = prompt("Edit your task:", task.text);
  if (newText && newText.trim() !== "") {
    task.text = newText.trim();
    saveAndRender();
  }
}

// search
searchInput.addEventListener("input", (e) => {
  renderTasks(currentFilter, e.target.value);
});

// filter buttons
let currentFilter = "all";
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    renderTasks(currentFilter, searchInput.value);
  });
});

// dark mode
toggleThemeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});
