const STORAGE_KEY = "daily-list-todos";

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const template = document.querySelector("#todo-template");
const count = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyCopy = document.querySelector("#empty-copy");
const progressRing = document.querySelector("#progress-ring");
const progressValue = document.querySelector("#progress-value");
const clearButton = document.querySelector("#clear-completed");
const filterButtons = document.querySelectorAll(".filter");

let todos = loadTodos();
let currentFilter = "all";

function loadTodos() {
  try {
    const savedTodos = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedTodos) ? savedTodos : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createTodo(text) {
  return { id: crypto.randomUUID(), text, completed: false };
}

function getVisibleTodos() {
  if (currentFilter === "active") return todos.filter((todo) => !todo.completed);
  if (currentFilter === "completed") return todos.filter((todo) => todo.completed);
  return todos;
}

function updateSummary() {
  const remaining = todos.filter((todo) => !todo.completed).length;
  const completed = todos.length - remaining;
  const percentage = todos.length ? Math.round((completed / todos.length) * 100) : 0;

  count.textContent = `残り ${remaining} 件`;
  progressValue.textContent = `${percentage}%`;
  progressRing.style.background = `conic-gradient(var(--green) ${percentage}%, rgba(85, 123, 109, 0.15) ${percentage}%)`;
  progressRing.setAttribute("aria-label", `達成率 ${percentage}%`);
  clearButton.disabled = completed === 0;
}

function updateEmptyState(visibleTodos) {
  emptyState.hidden = visibleTodos.length > 0;
  const messages = {
    all: ["タスクはまだありません", "上のフォームから、今日やることを追加しましょう。"],
    active: ["未完了のタスクはありません", "すべて完了しました。おつかれさまでした！"],
    completed: ["完了したタスクはありません", "タスクを終えると、ここに表示されます。"],
  };
  [emptyTitle.textContent, emptyCopy.textContent] = messages[currentFilter];
}

function render() {
  const visibleTodos = getVisibleTodos();
  list.replaceChildren();

  visibleTodos.forEach((todo) => {
    const item = template.content.firstElementChild.cloneNode(true);
    const checkbox = item.querySelector(".todo-check");
    const text = item.querySelector(".todo-text");
    const deleteButton = item.querySelector(".delete-button");

    item.dataset.id = todo.id;
    item.classList.toggle("completed", todo.completed);
    checkbox.checked = todo.completed;
    checkbox.setAttribute("aria-label", `${todo.text}を${todo.completed ? "未完了" : "完了"}にする`);
    text.textContent = todo.text;
    deleteButton.setAttribute("aria-label", `${todo.text}を削除`);
    list.append(item);
  });

  updateSummary();
  updateEmptyState(visibleTodos);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  todos.unshift(createTodo(text));
  input.value = "";
  saveTodos();
  render();
  input.focus();
});

list.addEventListener("change", (event) => {
  if (!event.target.matches(".todo-check")) return;
  const id = event.target.closest(".todo-item").dataset.id;
  const todo = todos.find((item) => item.id === id);
  if (todo) todo.completed = event.target.checked;
  saveTodos();
  render();
});

list.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-button");
  if (!deleteButton) return;
  const id = deleteButton.closest(".todo-item").dataset.id;
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    render();
  });
});

clearButton.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
});

document.querySelector("#current-date").textContent = new Intl.DateTimeFormat("ja-JP", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long",
}).format(new Date());

render();
