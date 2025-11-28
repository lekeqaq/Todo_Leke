<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

const tasks = ref<Task[]>([]);
const newTaskInput = ref('');
const messageBox = ref<{ text: string; type: 'success' | 'error' | 'info'; visible: boolean }>({
  text: '',
  type: 'info',
  visible: false,
});

// Load tasks from localStorage
onMounted(() => {
  const savedTasks = localStorage.getItem('todo-tasks');
  if (savedTasks) {
    try {
      tasks.value = JSON.parse(savedTasks);
    } catch (e) {
      console.error('Failed to load tasks', e);
    }
  }
});

// Save tasks to localStorage whenever they change
watch(tasks, (newTasks) => {
  localStorage.setItem('todo-tasks', JSON.stringify(newTasks));
}, { deep: true });

const getTaskDateLabel = (timestamp: number) => {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today.getTime());
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return '今天';
  } else if (date.toDateString() === yesterday.toDateString()) {
    return '昨天';
  } else {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }
};

const groupedTasks = computed(() => {
  const result: { label: string; tasks: Task[] }[] = [];
  
  // Sort by time (newest first) to determine group order
  const sortedByTime = [...tasks.value].sort((a: Task, b: Task) => b.createdAt - a.createdAt);

  sortedByTime.forEach((task: Task) => {
    const label = getTaskDateLabel(task.createdAt);
    let group: { label: string; tasks: Task[] } | undefined;
    for (let i = 0; i < result.length; i++) {
      if (result[i].label === label) {
        group = result[i];
        break;
      }
    }
    
    if (!group) {
      group = { label, tasks: [] };
      result.push(group);
    }
    group.tasks.push(task);
  });

  return result.map(group => {
    // Sort within group: completed last, then by creation time (oldest first like before)
    const sorted = group.tasks.sort((a: Task, b: Task) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      return a.createdAt - b.createdAt;
    });
    return { label: group.label, tasks: sorted };
  });
});

const showMessage = (text: string, type: 'success' | 'error' | 'info') => {
  messageBox.value = { text, type, visible: true };
  setTimeout(() => {
    messageBox.value.visible = false;
  }, 3000);
};

const addTask = () => {
  const text = newTaskInput.value.trim();
  if (!text) {
    showMessage('请输入待办事项内容', 'error');
    return;
  }

  const newTask: Task = {
    id: crypto.randomUUID(),
    text,
    completed: false,
    createdAt: Date.now(),
  };

  tasks.value.push(newTask);
  newTaskInput.value = '';
  showMessage(`任务 "${text}" 已添加`, 'success');
};

const toggleTask = (taskId: string) => {
  const tasksArr = tasks.value;
  let task: Task | undefined;
  for (let i = 0; i < tasksArr.length; i++) {
    if (tasksArr[i].id === taskId) {
      task = tasksArr[i];
      break;
    }
  }
  
  if (task) {
    task.completed = !task.completed;
    showMessage(`任务状态已切换为 ${task.completed ? '完成' : '未完成'}`, 'info');
  }
};

const deleteTask = (taskId: string) => {
  const tasksArr = tasks.value;
  let index = -1;
  for (let i = 0; i < tasksArr.length; i++) {
    if (tasksArr[i].id === taskId) {
      index = i;
      break;
    }
  }
  
  if (index !== -1) {
    tasks.value.splice(index, 1);
    showMessage('任务已删除', 'error');
  }
};

// Window controls
const minimizeWindow = () => {
  if (window.electronAPI) {
    window.electronAPI.minimize();
  } else {
    showMessage('最小化操作被模拟 (浏览器环境)', 'info');
  }
};

const closeWindow = () => {
  if (window.electronAPI) {
    window.electronAPI.close();
  } else {
    showMessage('关闭操作被模拟 (浏览器环境)', 'error');
  }
};

// Border colors for tasks
const borderColors = ['border-red-400', 'border-primary-accent', 'border-yellow-400', 'border-blue-400'];
const getBorderColor = (index: number) => borderColors[index % borderColors.length];

</script>

<template>
  <div class="w-full max-w-sm lg:max-w-md bg-secondary-bg p-6 rounded-[2rem] shadow-3xl transform hover:shadow-xl transition-all duration-300 ease-in-out relative">
    
    <!-- Window Controls -->
    <div class="flex justify-end pb-4 -mt-2 drag-region">
      <div class="flex space-x-2 no-drag">
        <button @click="minimizeWindow" class="w-3 h-3 bg-green-500 rounded-full hover:ring-1 hover:ring-green-400 transition-colors duration-150 focus:outline-none focus:ring-green-400" title="最小化"></button>
        <button @click="closeWindow" class="w-3 h-3 bg-red-500 rounded-full hover:ring-1 hover:ring-red-400 transition-colors duration-150 focus:outline-none focus:ring-red-400" title="关闭"></button>
      </div>
    </div>

    <!-- Header -->
    <header class="mb-6 flex justify-between items-start select-none drag-region">
      <div>
        <h1 class="text-3xl font-extrabold text-primary-accent mb-1 flex items-center">
          <svg class="w-8 h-8 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
          待办小组件
        </h1>
        <p class="text-sm text-gray-500 font-medium">今天也要元气满满哦！</p>
      </div>
      <button class="w-10 h-10 bg-gradient-to-br from-pink-400 to-red-500 rounded-full shadow-lg hover:scale-105 transition-transform duration-200 focus:outline-none focus:ring-4 focus:ring-pink-300 flex items-center justify-center">
        <span class="text-white text-lg font-bold">😊</span>
      </button>
    </header>

    <!-- Input Area -->
    <div class="mb-6 flex gap-3">
      <input 
        v-model="newTaskInput" 
        @keydown.enter="addTask"
        type="text" 
        placeholder="输入新的待办事项..." 
        class="flex-grow p-3 border-2 border-indigo-200 rounded-xl focus:ring-2 focus:ring-primary-accent focus:border-primary-accent transition-all duration-200 text-gray-700 placeholder-gray-400 shadow-inner outline-none"
      >
      <button @click="addTask" class="bg-primary-accent text-white p-3 rounded-xl font-semibold shadow-lg hover:bg-indigo-700 transition-colors duration-200 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-primary-accent/50">
        添加
      </button>
    </div>

    <!-- Task List -->
    <div class="task-list h-96 overflow-y-auto pr-2 space-y-6">
      <div v-if="tasks.length === 0" class="text-center py-8 text-lg text-gray-500 bg-secondary-bg p-4 rounded-xl shadow-inner">
        🎉 恭喜！所有任务已完成。现在添加一个新任务吧！
      </div>

      <div v-for="group in groupedTasks" :key="group.label">
        <h3 class="text-sm font-bold text-gray-400 sticky top-0 bg-secondary-bg z-10 py-2 pl-1">{{ group.label }}</h3>
        <div class="space-y-4 pt-2">
          <div 
            v-for="(task, index) in group.tasks" 
            :key="task.id"
            :class="[
              'flex items-center bg-task-card p-4 rounded-xl shadow-md border-l-4 transition-all duration-300',
              getBorderColor(index),
              task.completed ? 'opacity-50 line-through text-completed-text' : 'hover:shadow-lg'
            ]"
          >
            <input 
              type="checkbox" 
              :checked="task.completed" 
              @change="toggleTask(task.id)"
              :class="[
                'form-checkbox h-5 w-5 rounded-full mr-4 cursor-pointer',
                task.completed ? 'text-green-500 border-green-300 focus:ring-green-400' : 'text-primary-accent border-indigo-300 focus:ring-primary-accent'
              ]"
            >
            <span :class="['flex-grow truncate', task.completed ? '' : 'text-gray-800 font-medium']" :title="task.text">{{ task.text }}</span>
            <button @click="deleteTask(task.id)" class="ml-4 text-gray-300 hover:text-red-500 transition-colors duration-200 p-1 rounded-full hover:bg-red-50">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
        </div>
      </div>

      <div v-if="tasks.length > 0" class="text-center py-4 text-sm text-gray-400">
        — 到底啦，没有更多任务了 —
      </div>
    </div>

    <!-- Message Box -->
    <Transition name="toast">
      <div 
        v-if="messageBox.visible"
        :class="[
          'absolute bottom-8 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-2xl shadow-lg text-sm font-medium text-white z-50 flex items-center gap-2 max-w-[85%] w-auto text-center break-words',
          messageBox.type === 'success' ? 'bg-green-500' : messageBox.type === 'error' ? 'bg-red-500' : 'bg-indigo-500'
        ]"
      >
        {{ messageBox.text }}
      </div>
    </Transition>

  </div>
</template>


