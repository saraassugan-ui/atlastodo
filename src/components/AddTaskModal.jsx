import React, { useState } from 'react';
import '../styles/AddTaskModal.css';

export default function AddTaskModal({ isOpen, onClose, onAddTask, listId }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'normal',
    assignee: '',
    category: '',
    subtasks: [],
    tags: [],
  });

  const [newSubtask, setNewSubtask] = useState('');
  const [newTag, setNewTag] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (newSubtask.trim()) {
      setFormData(prev => ({
        ...prev,
        subtasks: [...prev.subtasks, { title: newSubtask, completed: false }]
      }));
      setNewSubtask('');
    }
  };

  const handleRemoveSubtask = (index) => {
    setFormData(prev => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== index)
    }));
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    if (newTag.trim()) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (index) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Please enter a task title');
      return;
    }

    setLoading(true);
    try {
      // Convert date string to ISO format
      let dueDateISO = null;
      if (formData.dueDate) {
        const dueDate = new Date(formData.dueDate);
        dueDateISO = dueDate.toISOString();
      }

      const taskData = {
        title: formData.title.trim(),
        description: formData.description,
        dueDate: dueDateISO,
        priority: formData.priority,
        assignee: formData.assignee,
        assigneeEmail: formData.assignee,
        category: formData.category,
        subtasks: formData.subtasks,
        tags: formData.tags,
        important: formData.priority === 'urgent',
      };

      await onAddTask(taskData);

      // Reset form
      setFormData({
        title: '',
        description: '',
        dueDate: '',
        priority: 'normal',
        assignee: '',
        category: '',
        subtasks: [],
        tags: [],
      });
      setError('');
      onClose();
    } catch (err) {
      console.error('Task creation error:', err);
      let errorMessage = 'Failed to create task';
      
      if (err.code === 'PERMISSION_DENIED') {
        errorMessage = 'Permission Denied - Check Firebase database rules';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Task</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {error && (
          <div className="modal-error">
            <span>⚠️ {error}</span>
            <button onClick={() => setError('')}>✕</button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Task Title *</label>
            <input
              id="title"
              type="text"
              name="title"
              placeholder="What needs to be done?"
              value={formData.title}
              onChange={handleChange}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Add more details about this task..."
              value={formData.description}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dueDate">📅 Due Date</label>
              <input
                id="dueDate"
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="low">🟢 Low</option>
                <option value="normal">🔵 Normal</option>
                <option value="high">🟡 High</option>
                <option value="urgent">🔴 Urgent</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="assignee">👤 Assign To (Email)</label>
              <input
                id="assignee"
                type="email"
                name="assignee"
                placeholder="john@example.com"
                value={formData.assignee}
                onChange={handleChange}
              />
              {formData.assignee && (
                <small className="assign-note">
                  📬 Notification will be sent to {formData.assignee}
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="category">📁 Category</label>
              <input
                id="category"
                type="text"
                name="category"
                placeholder="Work, Personal, etc."
                value={formData.category}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Subtasks</label>
            <div className="subtask-input">
              <input
                type="text"
                placeholder="Add a subtask..."
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddSubtask(e)}
              />
              <button type="button" onClick={handleAddSubtask}>Add</button>
            </div>
            {formData.subtasks.length > 0 && (
              <div className="subtasks-list">
                {formData.subtasks.map((subtask, index) => (
                  <div key={index} className="subtask-item">
                    <span>☐ {subtask.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(index)}
                      className="remove-btn"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Tags</label>
            <div className="tag-input">
              <input
                type="text"
                placeholder="Add a tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTag(e)}
              />
              <button type="button" onClick={handleAddTag}>Add</button>
            </div>
            {formData.tags.length > 0 && (
              <div className="tags-list">
                {formData.tags.map((tag, index) => (
                  <span key={index} className="tag">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(index)}
                      className="remove-tag"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? '⏳ Creating...' : '✨ Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
