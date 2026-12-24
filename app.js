"use strict";

const storageKey = "teacher-task-tracker.tasks";
const titleLimit = 200;
const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const titleHint = document.querySelector("#title-hint");
const titleError = document.querySelector("#title-error");
const storageError = document.querySelector("#storage-error");
const filterButtons = [...document.querySelectorAll("#filters button")];
const taskList = document.querySelector("#tasks");
const listStatus = document.querySelector("#list-status");
let filter = "all";
let tasks = [];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) {
    tasks = saved.filter(task => task && typeof task.title === "string" && typeof task.done === "boolean");
  }
} catch {
  storageError.textContent = "Не удалось загрузить сохранённые задачи.";
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    storageError.textContent = "";
  } catch {
    storageError.textContent = "Браузер не смог сохранить изменения. Они доступны до закрытия или обновления страницы.";
  }
}

function renderTasks() {
  const rows = document.createDocumentFragment();
  for (const task of tasks) {
    if (filter === "active" && task.done || filter === "done" && !task.done) {
      continue;
    }

    const row = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    const title = document.createElement("span");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    title.textContent = task.title;
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      if (filter !== "all") {
        const nextRow = row.nextElementSibling || row.previousElementSibling;
        const focusTarget = nextRow?.querySelector("input") || filterButtons.find(button => button.dataset.filter === filter);
        row.remove();
        updateListStatus();
        focusTarget.focus();
      }
    });
    label.append(checkbox, title);
    row.append(label);
    rows.append(row);
  }
  taskList.replaceChildren(rows);
  updateListStatus();
}

function updateListStatus() {
  const emptyMessages = { all: "Пока нет задач.", active: "Нет активных задач.", done: "Нет готовых задач." };
  listStatus.textContent = taskList.childElementCount
    ? `Задач в списке: ${taskList.childElementCount}`
    : emptyMessages[filter];
}

function countTitleCharacters(title) {
  return [...title.trim()].length;
}

function updateTitleCount() {
  titleHint.textContent = `${countTitleCharacters(titleInput.value)} / ${titleLimit} символов`;
}

function setTitleError(message) {
  titleError.textContent = message;
  if (message) {
    titleInput.setAttribute("aria-invalid", "true");
  } else {
    titleInput.removeAttribute("aria-invalid");
  }
}

function selectFilter(value) {
  filter = value;
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
  renderTasks();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title || countTitleCharacters(title) > titleLimit) {
    setTitleError(title ? `Введите не более ${titleLimit} символов.` : "Введите название задачи.");
    titleInput.focus();
    return;
  }

  tasks.push({ title, done: false });
  saveTasks();
  titleInput.value = "";
  updateTitleCount();
  setTitleError("");
  selectFilter(filter === "done" ? "all" : filter);
  titleInput.focus();
});

titleInput.addEventListener("input", () => {
  updateTitleCount();
  setTitleError("");
});
for (const button of filterButtons) {
  button.addEventListener("click", () => selectFilter(button.dataset.filter));
}
updateTitleCount();
renderTasks();
