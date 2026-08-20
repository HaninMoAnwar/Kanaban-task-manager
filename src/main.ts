let openModalBtn: HTMLElement | null = document.getElementById('open-modal-btn');
let modalBackdrop: HTMLElement | null = document.getElementById('modal-backdrop');
let modalTitle: HTMLElement | null = document.getElementById('modal-title');
let submitBtn: HTMLElement | null = document.getElementById('submit-btn');
let taskForm: HTMLFormElement | null = document.getElementById('task-form') as HTMLFormElement;
let closeModalBtn: HTMLElement | null = document.getElementById('close-modal-btn')
let cancelBtn: HTMLElement | null = document.getElementById('cancel-btn')

type tStatus = "todo" | "inprogress" | "completed";

interface Task {
    id: string,
    title: string,
    priority: string,
    dueDate?: string,
    description?: string,
    status: tStatus,
    createdTime: Date;
}
let tasks: Task[] = JSON.parse(localStorage.getItem('tasks') || '[]');
tasks.map(task => { task.createdTime = new Date(task.createdTime) });


let taskCounter: number = 0;
if(tasks.length > 0){
    taskCounter = Number(tasks[tasks.length - 1]?.id.replace('#','')) + 1;
}

let editingTaskId: string | null = null;

openModalBtn?.addEventListener('click', () => {
    toggleModal(true)
})
closeModalBtn?.addEventListener('click', () => {
    toggleModal(false);
});
cancelBtn?.addEventListener('click', () => {
    toggleModal(false);
});
submitBtn?.addEventListener('click', function (event) {

    event.preventDefault();
    let title: string | null = (document.getElementById('task-title') as HTMLInputElement).value.trim();
    let priority: string | null = (document.getElementById('task-priority') as HTMLInputElement).value;
    let dueDate: string | null = (document.getElementById('task-date') as HTMLInputElement).value;
    let description: string | null = (document.getElementById('task-desc') as HTMLInputElement).value.trim();
    if (editingTaskId) {
        // edit existing task
        let task = tasks.find(t => t.id === editingTaskId);
        if (task) {
            task.title = title;
            task.priority = priority;
            task.dueDate = dueDate;
            task.description = description;
        }
    } else {
        // Add New Task
        const newTask: Task = {
            id: `#${String(taskCounter++).padStart(3, '0')}`,
            title: title,
            priority: priority,
            dueDate: dueDate,
            description: description,
            status: 'todo',
            createdTime: new Date()
        };
        tasks.push(newTask);
    }
    localStorage.setItem('tasks', JSON.stringify(tasks));

    renderBoard();
    toggleModal(false);

})



// Tell TypeScript that window have more functions
declare global {
    interface Window {
        moveTask: (id: string, newStatus: tStatus) => void;
        openEditModal: (id: string) => void;
        deleteTask: (id: string) => void;
    }
}

// Move Task Between Columns
window.moveTask = (id: string, newStatus: tStatus): void => {

    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        localStorage.setItem('tasks', JSON.stringify(tasks));

        renderBoard();
    }
};
// Open Edit Task Modal
window.openEditModal = (id: string): void => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    editingTaskId = id;
    (document.getElementById('task-title') as HTMLInputElement).value = task.title;
    (document.getElementById('task-priority') as HTMLInputElement).value = task.priority;
    (document.getElementById('task-date') as HTMLInputElement).value = task.dueDate || '';
    (document.getElementById('task-desc') as HTMLInputElement).value = task.description || '';

    modalTitle!.textContent = 'Edit Task';
    submitBtn!.textContent = 'Save Changes';

    toggleModal(true);

}
// Delete Task Action
window.deleteTask = (id: string): void => {
    tasks = tasks.filter(t => t.id !== id);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderBoard();
};
function toggleModal(toggleFalg: boolean): void {
    if (toggleFalg) {
        modalBackdrop?.classList.remove('hidden');
        modalBackdrop?.classList.add('flex');
    } else {
        modalBackdrop?.classList.add('hidden');
        modalBackdrop?.classList.remove('flex');
        editingTaskId = null;
        modalTitle!.innerHTML = 'Create New Task';
        submitBtn!.textContent = '+ Add Task';
        taskForm?.reset();
    }

}

// Render Board
function renderBoard(): void {
    let todoList: HTMLElement | null = document.getElementById('todo-list');
    let inProgressList: HTMLElement | null = document.getElementById('in-progress-list');
    let completedList: HTMLElement | null = document.getElementById('completed-list');

    const todoTasks = tasks.filter(t => t.status === 'todo');
    const inProgressTasks = tasks.filter(t => t.status === 'inprogress');
    const completedTasks = tasks.filter(t => t.status === 'completed');

    // Update Counts
    document.getElementById('todo-count')!.textContent = `${todoTasks.length} task${todoTasks.length === 1 ? '' : 's'}`;
    document.getElementById('in-progress-count')!.textContent = `${inProgressTasks.length} task${inProgressTasks.length === 1 ? '' : 's'}`;
    document.getElementById('completed-count')!.textContent = `${completedTasks.length} task${completedTasks.length === 1 ? '' : 's'}`;

    const getEmptyState = (): string => {
        return `
        <div class="flex flex-col items-center justify-center py-16 text-center text-gray-400">
          <div class="bg-gray-100 p-4 rounded-xl mb-3">
            <i class="fa-regular fa-folder-open text-3xl text-gray-300"></i>
          </div>
          <p class="text-sm font-semibold text-gray-500">No tasks yet</p>
          <p class="text-xs text-gray-400 mt-1">Click + to add one</p>
        </div>
      `;
    };

    const renderCards = (taskList: Task[]) => {
        return taskList.map(task => {
            let actionButtons = '';
            if (task.status === 'todo') {
                actionButtons = `
              <button onclick="moveTask('${task.id}', 'inprogress')" class="bg-amber-100 hover:bg-amber-200 text-amber-700 px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5">
                <i class="fa-solid fa-play text-[10px]"></i> Start
              </button>
              <button onclick="moveTask('${task.id}', 'completed')" class="bg-emerald-100 hover:bg-emerald-200 text-emerald-700 px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5">
                <i class="fa-solid fa-check text-[10px]"></i> Complete
              </button>
            `;
            } else if (task.status === 'inprogress') {
                actionButtons = `
              <button onclick="moveTask('${task.id}', 'todo')" class="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5">
                <i class="fa-solid fa-rotate-left text-[10px]"></i> To Do
              </button>
              <button onclick="moveTask('${task.id}', 'completed')" class="bg-emerald-100 hover:bg-emerald-200 text-emerald-700 px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5">
                <i class="fa-solid fa-check text-[10px]"></i> Complete
              </button>
            `;
            } else if (task.status === 'completed') {
                actionButtons = `
              <button onclick="moveTask('${task.id}', 'todo')" class="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5">
                <i class="fa-solid fa-rotate-left text-[10px]"></i> To Do
              </button>
              <button onclick="moveTask('${task.id}', 'inprogress')" class="bg-amber-100 hover:bg-amber-200 text-amber-700 px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5">
                <i class="fa-solid fa-play text-[10px]"></i> Start
              </button>
            `;
            }

            const doneBadge = task.status === 'completed' ? `
            <span class="bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1">
              <i class="fa-solid fa-check text-[8px]"></i> DONE
            </span>
          ` : '';

            return `
            <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <!-- Card Header with ID and Edit/Delete Actions -->
              <div class="flex justify-between items-center mb-1.5">
                <span class="text-xs text-gray-400 font-mono">${task.id}</span>
                <div class="flex items-center gap-2 text-gray-400">
                  <button onclick="openEditModal('${task.id}')" class="hover:text-gray-600 transition-colors p-1">
                    <i class="fa-solid fa-pen text-xs"></i>
                  </button>
                  <button onclick="deleteTask('${task.id}')" class="hover:text-red-500 transition-colors p-1">
                    <i class="fa-solid fa-trash text-xs"></i>
                  </button>
                </div>
              </div>

              <!-- Task Title -->
              <h3 class="font-bold text-gray-800 text-sm mb-3 ${task.status === 'completed' ? 'line-through' : ''}">${task.title}</h3>
              
              <!-- Priority & Status Badges -->
              
                ${prioStyle(task.priority)}
                ${doneBadge}
              </div>

              <!-- Timestamp -->
              <div class="flex items-center text-xs text-gray-400 mb-4">
                <i class="fa-regular fa-clock mr-1"></i> ${formatRelativeTime(task.createdTime)}
              </div>

              <!-- Movement Actions -->
              <div class="flex items-center gap-2 pt-2 border-t border-gray-50">
                ${actionButtons}
              </div>
            </div>
          `;
        }).join('');
    };

    todoList!.innerHTML = todoTasks.length ? renderCards(todoTasks) : getEmptyState();
    inProgressList!.innerHTML = inProgressTasks.length ? renderCards(inProgressTasks) : getEmptyState();
    completedList!.innerHTML = completedTasks.length ? renderCards(completedTasks) : getEmptyState();
}
function prioStyle(prio: string): string {
    const style: { bg: string, txt: string ,dot:string}[] = [
        { bg: `bg-blue-100`, txt: `text-blue-700`, dot:`bg-blue-500` },
        { bg: `bg-amber-100`, txt: `text-amber-700`, dot:`bg-amber-500`},
        { bg: `bg-red-100`, txt: `text-red-700`, dot:`bg-red-500` }
    ]
    let styleIndx: number = 1;
    switch (prio) {
        case 'LOW': styleIndx = 0; break;
        case 'MEDUIM': styleIndx = 1; break;
        case 'HIGH': styleIndx = 2; break;
    }
    return `
    <div class="flex items-center gap-2 mb-3" >
        <span class="${style[styleIndx]!.bg} ${style[styleIndx]!.txt} text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1" >
            <span class="w-1.5 h-1.5 rounded-full ${style[styleIndx]!.dot}" > </span>
                  ${prio}
    </span>`
}

function formatRelativeTime(dateInput: Date): string {
    const now = new Date();
    const past = new Date(dateInput);
    const msPerMinute = 60 * 1000;
    const msPerHour = msPerMinute * 60;
    const msPerDay = msPerHour * 24;
    const msPerWeek = msPerDay * 7;
    const msPerMonth = msPerDay * 30.44; // Average days in a month

    let elapsed = now.getTime() - past.getTime();
    let formatTime: string = '';
    if (elapsed < msPerMinute) {
        formatTime = 'just now';
    } else if (elapsed < msPerHour) {
        formatTime = Math.floor(elapsed / msPerMinute) + 'm ago';
    } else if (elapsed < msPerDay) {
        formatTime = Math.floor(elapsed / msPerHour) + 'h ago';
    } else if (elapsed < msPerWeek) {
        formatTime = Math.floor(elapsed / msPerDay) + 'd ago';
    } else if (elapsed < msPerMonth) {
        formatTime = Math.floor(elapsed / msPerWeek) + 'w ago';
    } else {
        formatTime = Math.floor(elapsed / msPerMonth) + 'm ago';
    }
    return formatTime;
}
// Initial Board Render
renderBoard();


