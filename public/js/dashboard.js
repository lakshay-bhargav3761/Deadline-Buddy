// -------------------- HELPERS --------------------
function getTasks() {
  return JSON.parse(localStorage.getItem("deadlineBuddyTasks")) || [];
}

function saveTasks(tasks) {
  localStorage.setItem("deadlineBuddyTasks", JSON.stringify(tasks));
}

// -------------------- ADD TASK --------------------
function handleAddTask(e) {
  e.preventDefault();

  const name = document.getElementById("taskName").value.trim();
  const subject = document.getElementById("taskSubject").value;
  const date = document.getElementById("taskDate").value;
  const priority = document.getElementById("taskPriority").value;

  if (!name || !subject || !date || !priority) return;

  const tasks = getTasks();

  tasks.push({
    id: Date.now().toString(),
    name,
    subject,
    date,
    priority,
    completed: false
  });

  saveTasks(tasks);

  document.getElementById("taskForm").reset();
  document.getElementById("add-task-modal").checked = false;

  renderDashboard();
  showNotification("Task added");
}

// -------------------- TOGGLE WITH ANIMATION --------------------
function toggleTask(taskId, element) {
  element.querySelector(".task-name").classList.add("cut");

  setTimeout(() => {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    task.completed = !task.completed;
    saveTasks(tasks);

    renderDashboard();
  }, 300);
}

// -------------------- RESET TASKS --------------------
function resetAllTasksFromDashboard() {
  if (!confirm("Are you sure you want to delete all tasks?")) return;

  localStorage.removeItem("deadlineBuddyTasks");
  renderDashboard();
  showNotification("All tasks reset");
}

// -------------------- RENDER TASKS --------------------
function renderTasks(tasks) {
  const upcoming = document.getElementById("upcomingTasks");
  const completed = document.getElementById("completedTasks");

  upcoming.innerHTML = "";
  completed.innerHTML = "";

  const upcomingTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  if (upcomingTasks.length === 0) {
    upcoming.innerHTML = "<p>No upcoming tasks.</p>";
  }

  if (completedTasks.length === 0) {
    completed.innerHTML = "<p>No completed tasks yet.</p>";
  }

  upcomingTasks.forEach(task => {
    const item = document.createElement("div");
    item.className = "task-item";

    item.innerHTML = `
      <div>
        <span class="task-name">${task.name}</span>
        <div style="font-size:0.8rem;opacity:0.7">
          ${task.subject} • ${task.date}
        </div>
      </div>
    `;

    item.onclick = () => toggleTask(task.id, item);
    upcoming.appendChild(item);
  });

  completedTasks.forEach(task => {
    const item = document.createElement("div");
    item.className = "task-item";

    item.innerHTML = `
      <div>
        <span class="task-name cut">${task.name}</span>
        <div style="font-size:0.8rem;opacity:0.7">
          ${task.subject} • ${task.date}
        </div>
      </div>
    `;

    item.onclick = () => toggleTask(task.id, item);
    completed.appendChild(item);
  });
}

// -------------------- PROGRESS & STATS --------------------
function updateProgress(tasks) {
  const total = tasks.length;
  const completedCount = tasks.filter(t => t.completed).length;
  const pending = total - completedCount;

  document.getElementById("pendingCount").innerText = pending;
  document.getElementById("completedCount").innerText = completedCount;
  document.getElementById("completedCountDisplay").innerText = completedCount;
  document.getElementById("upcomingCount").innerText = pending;

  const percent = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  document.getElementById("progressPercent").innerText = percent + "%";
  document.querySelector(".progress-fill").style.width = percent + "%";
  document.querySelector(".progress-text").innerText =
    total === 0
      ? "No tasks added yet"
      : `${completedCount} of ${total} tasks completed`;

  updatePriorityBars(tasks);
}

// -------------------- PRIORITY BARS (UPCOMING ONLY) --------------------
function updatePriorityBars(tasks) {
  const upcomingTasks = tasks.filter(t => !t.completed);
  const total = upcomingTasks.length || 1;

  const high = upcomingTasks.filter(t => t.priority === "high").length;
  const medium = upcomingTasks.filter(t => t.priority === "medium").length;
  const low = upcomingTasks.filter(t => t.priority === "low").length;

  document.getElementById("highBar").style.width = (high / total) * 100 + "%";
  document.getElementById("mediumBar").style.width = (medium / total) * 100 + "%";
  document.getElementById("lowBar").style.width = (low / total) * 100 + "%";
}

// -------------------- MASTER RENDER --------------------
function renderDashboard() {
  const tasks = getTasks();
  renderTasks(tasks);
  updateProgress(tasks);
}

// -------------------- LOAD SUBJECTS --------------------
function loadSubjects() {
  const select = document.getElementById("taskSubject");
  if (!select) return;

  select.innerHTML = '<option value="">Select Subject</option>';
  const subjects = JSON.parse(localStorage.getItem("subjects")) || [];

  subjects.forEach(sub => {
    const opt = document.createElement("option");
    opt.value = sub.name;
    opt.textContent = sub.name;
    select.appendChild(opt);
  });
}

// -------------------- OPEN MODAL --------------------
function openAddTaskFromDashboard() {
  loadSubjects();
  document.getElementById("add-task-modal").checked = true;
}

// -------------------- NOTIFICATION --------------------
function showNotification(message) {
  const toast = document.createElement("div");
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #00F5D4, #00D4AA);
    color: #1A1A2E;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    font-weight: 600;
    z-index: 10000;
  `;
  toast.textContent = message;

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

// -------------------- INIT --------------------
document.addEventListener("DOMContentLoaded", () => {
  loadSubjects();
  renderDashboard();

  const taskDateInput = document.getElementById("taskDate");
  if (taskDateInput) {
    taskDateInput.min = new Date().toISOString().split("T")[0];
  }
});
//  EXPOSE FUNCTIONS FOR BUTTON ONCLICK
window.openAddTaskFromDashboard = openAddTaskFromDashboard;
window.resetAllTasksFromDashboard = resetAllTasksFromDashboard;
window.handleAddTask = handleAddTask;
window.toggleTask = toggleTask;



