import React, { useState } from 'react';
import '../styles/TaskItem.css';

export default function TaskItem({
  task,
  isSelected,
  onSelect,
  onToggleComplete,
  onToggleImportant,
  onDelete,
  user,
}) {
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPos, setContextMenuPos] = useState({ x: 0, y: 0 });
  const isOwner = !user || task.createdBy === user.uid;

  const handleContextMenu = (e) => {
    e.preventDefault();
    setContextMenuPos({ x: e.clientX, y: e.clientY });
    setShowContextMenu(true);
  };

  const handleDeleteClick = () => {
    if (confirm('Delete this task?')) {
      onDelete();
    }
    setShowContextMenu(false);
  };

  const getDueDate = () => {
    if (!task.dueDate) return null;
    const date = new Date(task.dueDate);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  };

  const isOverdue = () => {
    if (!task.dueDate || task.completed) return false;
    return new Date(task.dueDate) < new Date();
  };

  return (
    <>
      <div
        className={`task-item ${task.completed ? 'completed' : ''} ${isSelected ? 'selected' : ''}`}
        onClick={onSelect}
        onContextMenu={handleContextMenu}
      >
        <div className="task-left">
          <button
            className={`checkbox ${task.completed ? 'checked' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete();
            }}
            aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
          >
            {task.completed && '✓'}
          </button>
        </div>

        <div className="task-content" onClick={onSelect}>
          <div className="task-title">{task.title}</div>
          {task.description && (
            <div className="task-description">{task.description}</div>
          )}
          <div className="task-meta">
            {task.dueDate && (
              <span className={`due-date ${isOverdue() ? 'overdue' : ''}`}>
                📅 {getDueDate()}
              </span>
            )}
            {task.reminder && (
              <span className="reminder">🔔</span>
            )}
            {task.notes && (
              <span className="has-notes">📝</span>
            )}
            {task.attachments?.length > 0 && (
              <span className="has-attachments">📎 {task.attachments.length}</span>
            )}
            {task.assignee && user && (
              <span className="assignee-badge">
                👤 {task.assignee.toLowerCase() === user.email?.toLowerCase() 
                  ? (task.creatorEmail && task.creatorEmail.toLowerCase() === user.email?.toLowerCase() ? 'Self' : `From: ${task.creatorEmail || 'Owner'}`) 
                  : `Assigned to: ${task.assignee}`}
              </span>
            )}
          </div>
        </div>

        <div className="task-right">
          {isOwner ? (
            <button
              className={`star-btn ${task.important ? 'starred' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleImportant();
              }}
              aria-label={task.important ? 'Remove from important' : 'Add to important'}
            >
              {task.important ? '⭐' : '☆'}
            </button>
          ) : (
            task.important && <span style={{ fontSize: '16px', padding: '4px' }}>⭐</span>
          )}
        </div>
      </div>

      {showContextMenu && (
        <>
          <div
            className="context-menu-overlay"
            onClick={() => setShowContextMenu(false)}
          ></div>
          <div
            className="context-menu"
            style={{
              top: `${contextMenuPos.y}px`,
              left: `${contextMenuPos.x}px`,
            }}
          >
            <button onClick={onSelect}>View Details</button>
            {isOwner && (
              <button onClick={() => {
                onToggleImportant();
                setShowContextMenu(false);
              }}>
                {task.important ? 'Remove important' : 'Mark important'}
              </button>
            )}
            <button onClick={() => {
              onToggleComplete();
              setShowContextMenu(false);
            }}>
              {task.completed ? 'Mark incomplete' : 'Mark complete'}
            </button>
            {isOwner && (
              <>
                <div className="context-menu-divider"></div>
                <button className="delete-option" onClick={handleDeleteClick}>
                  Delete
                </button>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
