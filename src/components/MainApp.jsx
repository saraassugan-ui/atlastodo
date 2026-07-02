import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { database, auth } from '../firebase';
import { ref, push, set, update, remove, onValue } from 'firebase/database';
import { signOut } from 'firebase/auth';
import Sidebar from './Sidebar';
import TaskList from './TaskList';
import TaskDetailPanel from './TaskDetailPanel';
import AddTaskModal from './AddTaskModal';
import Notification from './Notification';
import '../styles/MainApp.css';

export default function MainApp({ user, theme, toggleTheme }) {
  const [tasks, setTasks] = useState([]);
  const [lists, setLists] = useState([]);
  const [selectedList, setSelectedList] = useState('my-day');
  const [selectedTask, setSelectedTask] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [searchQuery, setSearchQuery] = useState('');
  const [newListName, setNewListName] = useState('');
  const [showNewListInput, setShowNewListInput] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [notification, setNotification] = useState(null);

  const isInitialLoad = useRef(true);
  const currentTasksRef = useRef([]);
  const notifiedTasks = useRef(new Set());

  const showSystemNotification = useCallback(async (title, body) => {
    if (Capacitor.isNativePlatform()) {
      try {
        const hasPermission = await LocalNotifications.checkPermissions();
        if (hasPermission.display !== 'granted') {
          await LocalNotifications.requestPermissions();
        }
        await LocalNotifications.schedule({
          notifications: [
            {
              title,
              body,
              id: Math.floor(Math.random() * 1000000),
            }
          ]
        });
      } catch (e) {
        console.warn('Native Local Notification failed:', e);
      }
    } else {
      if (!('Notification' in window)) return;
      if (Notification.permission === 'granted') {
        try {
          new Notification(title, { body });
        } catch (e) {
          console.warn('System Notification failed:', e);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      LocalNotifications.requestPermissions().catch(err => console.warn('Native notifications permission check failed:', err));
    } else if ('Notification' in window && typeof Notification.requestPermission === 'function' && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission().catch(err => console.warn('Notification permission request failed:', err));
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const tasksRef = ref(database, 'tasks');
    const unsubscribe = onValue(tasksRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.entries(data)
        .map(([id, v]) => ({ id, ...v }))
        .filter(t => t.createdBy === user.uid || (t.assignee && user.email && t.assignee.toLowerCase() === user.email.toLowerCase()));

      if (!isInitialLoad.current) {
        list.forEach(newTask => {
          const oldTask = currentTasksRef.current.find(t => t.id === newTask.id);
          
          if (oldTask) {
            // Task already existed. Check if completion status changed to true
            if (newTask.completed && !oldTask.completed) {
              // Case 1: I am the creator, and the assignee completed it
              if (newTask.createdBy === user.uid && newTask.assignee && user.email && newTask.assignee.toLowerCase() !== user.email.toLowerCase()) {
                setNotification({
                  message: `✅ Task "${newTask.title}" was completed by ${newTask.assignee}`,
                  type: 'success',
                  duration: 6000,
                });
                showSystemNotification('Task Completed', `"${newTask.title}" was completed by ${newTask.assignee}`);
              }
              // Case 2: I am the assignee, and the creator completed it
              else if (newTask.assignee && user.email && newTask.assignee.toLowerCase() === user.email.toLowerCase() && newTask.createdBy !== user.uid) {
                setNotification({
                  message: `✅ Task "${newTask.title}" was completed by ${newTask.creatorEmail || 'owner'}`,
                  type: 'success',
                  duration: 6000,
                });
                showSystemNotification('Task Completed', `"${newTask.title}" was completed by ${newTask.creatorEmail || 'owner'}`);
              }
            }
          } else {
            // Task is brand new! Check if assigned to me by someone else
            const isAssignedToMe = newTask.assignee && user.email && newTask.assignee.toLowerCase() === user.email.toLowerCase();
            const isCreatedByOther = newTask.createdBy !== user.uid;
            
            if (isAssignedToMe && isCreatedByOther) {
              setNotification({
                message: `📬 You have been assigned a new task: "${newTask.title}" by ${newTask.creatorEmail || 'another user'}`,
                type: 'assign',
                duration: 6000,
              });
              showSystemNotification('New Task Assigned', `"${newTask.title}" assigned to you by ${newTask.creatorEmail || 'another user'}`);
            }
          }
        });
      } else {
        isInitialLoad.current = false;
      }

      currentTasksRef.current = list;
      setTasks(list);
    });
    return unsubscribe;
  }, [user, showSystemNotification]);

  useEffect(() => {
    if (!user) return;
    const listsRef = ref(database, `users/${user.uid}/lists`);
    const unsubscribe = onValue(listsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const listArray = Object.entries(data).map(([id, v]) => ({ id, ...v }));
      setLists(listArray);
    });
    return unsubscribe;
  }, [user]);

  useEffect(() => {
    if (tasks.length === 0) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    tasks.forEach(task => {
      if (task.completed || !task.dueDate) return;
      
      const due = new Date(task.dueDate);
      due.setHours(0, 0, 0, 0);
      
      const isToday = due.getTime() === today.getTime();
      const isOverdue = due.getTime() < today.getTime();
      
      if ((isToday || isOverdue) && !notifiedTasks.current.has(task.id)) {
        const prefix = isToday ? '⚠️ Due Today' : '🚨 Overdue';
        const message = `${prefix}: "${task.title}" is due ${isToday ? 'today' : 'on ' + due.toLocaleDateString()}`;
        
        setNotification({
          message,
          type: 'error',
          duration: 8000
        });
        
        showSystemNotification(isToday ? 'Task Due Today' : 'Task Overdue', message);
        notifiedTasks.current.add(task.id);
      }
    });
  }, [tasks, showSystemNotification]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + K: Search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-input');
        if (searchInput) searchInput.focus();
      }

      // Ctrl/Cmd + N: New task
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        const quickAddInput = document.querySelector('.quick-add-input');
        if (quickAddInput) quickAddInput.focus();
      }

      // Ctrl/Cmd + 1-5: Switch lists
      if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        const myTasks = ['my-day', 'important', 'planned', 'assigned'];
        const index = parseInt(e.key) - 1;
        if (index < myTasks.length) {
          setSelectedList(myTasks[index]);
        }
      }

      // Ctrl/Cmd + J: Toggle sidebar
      if ((e.ctrlKey || e.metaKey) && e.key === 'j') {
        e.preventDefault();
        setSidebarOpen(prev => !prev);
      }

      // Escape: Deselect task
      if (e.key === 'Escape') {
        setSelectedTask(null);
        setSearchQuery('');
      }

      // Ctrl/Cmd + D: Delete selected task
      if ((e.ctrlKey || e.metaKey) && e.key === 'd' && selectedTask) {
        e.preventDefault();
        if (confirm('Delete this task?')) {
          deleteTask(selectedTask.id);
        }
      }

      // Ctrl/Cmd + ,: Toggle theme
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        toggleTheme();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTask, toggleTheme]);

  const addTask = useCallback(async (taskData, listId = selectedList) => {
    if (!taskData.title?.trim() || !user) return;
    try {
      const newRef = push(ref(database, 'tasks'));
      const now = new Date().toISOString();
      const isAssignedList = listId === 'assigned';
      const assigneeVal = isAssignedList ? user.email : (taskData.assignee || null);
      const assigneeEmailVal = isAssignedList ? user.email : (taskData.assigneeEmail || null);

      await set(newRef, {
        title: taskData.title.trim(),
        description: taskData.description || '',
        listId,
        completed: false,
        important: taskData.important || false,
        priority: taskData.priority || 'normal',
        dueDate: taskData.dueDate || null,
        reminder: taskData.reminder || null,
        notes: taskData.notes || '',
        attachments: taskData.attachments || [],
        subtasks: taskData.subtasks || [],
        assignee: assigneeVal,
        assigneeEmail: assigneeEmailVal,
        category: taskData.category || null,
        tags: taskData.tags || [],
        createdBy: user.uid,
        creatorEmail: user.email || '',
        createdAt: now,
        updatedAt: now,
      });

      // Show notification for task creation
      setNotification({
        message: '✨ Task created successfully!',
        type: 'success',
        duration: 3000,
      });

      // If task is assigned to someone, show assignment notification
      if (taskData.assignee) {
        setTimeout(() => {
          setNotification({
            message: `📬 Notification sent to ${taskData.assignee}`,
            type: 'assign',
            duration: 3000,
          });
        }, 500);
      }
    } catch (err) {
      setNotification({
        message: '❌ Failed to create task: ' + err.message,
        type: 'error',
        duration: 5000,
      });
    }
  }, [user, selectedList]);

  const updateTask = useCallback(async (taskId, updates) => {
    if (!user) return;
    const taskRef = ref(database, `tasks/${taskId}`);
    await update(taskRef, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  }, [user]);

  const deleteTask = useCallback(async (taskId) => {
    if (!user) return;
    const taskRef = ref(database, `tasks/${taskId}`);
    await remove(taskRef);
    setSelectedTask(null);
  }, [user]);

  const addList = useCallback(async () => {
    if (!newListName.trim() || !user) return;
    const newRef = push(ref(database, `users/${user.uid}/lists`));
    await set(newRef, {
      name: newListName.trim(),
      color: '#0078D4',
      createdAt: new Date().toISOString(),
    });
    setNewListName('');
    setShowNewListInput(false);
  }, [user, newListName]);

  const getFilteredTasks = () => {
    let filtered = tasks;

    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (selectedList) {
      case 'my-day':
        // Show tasks due today OR without a due date (new tasks)
        return filtered.filter(t => {
          // Exclude tasks assigned to someone else
          if (t.assignee && user.email && t.assignee.toLowerCase() !== user.email.toLowerCase()) {
            return false;
          }

          // Show if due date is today
          if (t.dueDate) {
            const due = new Date(t.dueDate);
            due.setHours(0, 0, 0, 0);
            if (due.getTime() === today.getTime()) return true;
          }
          
          // Show if no due date (recently created)
          if (!t.dueDate) return true;
          
          return false;
        });
      case 'important':
        return filtered.filter(t => t.important && (!t.assignee || (user.email && t.assignee.toLowerCase() === user.email.toLowerCase())));
      case 'planned':
        return filtered.filter(t => t.dueDate && (!t.assignee || (user.email && t.assignee.toLowerCase() === user.email.toLowerCase())));
      case 'assigned':
        return filtered.filter(t => t.assignee && user.email && t.assignee.toLowerCase() === user.email.toLowerCase());
      default:
        return filtered.filter(t => t.listId === selectedList);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleReorderTasks = (newTasks) => {
    const reorderPromises = newTasks.map((task, index) =>
      updateTask(task.id, { order: index })
    );
    Promise.all(reorderPromises).catch(err => console.error('Reorder failed:', err));
  };

  return (
    <div className="main-app">
      <Sidebar
        lists={lists}
        selectedList={selectedList}
        setSelectedList={setSelectedList}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        user={user}
        onLogout={handleLogout}
        theme={theme}
        toggleTheme={toggleTheme}
        onAddList={addList}
        newListName={newListName}
        setNewListName={setNewListName}
        showNewListInput={showNewListInput}
        setShowNewListInput={setShowNewListInput}
      />

      <div className="main-content">
        <TaskList
          tasks={getFilteredTasks()}
          selectedTask={selectedTask}
          onSelectTask={setSelectedTask}
          onAddTask={(taskData) => {
            if (typeof taskData === 'string') {
              // Simple string input - open modal
              setShowAddTaskModal(true);
            } else {
              // Full form data from modal
              addTask(taskData);
            }
          }}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
          onReorderTasks={handleReorderTasks}
          listTitle={getListTitle()}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          user={user}
        />

        {selectedTask && (
          <TaskDetailPanel
            task={selectedTask}
            onUpdate={updateTask}
            onClose={() => setSelectedTask(null)}
            lists={lists}
            user={user}
          />
        )}
      </div>

      <AddTaskModal
        isOpen={showAddTaskModal}
        onClose={() => setShowAddTaskModal(false)}
        onAddTask={addTask}
        listId={selectedList}
      />

      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          duration={notification.duration}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );

  function getListTitle() {
    const titles = {
      'my-day': 'My Day',
      'important': 'Important',
      'planned': 'Planned',
      'assigned': 'Assigned to me',
    };
    if (titles[selectedList]) return titles[selectedList];
    const list = lists.find(l => l.id === selectedList);
    return list?.name || 'Tasks';
  }
}
