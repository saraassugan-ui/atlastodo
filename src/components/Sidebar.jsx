import React from 'react';
import '../styles/Sidebar.css';

export default function Sidebar({
  lists,
  selectedList,
  setSelectedList,
  sidebarOpen,
  setSidebarOpen,
  user,
  onLogout,
  theme,
  toggleTheme,
  onAddList,
  newListName,
  setNewListName,
  showNewListInput,
  setShowNewListInput,
}) {
  const myTasks = [
    { id: 'my-day', icon: '☀️', label: 'My Day' },
    { id: 'important', icon: '⭐', label: 'Important' },
    { id: 'planned', icon: '📅', label: 'Planned' },
    { id: 'assigned', icon: '👤', label: 'Assigned to me' },
  ];

  return (
    <>
      <div className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="sidebar-title">
            <h2>≡ Atlas</h2>
          </div>
          <button
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        <div className="sidebar-content">
          {/* My Tasks Section */}
          <div className="sidebar-section">
            <div className="section-title">MY TASKS</div>
            <div className="section-items">
              {myTasks.map(task => (
                <button
                  key={task.id}
                  className={`sidebar-item ${selectedList === task.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedList(task.id);
                    if (window.innerWidth <= 768) setSidebarOpen(false);
                  }}
                >
                  <span className="icon">{task.icon}</span>
                  <span className="label">{task.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Lists Section */}
          <div className="sidebar-section">
            <div className="section-title-with-action">
              <span className="section-title">LISTS</span>
              <button
                className="add-list-btn"
                onClick={() => setShowNewListInput(!showNewListInput)}
                title="Add new list"
              >
                +
              </button>
            </div>

            {showNewListInput && (
              <div className="new-list-input">
                <input
                  type="text"
                  placeholder="List name"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      onAddList();
                    }
                  }}
                  autoFocus
                />
                <div className="new-list-actions">
                  <button onClick={onAddList}>Create</button>
                  <button onClick={() => {
                    setShowNewListInput(false);
                    setNewListName('');
                  }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="section-items">
              {lists.map(list => (
                <button
                  key={list.id}
                  className={`sidebar-item list-item ${selectedList === list.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedList(list.id);
                    if (window.innerWidth <= 768) setSidebarOpen(false);
                  }}
                  style={{ '--list-color': list.color }}
                >
                  <span className="list-icon">📋</span>
                  <span className="label">{list.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sidebar-footer">
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button className="user-info-btn" title={user?.email}>
            <span className="user-avatar">{user?.email?.[0]?.toUpperCase()}</span>
          </button>
          <button
            className="logout-btn"
            onClick={onLogout}
            title="Sign out"
          >
            🚪
          </button>
        </div>
      </div>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </>
  );
}
