import React, { useState } from 'react';
import '../styles/TaskDetailPanel.css';

export default function TaskDetailPanel({ task, onUpdate, onClose, lists, user }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [dueDate, setDueDate] = useState(task.dueDate || '');
  const [reminder, setReminder] = useState(task.reminder || '');
  const [notes, setNotes] = useState(task.notes || '');
  const [listId, setListId] = useState(task.listId || '');
  const [showAttachmentInput, setShowAttachmentInput] = useState(false);
  const isOwner = !user || task.createdBy === user.uid;

  const handleSave = async () => {
    const updates = {};
    if (title !== task.title) updates.title = title;
    if (description !== task.description) updates.description = description;
    if (dueDate !== task.dueDate) updates.dueDate = dueDate;
    if (reminder !== task.reminder) updates.reminder = reminder;
    if (notes !== task.notes) updates.notes = notes;
    if (listId !== task.listId) updates.listId = listId;

    if (Object.keys(updates).length > 0) {
      await onUpdate(task.id, updates);
    }
  };

  const handleTitleChange = (e) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    onUpdate(task.id, { title: newTitle });
  };

  const handleDescriptionChange = (e) => {
    const newDescription = e.target.value;
    setDescription(newDescription);
    onUpdate(task.id, { description: newDescription });
  };

  const handleNotesChange = (e) => {
    const newNotes = e.target.value;
    setNotes(newNotes);
    onUpdate(task.id, { notes: newNotes });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const getListName = (id) => {
    const list = lists.find(l => l.id === id);
    const myTasksLabels = {
      'my-day': 'My Day',
      'important': 'Important',
      'planned': 'Planned',
      'assigned': 'Assigned to me',
    };
    return myTasksLabels[id] || list?.name || 'Unknown';
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      const newAttachment = {
        name: file.name,
        size: file.size,
        type: file.type,
        url: reader.result,
        uploadedAt: new Date().toISOString()
      };
      
      const updatedAttachments = [...(task.attachments || []), newAttachment];
      onUpdate(task.id, { attachments: updatedAttachments });
      setShowAttachmentInput(false);
    };
    reader.readAsDataURL(file);
  };

  const createdDate = new Date(task.createdAt).toLocaleDateString();
  const updatedDate = new Date(task.updatedAt).toLocaleDateString();

  return (
    <div className="task-detail-panel">
      <div className="detail-header">
        <h2>Task Details</h2>
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="detail-content">
        <div className="detail-section">
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            className="detail-title-input"
            placeholder="Task title"
            disabled={!isOwner}
          />
        </div>

        <div className="detail-section">
          <label>Description</label>
          <textarea
            value={description}
            onChange={handleDescriptionChange}
            placeholder="Add description..."
            className="detail-textarea"
            rows="3"
            disabled={!isOwner}
          ></textarea>
        </div>

        <div className="detail-row">
          <div className="detail-section">
            <label>Due Date</label>
            <input
              type="date"
              value={formatDate(dueDate)}
              onChange={(e) => {
                const newDate = e.target.value ? new Date(e.target.value).toISOString() : '';
                setDueDate(newDate);
                onUpdate(task.id, { dueDate: newDate });
              }}
              className="detail-input"
              disabled={!isOwner}
            />
          </div>

          <div className="detail-section">
            <label>List</label>
            <select
              value={listId}
              onChange={(e) => {
                setListId(e.target.value);
                onUpdate(task.id, { listId: e.target.value });
              }}
              className="detail-input"
              disabled={!isOwner}
            >
              <option value="">Select list</option>
              {lists.map(list => (
                <option key={list.id} value={list.id}>{list.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="detail-row">
          <div className="detail-section">
            <label>Reminder</label>
            <select
              value={reminder}
              onChange={(e) => {
                setReminder(e.target.value);
                onUpdate(task.id, { reminder: e.target.value });
              }}
              className="detail-input"
              disabled={!isOwner}
            >
              <option value="">No reminder</option>
              <option value="on-time">On time</option>
              <option value="5-min-before">5 minutes before</option>
              <option value="15-min-before">15 minutes before</option>
              <option value="1-hour-before">1 hour before</option>
              <option value="1-day-before">1 day before</option>
            </select>
          </div>

          <div className="detail-section">
            <label>Priority</label>
            <button
              className={`priority-btn ${task.important ? 'active' : ''}`}
              onClick={() => onUpdate(task.id, { important: !task.important })}
              disabled={!isOwner}
            >
              {task.important ? '⭐ Important' : '☆ Not Important'}
            </button>
          </div>
        </div>

        <div className="detail-section">
          <label>Status</label>
          <select
            value={task.status || (task.completed ? 'completed' : 'active')}
            onChange={(e) => {
              const newStatus = e.target.value;
              onUpdate(task.id, { 
                status: newStatus,
                completed: newStatus === 'completed'
              });
            }}
            className="detail-input"
          >
            <option value="active">🔵 Active / To Do</option>
            <option value="in-progress">⏳ In Progress</option>
            <option value="completed">🟢 Completed</option>
          </select>
        </div>

        <div className="detail-section">
          <label>Notes</label>
          <textarea
            value={notes}
            onChange={handleNotesChange}
            placeholder="Add notes..."
            className="detail-textarea"
            rows="4"
          ></textarea>
        </div>

        <div className="detail-section">
          <label>Attachments</label>
          <div className="attachments-list">
            {task.attachments?.map((att, idx) => (
              <div key={idx} className="attachment-item">
                {att.url ? (
                  <a
                    href={att.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={att.name}
                    className="attachment-link"
                  >
                    📎 {att.name}
                  </a>
                ) : (
                  <span>📎 {att.name}</span>
                )}
                <button
                  onClick={() => {
                    const newAttachments = task.attachments.filter((_, i) => i !== idx);
                    onUpdate(task.id, { attachments: newAttachments });
                  }}
                  className="remove-attachment"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <button
            className="add-attachment-btn"
            onClick={() => setShowAttachmentInput(!showAttachmentInput)}
          >
            + Add attachment
          </button>
          {showAttachmentInput && (
            <div style={{ marginTop: '8px' }}>
              <input
                type="file"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                id="file-upload"
              />
              <label htmlFor="file-upload" className="add-attachment-btn" style={{ display: 'block', cursor: 'pointer', textAlign: 'center' }}>
                📁 Choose File
              </label>
            </div>
          )}
        </div>

        <div className="detail-meta">
          <div className="meta-item">
            <small>Created {createdDate}</small>
          </div>
          <div className="meta-item">
            <small>Updated {updatedDate}</small>
          </div>
          <div className="meta-item">
            <small>Status: {task.completed ? '✓ Completed' : '⏳ Active'}</small>
          </div>
        </div>
      </div>
    </div>
  );
}
