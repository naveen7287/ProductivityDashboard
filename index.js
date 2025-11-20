// ====== STATE & STORAGE ======
const STORAGE_KEY = "studyHub:v1";

const defaultState = {
  theme: "light",
  courses: [],
  tasks: [],
  notes: [],
  examDate: null,
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const saved = JSON.parse(raw);
    return Object.assign(structuredClone(defaultState), saved);
  } catch (e) {
    console.error(e);
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// ====== ELEMENTS ======
const body = document.body;
const todayText = document.getElementById("todayText");
const themeToggle = document.getElementById("themeToggle");

const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".section");

// Dashboard
const statCourses = document.getElementById("statCourses");
const statTasks = document.getElementById("statTasks");
const statDone = document.getElementById("statDone");
const upcomingTask = document.getElementById("upcomingTask");
const examDateInput = document.getElementById("examDate");
const examCountdown = document.getElementById("examCountdown");
const saveExamDateBtn = document.getElementById("saveExamDate");

// Courses
const courseForm = document.getElementById("courseForm");
const courseIdInput = document.getElementById("courseId");
const courseNameInput = document.getElementById("courseName");
const courseInstructorInput = document.getElementById("courseInstructor");
const courseSemesterInput = document.getElementById("courseSemester");
const courseSearch = document.getElementById("courseSearch");
const courseTableBody = document.getElementById("courseTableBody");
const resetCourseFormBtn = document.getElementById("resetCourseForm");

// Tasks
const taskForm = document.getElementById("taskForm");
const taskIdInput = document.getElementById("taskId");
const taskTitleInput = document.getElementById("taskTitle");
const taskCourseSelect = document.getElementById("taskCourse");
const taskPrioritySelect = document.getElementById("taskPriority");
const taskDueInput = document.getElementById("taskDue");
const resetTaskFormBtn = document.getElementById("resetTaskForm");
const taskList = document.getElementById("taskList");
const filterStatus = document.getElementById("filterStatus");
const filterPriority = document.getElementById("filterPriority");

// Notes
const noteForm = document.getElementById("noteForm");
const noteIdInput = document.getElementById("noteId");
const noteCourseSelect = document.getElementById("noteCourse");
const noteTitleInput = document.getElementById("noteTitle");
const noteContentInput = document.getElementById("noteContent");
const resetNoteFormBtn = document.getElementById("resetNoteForm");
const noteList = document.getElementById("noteList");
const noteSearch = document.getElementById("noteSearch");

// Timer
const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");
const timerStartBtn = document.getElementById("timerStart");
const timerPauseBtn = document.getElementById("timerPause");
const timerResetBtn = document.getElementById("timerReset");
const timerModeButtons = document.querySelectorAll(".timer-modes .btn");

let timer = {
  mode: "Work",
  running: false,
  remaining: 25 * 60,
  interval: null,
};

// ====== INIT ======
function init() {
  // Date text
  todayText.textContent = new Date().toLocaleString([], {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });

  // Theme
  body.setAttribute("data-theme", state.theme || "light");
  themeToggle.textContent = state.theme === "dark" ? "☀️" : "🌙";

  // Nav
  navLinks.forEach((btn) =>
    btn.addEventListener("click", () => switchSection(btn.dataset.section))
  );

  // Theme toggle
  themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    body.setAttribute("data-theme", state.theme);
    themeToggle.textContent = state.theme === "dark" ? "☀️" : "🌙";
    saveState();
  });

  // Exam date
  saveExamDateBtn.addEventListener("click", () => {
    const value = examDateInput.value;
    state.examDate = value || null;
    saveState();
  });

  // Course form
  courseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = courseNameInput.value.trim();
    if (!name) return;
    const instructor = courseInstructorInput.value.trim();
    const semester = courseSemesterInput.value.trim();

    if (courseIdInput.value) {
      const id = courseIdInput.value;
      const course = state.courses.find((c) => c.id === id);
      if (course) {
        course.name = name;
        course.instructor = instructor;
        course.semester = semester;
      }
    } else {
      state.courses.push({
        id: uid(),
        name,
        instructor,
        semester,
      });
    }
    resetCourseForm();
    saveState();
  });

  resetCourseFormBtn.addEventListener("click", resetCourseForm);
  courseSearch.addEventListener("input", renderCourses);

  // Task form
  taskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = taskTitleInput.value.trim();
    if (!title) return;

    const courseId = taskCourseSelect.value || null;
    const priority = taskPrioritySelect.value || "Medium";
    const dueDate = taskDueInput.value || null;

    if (taskIdInput.value) {
      const id = taskIdInput.value;
      const task = state.tasks.find((t) => t.id === id);
      if (task) {
        task.title = title;
        task.courseId = courseId;
        task.priority = priority;
        task.dueDate = dueDate;
      }
    } else {
      state.tasks.push({
        id: uid(),
        title,
        courseId,
        priority,
        dueDate,
        done: false,
        createdAt: Date.now(),
      });
    }
    resetTaskForm();
    saveState();
  });

  resetTaskFormBtn.addEventListener("click", resetTaskForm);
  filterStatus.addEventListener("change", renderTasks);
  filterPriority.addEventListener("change", renderTasks);

  // Notes
  noteForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const courseId = noteCourseSelect.value || null;
    const title = noteTitleInput.value.trim() || "Untitled";
    const content = noteContentInput.value.trim();
    if (!content) return;

    if (noteIdInput.value) {
      const id = noteIdInput.value;
      const note = state.notes.find((n) => n.id === id);
      if (note) {
        note.courseId = courseId;
        note.title = title;
        note.content = content;
        note.updatedAt = Date.now();
      }
    } else {
      state.notes.push({
        id: uid(),
        courseId,
        title,
        content,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    resetNoteForm();
    saveState();
  });

  resetNoteFormBtn.addEventListener("click", resetNoteForm);
  noteSearch.addEventListener("input", renderNotes);

  // Timer
  timerStartBtn.addEventListener("click", startTimer);
  timerPauseBtn.addEventListener("click", pauseTimer);
  timerResetBtn.addEventListener("click", () => {
    timer.running = false;
    clearInterval(timer.interval);
    timer.interval = null;
    timer.remaining = 25 * 60;
    timer.mode = "Work";
    renderTimer();
  });

  timerModeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const minutes = parseInt(btn.dataset.minutes, 10);
      timer.remaining = minutes * 60;
      timer.mode = minutes === 25 ? "Work" : "Break";
      timer.running = false;
      clearInterval(timer.interval);
      timer.interval = null;
      renderTimer();
    });
  });

  renderAll();
}

// ====== NAV ======
function switchSection(sectionId) {
  navLinks.forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.section === sectionId)
  );
  sections.forEach((sec) =>
    sec.classList.toggle("active", sec.id === sectionId)
  );
}

// ====== RENDER ALL ======
function renderAll() {
  renderCourses();
  renderCourseOptions();
  renderTasks();
  renderNotes();
  renderDashboard();
  renderTimer();
}

// ====== DASHBOARD ======
function renderDashboard() {
  statCourses.textContent = state.courses.length;

  const totalTasks = state.tasks.length;
  const doneTasks = state.tasks.filter((t) => t.done).length;
  const pendingTasks = totalTasks - doneTasks;

  statTasks.textContent = pendingTasks;
  statDone.textContent = doneTasks;

  // Upcoming task
  const upcoming = state.tasks
    .filter((t) => !t.done && t.dueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  if (!upcoming) {
    upcomingTask.textContent =
      "No upcoming task with due date. Add tasks and set due dates.";
  } else {
    const courseName = getCourseName(upcoming.courseId);
    upcomingTask.innerHTML = `
      <strong>${escapeHtml(upcoming.title)}</strong><br/>
      <span class="muted">Course: ${
        courseName || "Not set"
      } &nbsp;•&nbsp; Due: ${upcoming.dueDate}</span>
    `;
  }

  // Exam countdown
  if (!state.examDate) {
    examCountdown.textContent = "No exam date selected.";
    return;
  }
  examDateInput.value = state.examDate;
  const now = new Date();
  const exam = new Date(state.examDate + "T00:00:00");
  const diff = exam.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days > 0) {
    examCountdown.textContent = `${days} day(s) remaining until exam.`;
  } else if (days === 0) {
    examCountdown.textContent = `Exam is today. All the best!`;
  } else {
    examCountdown.textContent = `Exam date has passed.`;
  }
}

// ====== COURSES ======
function renderCourses() {
  const term = courseSearch.value?.toLowerCase() || "";
  courseTableBody.innerHTML = "";

  const courses = state.courses.filter((c) =>
    c.name.toLowerCase().includes(term)
  );

  if (courses.length === 0) {
    courseTableBody.innerHTML = `
      <tr><td colspan="4" class="muted">No courses yet. Add one above.</td></tr>
    `;
    return;
  }

  courses.forEach((course) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(course.name)}</td>
      <td>${escapeHtml(course.instructor || "-")}</td>
      <td>${escapeHtml(course.semester || "-")}</td>
      <td>
        <button class="btn small ghost" data-edit-course="${course.id}">Edit</button>
        <button class="btn small ghost" data-delete-course="${course.id}">Delete</button>
      </td>
    `;
    courseTableBody.appendChild(tr);
  });

  // Attach events
  courseTableBody
    .querySelectorAll("[data-edit-course]")
    .forEach((btn) =>
      btn.addEventListener("click", () =>
        loadCourseToForm(btn.dataset.editCourse)
      )
    );
  courseTableBody
    .querySelectorAll("[data-delete-course]")
    .forEach((btn) =>
      btn.addEventListener("click", () =>
        deleteCourse(btn.dataset.deleteCourse)
      )
    );
}

function loadCourseToForm(id) {
  const course = state.courses.find((c) => c.id === id);
  if (!course) return;
  courseIdInput.value = course.id;
  courseNameInput.value = course.name;
  courseInstructorInput.value = course.instructor || "";
  courseSemesterInput.value = course.semester || "";
}

function deleteCourse(id) {
  if (!confirm("Delete this course?")) return;
  state.courses = state.courses.filter((c) => c.id !== id);
  // Also detach tasks/notes from this course (keep them but course name will show as "Not set")
  state.tasks.forEach((t) => {
    if (t.courseId === id) t.courseId = null;
  });
  state.notes.forEach((n) => {
    if (n.courseId === id) n.courseId = null;
  });
  saveState();
}

function resetCourseForm() {
  courseIdInput.value = "";
  courseNameInput.value = "";
  courseInstructorInput.value = "";
  courseSemesterInput.value = "";
}

// ====== COURSE OPTIONS (for tasks/notes) ======
function renderCourseOptions() {
  const options = [
    `<option value="">No course</option>`,
    ...state.courses.map(
      (c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`
    ),
  ].join("");

  taskCourseSelect.innerHTML = options;
  noteCourseSelect.innerHTML = options;
}

function getCourseName(id) {
  if (!id) return "";
  return state.courses.find((c) => c.id === id)?.name || "";
}

// ====== TASKS ======
function renderTasks() {
  taskList.innerHTML = "";

  let tasks = [...state.tasks];

  const statusFilter = filterStatus.value;
  const priorityFilter = filterPriority.value;

  if (statusFilter === "pending") tasks = tasks.filter((t) => !t.done);
  if (statusFilter === "completed") tasks = tasks.filter((t) => t.done);

  if (priorityFilter !== "all")
    tasks = tasks.filter((t) => t.priority === priorityFilter);

  // sort by due date then created date
  tasks.sort((a, b) => {
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return a.createdAt - b.createdAt;
  });

  if (tasks.length === 0) {
    taskList.innerHTML =
      '<div class="muted">No tasks yet. Add one using the form above.</div>';
    return;
  }

  tasks.forEach((task) => {
    const div = document.createElement("div");
    div.className = "task-item";

    const badgeClass =
      task.priority === "High"
        ? "high"
        : task.priority === "Low"
        ? "low"
        : "medium";
    const courseName = getCourseName(task.courseId);

    const statusText = task.done ? "Completed" : "Pending";

    div.innerHTML = `
      <div class="task-main">
        <div class="task-title">
          ${task.done ? "✅ " : ""}${escapeHtml(task.title)}
        </div>
        <div class="task-meta">
          ${courseName ? `Course: ${escapeHtml(courseName)} • ` : ""}
          Priority: <span class="badge ${badgeClass}">${task.priority}</span>
          ${
            task.dueDate
              ? ` • Due: ${task.dueDate}`
              : " • No due date"
          } • Status: ${statusText}
        </div>
      </div>
      <div class="task-actions">
        <button class="btn small ghost" data-toggle-task="${task.id}">
          ${task.done ? "Mark Pending" : "Mark Done"}
        </button>
        <button class="btn small ghost" data-edit-task="${task.id}">Edit</button>
        <button class="btn small ghost" data-delete-task="${task.id}">Delete</button>
      </div>
    `;
    taskList.appendChild(div);
  });

  // Attach events
  taskList
    .querySelectorAll("[data-toggle-task]")
    .forEach((btn) =>
      btn.addEventListener("click", () =>
        toggleTaskDone(btn.dataset.toggleTask)
      )
    );
  taskList
    .querySelectorAll("[data-edit-task]")
    .forEach((btn) =>
      btn.addEventListener("click", () => loadTaskToForm(btn.dataset.editTask))
    );
  taskList
    .querySelectorAll("[data-delete-task]")
    .forEach((btn) =>
      btn.addEventListener("click", () =>
        deleteTask(btn.dataset.deleteTask)
      )
    );
}

function toggleTaskDone(id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;
  task.done = !task.done;
  saveState();
}

function loadTaskToForm(id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;
  taskIdInput.value = task.id;
  taskTitleInput.value = task.title;
  taskCourseSelect.value = task.courseId || "";
  taskPrioritySelect.value = task.priority;
  taskDueInput.value = task.dueDate || "";
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  state.tasks = state.tasks.filter((t) => t.id !== id);
  saveState();
}

function resetTaskForm() {
  taskIdInput.value = "";
  taskTitleInput.value = "";
  taskCourseSelect.value = "";
  taskPrioritySelect.value = "Medium";
  taskDueInput.value = "";
}

// ====== NOTES ======
function renderNotes() {
  noteList.innerHTML = "";

  const term = noteSearch.value?.toLowerCase() || "";

  let notes = [...state.notes];
  if (term) {
    notes = notes.filter((n) => n.title.toLowerCase().includes(term));
  }

  // newest first
  notes.sort((a, b) => b.updatedAt - a.updatedAt);

  if (notes.length === 0) {
    noteList.innerHTML =
      '<div class="muted">No notes yet. Add notes using the form above.</div>';
    return;
  }

  notes.forEach((note) => {
    const div = document.createElement("div");
    div.className = "note-card";

    const courseName = getCourseName(note.courseId);

    div.innerHTML = `
      <div class="note-title">${escapeHtml(note.title)}</div>
      <div class="note-meta">
        ${courseName ? `Course: ${escapeHtml(courseName)} • ` : ""}
        Updated: ${new Date(note.updatedAt).toLocaleString()}
      </div>
      <div class="muted" style="margin-top:4px;font-size:13px;">
        ${escapeHtml(note.content.slice(0, 200))}${
      note.content.length > 200 ? "..." : ""
    }
      </div>
      <div style="margin-top:6px;display:flex;gap:6px;">
        <button class="btn small ghost" data-edit-note="${note.id}">Edit</button>
        <button class="btn small ghost" data-delete-note="${note.id}">Delete</button>
      </div>
    `;
    noteList.appendChild(div);
  });

  noteList
    .querySelectorAll("[data-edit-note]")
    .forEach((btn) =>
      btn.addEventListener("click", () =>
        loadNoteToForm(btn.dataset.editNote)
      )
    );
  noteList
    .querySelectorAll("[data-delete-note]")
    .forEach((btn) =>
      btn.addEventListener("click", () =>
        deleteNote(btn.dataset.deleteNote)
      )
    );
}

function loadNoteToForm(id) {
  const note = state.notes.find((n) => n.id === id);
  if (!note) return;
  noteIdInput.value = note.id;
  noteCourseSelect.value = note.courseId || "";
  noteTitleInput.value = note.title;
  noteContentInput.value = note.content;
}

function deleteNote(id) {
  if (!confirm("Delete this note?")) return;
  state.notes = state.notes.filter((n) => n.id !== id);
  saveState();
}

function resetNoteForm() {
  noteIdInput.value = "";
  noteCourseSelect.value = "";
  noteTitleInput.value = "";
  noteContentInput.value = "";
}

// ====== TIMER ======
function renderTimer() {
  timerDisplay.textContent = formatTime(timer.remaining);
  timerStatus.textContent = `Mode: ${timer.mode}`;
}

function startTimer() {
  if (timer.running) return;
  timer.running = true;
  timer.interval = setInterval(() => {
    if (timer.remaining > 0) {
      timer.remaining--;
      renderTimer();
    } else {
      pauseTimer();
      alert("Timer finished!");
    }
  }, 1000);
}

function pauseTimer() {
  timer.running = false;
  clearInterval(timer.interval);
  timer.interval = null;
}

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

// ====== UTILS ======
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// ====== START ======
init();
