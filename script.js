document.addEventListener('DOMContentLoaded', ()=> {

  /* Navigation between tabs */
  const todoNavBtn = document.getElementById('todoNavBtn');
  const habitNavBtn = document.getElementById('habitNavBtn');
  const todoSection = document.getElementById('todoSection');
  const habitSection = document.getElementById('habitSection');

  if (todoNavBtn && habitNavBtn && todoSection && habitSection) {
    todoNavBtn.addEventListener('click', () => {
      todoSection.style.display = 'block';
      habitSection.style.display = 'none';
      todoNavBtn.classList.add('active');
      habitNavBtn.classList.remove('active');
      const todoStatsGrid = document.getElementById('todoStatsGrid');
      const habitStatsGrid = document.getElementById('habitStatsGrid');
      if (todoStatsGrid) todoStatsGrid.style.display = 'grid';
      if (habitStatsGrid) habitStatsGrid.style.display = 'none';
    });

    habitNavBtn.addEventListener('click', () => {
      todoSection.style.display = 'none';
      habitSection.style.display = 'block';
      habitNavBtn.classList.add('active');
      todoNavBtn.classList.remove('active');
      const todoStatsGrid = document.getElementById('todoStatsGrid');
      const habitStatsGrid = document.getElementById('habitStatsGrid');
      if (todoStatsGrid) todoStatsGrid.style.display = 'none';
      if (habitStatsGrid) habitStatsGrid.style.display = 'grid';
      if (typeof updateHabitStats === 'function') updateHabitStats();
    });
  }

  /* Fade-in on scroll */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      } else {
        if (entry.target.id === 'contactSection' || entry.target.id === 'contact') {
          entry.target.classList.remove('visible');
        }
      }
    });
  }, {threshold: 0.15});

  document.querySelectorAll('.fade-item').forEach(el => observer.observe(el));

  /* To-Do Logic with Local Storage and Animations */
  const addBtn = document.getElementById('addBtn');
  const nameInput = document.getElementById('todoInput');
  const descInput = document.getElementById('todoDescInput');
  const todoList = document.getElementById('todoList');
  
  // Array to store todos
  let todos = [];
  
  // Load todos from localStorage
  function loadTodos() {
    const storedTodos = localStorage.getItem('todos');
    if (storedTodos) {
      todos = JSON.parse(storedTodos);
      renderTodos();
    }
  }
  
  // Save todos to localStorage
  function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
  }
  
  // Render todos from array to DOM with animations
  function renderTodos() {
    todoList.innerHTML = '';
    
    todos.forEach((todo, index) => {
      const li = document.createElement('li');
      
      // Create task container
      const taskContainer = document.createElement('div');
      taskContainer.style.display = 'flex';
      taskContainer.style.alignItems = 'flex-start';
      taskContainer.style.gap = '10px';
      
      // Add checkbox for completion
      const checkBox = document.createElement('input');
      checkBox.type = 'checkbox';
      checkBox.checked = todo.completed;
      checkBox.style.cursor = 'pointer';
      checkBox.style.width = '18px';
      checkBox.style.height = '18px';
      
      // Create task text container
      const textContainer = document.createElement('div');
      textContainer.style.display = 'flex';
      textContainer.style.flexDirection = 'column';
      
      const taskName = document.createElement('span');
      taskName.textContent = todo.name;
      taskName.className = 'todo-name';
      
      const taskDesc = document.createElement('span');
      taskDesc.textContent = todo.description || '';
      taskDesc.className = 'todo-desc';
      
      textContainer.appendChild(taskName);
      if (taskDesc.textContent) {
        textContainer.appendChild(taskDesc);
      }
      
      // Add event listener to checkbox
      checkBox.addEventListener('change', () => {
        todos[index].completed = checkBox.checked;
        li.classList.toggle('completed', checkBox.checked);
        saveTodos();
        // Ensure hero stats reflect immediately in non-filtered view
        if (typeof updateStats === 'function') {
          updateStats();
        }
      });
      
      // Apply completed styling if needed
      if (todo.completed) {
        li.classList.add('completed');
      }
      
      // Add elements to task container
      taskContainer.appendChild(checkBox);
      taskContainer.appendChild(textContainer);
      
      // Create delete button with icon
      const del = document.createElement('button');
      del.className = 'delete-btn';
      del.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';
      
      // Add delete functionality with animation
      del.addEventListener('click', () => {
        li.classList.add('removing');
        
        // Wait for animation to complete before removing from DOM and array
        setTimeout(() => {
          todos.splice(index, 1);
          saveTodos();
          renderTodos();
          if (typeof updateStats === 'function') {
            updateStats();
          }
        }, 300);
      });
      
      // Add animation
      li.appendChild(taskContainer);
      li.appendChild(del);
      
      // Add a slight delay for each item to create a cascade effect
      setTimeout(() => {
        todoList.appendChild(li);
      }, index * 50);
    });
  }
  
  // Add new todo when button is clicked
  addBtn.addEventListener('click', () => {
    addNewTodo();
  });
  
  // Add new todo when Enter key is pressed
  nameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addNewTodo();
    }
  });
  if (descInput) {
    descInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        addNewTodo();
      }
    });
  }
  
  // Function to add new todo with animation
  function addNewTodo() {
    const name = nameInput.value.trim();
    const description = descInput ? descInput.value.trim() : '';
    if (name) {
      todos.push({
        name,
        description,
        completed: false
      });
      nameInput.value = '';
      if (descInput) descInput.value = '';
      saveTodos();
      renderTodos();
      
      // Focus back on input for better UX
      nameInput.focus();
    }
  }
  
  // Buat todos from localStorage
  loadTodos();

  /* Habit Tracker Logic */
  const habitNameInput = document.getElementById('habit-name');
  const addHabitBtn = document.getElementById('add-habit-btn');
  const habitsContainer = document.getElementById('habits-container');
  
  // Array to store habits
  let habits = [];
  
  // Days of the week
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Load habits from localStorage
  function loadHabits() {
    const storedHabits = localStorage.getItem('habits');
    if (storedHabits) {
      habits = JSON.parse(storedHabits);
      renderHabits();
    } else {
      // Initialize stats even if no habits exist
      updateHabitStats();
    }
  }
  
  // Save habits to localStorage
  function saveHabits() {
    localStorage.setItem('habits', JSON.stringify(habits));
    updateHabitStats();
  }

  // Update habit statistics
  function updateHabitStats() {
    const totalHabits = habits.length;
    const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
    const todayIndex = today === 0 ? 6 : today - 1; // Convert to our Mon-Sun format (0-6)
    
    const completedToday = habits.filter(habit => habit.days[todayIndex]).length;
    const activeToday = Math.max(totalHabits - completedToday, 0); // Habits not done today
    
    const totalElement = document.getElementById('totalHabitsCount');
    const activeElement = document.getElementById('activeHabitsCount');
    const completedElement = document.getElementById('completedHabitsCount');
    
    if (totalElement) totalElement.textContent = totalHabits;
    if (activeElement) activeElement.textContent = activeToday;
    if (completedElement) completedElement.textContent = completedToday;
  }
  
  // Render habits from array to DOM
  function renderHabits() {
    habitsContainer.innerHTML = '';
    
    habits.forEach((habit, habitIndex) => {
      const habitDiv = document.createElement('div');
      habitDiv.className = 'habit';
      
      const habitTitle = document.createElement('p');
      habitTitle.textContent = habit.name;
      habitTitle.style.fontWeight = 'bold';
      habitDiv.appendChild(habitTitle);
      
      daysOfWeek.forEach((day, dayIndex) => {
        const dayLabel = document.createElement('label');
        dayLabel.style.marginRight = '10px';
        dayLabel.style.display = 'inline-block';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = habit.days[dayIndex];
        checkbox.addEventListener('change', () => {
          habits[habitIndex].days[dayIndex] = checkbox.checked;
          saveHabits();
        });
        
        dayLabel.appendChild(checkbox);
        dayLabel.appendChild(document.createTextNode(' ' + day));
        habitDiv.appendChild(dayLabel);
      });
      
      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'delete-btn';
      deleteBtn.style.marginLeft = '10px';
      deleteBtn.addEventListener('click', () => {
        habits.splice(habitIndex, 1);
        saveHabits();
        renderHabits();
      });
      
      habitDiv.appendChild(deleteBtn);
      habitsContainer.appendChild(habitDiv);
    });
    
    // Update stats after rendering
    updateHabitStats();
  }
  
  // Add new habit
  addHabitBtn.addEventListener('click', () => {
    const name = habitNameInput.value.trim();
    if (!name) return;
    
    const newHabit = {
      name: name,
      days: [false, false, false, false, false, false, false]
    };
    
    habits.push(newHabit);
    saveHabits();
    renderHabits();
    
    habitNameInput.value = '';
  });
  
  // Initialize habits from localStorage
  loadHabits();

  // Navigation code moved to the top of the file

  // Login Modal Functionality
  const loginBtn = document.getElementById('loginBtn');
  const loginModal = document.getElementById('loginModal');
  const closeModal = document.getElementById('closeModal');
  
  // Show modal with animation (use flex to center)
  loginBtn.addEventListener('click', () => {
    loginModal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Prevent scrolling when modal is open
    
    // Add animation class
    setTimeout(() => {
      loginModal.querySelector('.modal-content').classList.add('active');
    }, 10);
  });
  
  // Close modal functions
  function closeModalFunction() {
    document.body.style.overflow = ''; // Re-enable scrolling
    loginModal.style.display = 'none';
  }
  
  closeModal.addEventListener('click', closeModalFunction);
  
  // Close when clicking outside the modal
  window.addEventListener('click', (e) => {
    if (e.target === loginModal) {
      closeModalFunction();
    }
  });
  
  // Close modal with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && loginModal.style.display === 'flex') {
      closeModalFunction();
    }
  });
  
  // Form submission in modal
  const loginForm = loginModal.querySelector('button');
  loginForm.addEventListener('click', (e) => {
    e.preventDefault();
    const email = loginModal.querySelector('input[type="text"]').value;
    const password = loginModal.querySelector('input[type="password"]').value;
    
    // Simple validation
    if (email && password) {
      alert('Login successful!');
      closeModalFunction();
    } else {
      alert('Please fill in all fields');
    }
  });

  // Update hero statistics
  function updateStats() {
    const totalTasks = todos.length;
    const activeTasks = todos.filter(todo => !todo.completed).length;
    const completedTasks = todos.filter(todo => todo.completed).length;
    
    const totalElement = document.getElementById('totalTasksCount');
    const activeElement = document.getElementById('activeTasksCount');
    const completedElement = document.getElementById('completedTasksCount');
    
    if (totalElement) totalElement.textContent = totalTasks;
    if (activeElement) activeElement.textContent = activeTasks;
    if (completedElement) completedElement.textContent = completedTasks;
  }

  // Search functionality
  const searchInput = document.getElementById('searchInput');
  let filteredTodos = [...todos];

  function filterTodos() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (searchTerm === '') {
      filteredTodos = [...todos];
    } else {
      filteredTodos = todos.filter(todo => 
        todo.name.toLowerCase().includes(searchTerm)
      );
    }
    
    renderFilteredTodos();
  }

  function renderFilteredTodos() {
    const todoList = document.getElementById('todoList');
    todoList.innerHTML = '';
    
    filteredTodos.forEach((todo, index) => {
      const originalIndex = todos.indexOf(todo);
      const li = document.createElement('li');
      li.style.animation = 'slideIn 0.3s ease-out forwards';
      li.style.opacity = '0';
      
      // Create task container
      const taskContainer = document.createElement('div');
      taskContainer.style.display = 'flex';
      taskContainer.style.alignItems = 'flex-start';
      taskContainer.style.gap = '12px';
      taskContainer.style.flex = '1';
      
      // Create checkbox
      const checkBox = document.createElement('input');
      checkBox.type = 'checkbox';
      checkBox.checked = todo.completed;
      checkBox.style.cursor = 'pointer';
      checkBox.style.width = '18px';
      checkBox.style.height = '18px';
      
      // Create task text container
      const textContainer = document.createElement('div');
      textContainer.style.display = 'flex';
      textContainer.style.flexDirection = 'column';
      const taskName = document.createElement('span');
      taskName.textContent = todo.name;
      taskName.className = 'todo-name';
      const taskDesc = document.createElement('span');
      taskDesc.textContent = todo.description || '';
      taskDesc.className = 'todo-desc';
      textContainer.appendChild(taskName);
      if (taskDesc.textContent) textContainer.appendChild(taskDesc);
      
      // Add event listener to checkbox
      checkBox.addEventListener('change', () => {
        todos[originalIndex].completed = checkBox.checked;
        li.classList.toggle('completed', checkBox.checked);
        saveTodos();
        updateStats();
      });
      
      // Apply completed styling if needed
      if (todo.completed) {
        li.classList.add('completed');
      }
      
      // Add elements to task container
      taskContainer.appendChild(checkBox);
      taskContainer.appendChild(textContainer);
      
      // Create delete button with icon
      const del = document.createElement('button');
      del.className = 'delete-btn';
      del.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';
      
      del.addEventListener('click', () => {
        li.classList.add('removing');
        setTimeout(() => {
          todos.splice(originalIndex, 1);
          saveTodos();
          updateStats();
          filterTodos(); // Re-filter after deletion
        }, 300);
      });
      
      li.appendChild(taskContainer);
      li.appendChild(del);
      
      setTimeout(() => {
        li.style.opacity = '1';
      }, index * 50);
      
      todoList.appendChild(li);
    });
  }

  // Search input event listener
  if (searchInput) {
    searchInput.addEventListener('input', filterTodos);
  }

  // Update renderTodos to also update stats
  const originalRenderTodos = renderTodos;
  renderTodos = function() {
    originalRenderTodos();
    updateStats();
    filteredTodos = [...todos];
  };

  // Update addNewTodo to also update stats and reset search
  const originalAddNewTodo = addNewTodo;
  addNewTodo = function() {
    originalAddNewTodo();
    updateStats();
    searchInput.value = '';
    filteredTodos = [...todos];
  };

  // Initial stats update
  updateStats();


});


/* Navbar hide on scroll */
let lastScroll = 0;
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", () => {
  const currentScroll = window.pageYOffset;

  if (currentScroll > lastScroll && currentScroll > 50) {
    navbar.classList.add("hide");
  } else {
    navbar.classList.remove("hide");
  }
  
  lastScroll = currentScroll;
});