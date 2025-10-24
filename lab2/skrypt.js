class Todo {
    constructor() {
      this.tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
      this.term = "";
  
      this.taskList = document.getElementById("taskList");
      this.taskInput = document.getElementById("taskInput");
      this.taskDate = document.getElementById("taskDate");
      this.addTaskBtn = document.getElementById("addTaskBtn");
      this.searchInput = document.getElementById("search");
  
      this.addTaskBtn.addEventListener("click", () => this.addTask());
      this.searchInput.addEventListener("input", () => this.updateSearch());
      document.addEventListener("click", (e) => this.handleOutsideClick(e));
  
      this.draw();
    }
  
    save() {
      localStorage.setItem("tasks", JSON.stringify(this.tasks));
    }
  
    updateSearch() {
      const val = this.searchInput.value.trim();
      this.term = val.length >= 2 ? val : "";
      this.draw();
    }
  
    get filteredTasks() {
      if (!this.term) return this.tasks;
      const termLower = this.term.toLowerCase();
      return this.tasks.filter(t => t.text.toLowerCase().includes(termLower));
    }
  
    addTask() {
      const text = this.taskInput.value.trim();
      const dateVal = this.taskDate.value ? new Date(this.taskDate.value) : null;
      const now = new Date();
  
      if (text.length < 3 || text.length > 255) {
        alert("Zadanie musi mieć od 3 do 255 znaków.");
        return;
      }
      if (dateVal && dateVal < now) {
        alert("Nieprawidłowa data.");
        return;
      }
  
      this.tasks.push({
        id: Date.now(),
        text,
        date: dateVal ? dateVal.toISOString() : null,
      });
      this.save();
      this.draw();
  
      this.taskInput.value = "";
      this.taskDate.value = "";
    }
  
    deleteTask(id) {
      this.tasks = this.tasks.filter(t => t.id !== id);
      this.save();
      this.draw();
    }

    startEdit(taskDiv, task) {
      if (this.editingId) return;
      this.editingId = task.id;
  
      const textInput = document.createElement("input");
      textInput.type = "text";
      textInput.value = task.text;
      textInput.style.marginRight = "8px";
  
      const dateInput = document.createElement("input");
      dateInput.type = "datetime-local";
      dateInput.value = task.date ? new Date(task.date).toISOString().slice(0, 16) : "";
      dateInput.style.marginRight = "8px";
  
      taskDiv.innerHTML = "";
      taskDiv.appendChild(textInput);
      taskDiv.appendChild(dateInput);
  
      textInput.focus();

      const saveHandler = (e) => {
        if (e.key === "Enter") this.saveEdit(task, textInput.value, dateInput.value);
      };
      textInput.addEventListener("keydown", saveHandler);
      dateInput.addEventListener("keydown", saveHandler);
    }
 
    saveEdit(task, newText, newDate) {
      const text = newText.trim();
      const dateVal = newDate ? new Date(newDate) : null;
      const now = new Date();
  
      if (text.length < 3 || text.length > 255) {
        alert("Zadanie musi mieć od 3 do 255 znaków.");
        return;
      }
      if (dateVal && dateVal < now) {
        alert("Nieprawidłowa data.");
        return;
      }
  
      task.text = text;
      task.date = dateVal ? dateVal.toISOString() : null;
      this.save();
      this.draw();
      this.editingId = null;
    }
  
    handleOutsideClick(e) {
      if (!this.editingId) return;
      const wrapper = document.querySelector(`#taskList [data-id="${this.editingId}"]`);
      const inputs = wrapper.querySelectorAll("input");
      if (inputs.length && !wrapper.contains(e.target)) {
        const task = this.tasks.find(t => t.id === this.editingId);
        this.saveEdit(task, inputs[0].value, inputs[1].value);
      }
    }
  
    highlight(text) {
      if (!this.term) return text;
      const regex = new RegExp(`(${this.term})`, "gi");
      return text.replace(regex, '<span class="highlight">$1</span>');
    }
  
    draw() {
      this.taskList.innerHTML = "";
  
      this.filteredTasks.forEach(task => {
        const wrapper = document.createElement("div");
        wrapper.className = "task";
        wrapper.dataset.id = task.id;
  
        const textDiv = document.createElement("div");
        textDiv.className = "text";
        textDiv.innerHTML = this.highlight(task.text);
  
        if (task.date) {
          const d = new Date(task.date);
          const dateStr = d.toLocaleString("pl-PL");
          const dateSpan = document.createElement("span");
          dateSpan.style.fontSize = "0.8em";
          dateSpan.style.color = "#666";
          dateSpan.textContent = ` (${dateStr})`;
          textDiv.appendChild(dateSpan);
        }
  
        const delBtn = document.createElement("button");
        delBtn.textContent = "🗑";
        delBtn.className = "delete";
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.deleteTask(task.id);
        });
  
        wrapper.appendChild(textDiv);
        wrapper.appendChild(delBtn);
  
        wrapper.addEventListener("click", (e) => {
          e.stopPropagation();
          this.startEdit(textDiv, task);
        });
  
        this.taskList.appendChild(wrapper);
      });
    }
  }
  
  document.addEventListener("DOMContentLoaded", () => new Todo());
  