import React, { useState, useRef } from 'react';
import TaskItem from './TaskItem';
import '../styles/TaskList.css';

export default function TaskList({
  tasks,
  selectedTask,
  onSelectTask,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onReorderTasks,
  listTitle,
  searchQuery,
  setSearchQuery,
  sidebarOpen,
  setSidebarOpen,
  user,
}) {
  const [newTaskText, setNewTaskText] = useState('');
  const [draggedTask, setDraggedTask] = useState(null);
  const containerRef = useRef(null);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    // Open the full modal instead of quick add
    onAddTask(''); // Trigger modal opening
    setNewTaskText('');
  };

  const handleDragStart = (task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (targetTask) => {
    if (!draggedTask || draggedTask.id === targetTask.id) return;
    
    const draggedIndex = tasks.findIndex(t => t.id === draggedTask.id);
    const targetIndex = tasks.findIndex(t => t.id === targetTask.id);
    
    if (draggedIndex === -1 || targetIndex === -1) return;

    const newTasks = [...tasks];
    const [removed] = newTasks.splice(draggedIndex, 1);
    newTasks.splice(targetIndex, 0, removed);
    
    onReorderTasks(newTasks);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
  };

  const completedTasks = tasks.filter(t => t.completed);
  const incompleteTasks = tasks.filter(t => !t.completed);

  return (
    <div className="task-list-container">
      <div className="task-list-header">
        <button
          className="hamburger-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
        <h1 className="list-title">{listTitle}</h1>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      <div className="task-list-content" ref={containerRef}>
        <form className="quick-add-form" onSubmit={handleAddTask}>
          <div className="quick-add-input-group">
            <button type="button" className="add-task-icon">+</button>
            <input
              type="text"
              placeholder="Add a task..."
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              className="quick-add-input"
            />
            <button type="submit" className="add-task-submit">Add</button>
          </div>
        </form>

        <div className="tasks-container">
          {incompleteTasks.length === 0 && completedTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✨</div>
              <p>No tasks yet</p>
              <small>Add one above to get started</small>
            </div>
          ) : (
            <>
              {incompleteTasks.length > 0 && (
                <div className="active-tasks">
                  {incompleteTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => handleDragStart(task)}
                      onDragOver={handleDragOver}
                      onDrop={() => handleDrop(task)}
                      onDragEnd={handleDragEnd}
                    >
                      <TaskItem
                        task={task}
                        isSelected={selectedTask?.id === task.id}
                        onSelect={() => onSelectTask(task)}
                        onToggleComplete={() =>
                          onUpdateTask(task.id, { completed: !task.completed })
                        }
                        onToggleImportant={() =>
                          onUpdateTask(task.id, { important: !task.important })
                        }
                        onDelete={() => onDeleteTask(task.id)}
                        user={user}
                      />
                    </div>
                  ))}
                </div>
              )}

              {completedTasks.length > 0 && (
                <div className="completed-tasks">
                  <div className="completed-header">
                    Completed {completedTasks.length}
                  </div>
                  {completedTasks.map((task) => (
                    <div key={task.id}>
                      <TaskItem
                        task={task}
                        isSelected={selectedTask?.id === task.id}
                        onSelect={() => onSelectTask(task)}
                        onToggleComplete={() =>
                          onUpdateTask(task.id, { completed: !task.completed })
                        }
                        onToggleImportant={() =>
                          onUpdateTask(task.id, { important: !task.important })
                        }
                        onDelete={() => onDeleteTask(task.id)}
                        user={user}
                      />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
