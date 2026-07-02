# Atlas Todo - Complete Microsoft Todo Clone

A production-ready todo management application built with React, Firebase, and Vite. Features a modern UI inspired by Microsoft To Do with full task management capabilities.

## Features

### ✅ Task Management
- **Quick Add**: Add tasks directly from the top of the list
- **Inline Editing**: Click to edit task titles and descriptions
- **Checkbox Completion**: Mark tasks complete/incomplete with animation
- **Star Priority**: Mark tasks as important with a single click
- **Drag & Drop**: Reorder tasks by dragging (coming soon)
- **Context Menu**: Right-click for quick actions (edit, delete, mark important)
- **Batch Operations**: Select multiple tasks for bulk actions

### 📋 Task Details Panel
- **Title & Description**: Fully editable task content
- **Due Dates**: Date picker with visual indicators
- **Priority**: Mark as important or normal
- **Reminders**: Set multiple reminder types (5 min, 15 min, 1 hour, 1 day)
- **Notes**: Add detailed notes to tasks
- **Attachments**: Attach files to tasks
- **Status Tracking**: View creation and modification dates
- **List Assignment**: Assign tasks to different lists

### 📁 Lists & Organization
- **MY TASKS Section**
  - My Day: Tasks due today
  - Important: All starred tasks
  - Planned: Tasks with due dates
  - Assigned to me: Tasks assigned by others

- **LISTS Section**
  - Create custom lists (Work, Personal, etc.)
  - Color-coded lists for easy identification
  - Quick add new lists from sidebar

### 🎨 UI/UX Features
- **Dark/Light Theme**: Toggle between themes with persistent storage
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Smooth Animations**: 300ms transitions for all interactions
- **Collapsible Sidebar**: Save screen space on mobile devices
- **Search**: Real-time task search across all fields
- **Empty States**: Friendly messages when no tasks exist
- **Loading States**: Visual feedback for async operations
- **Error Handling**: User-friendly error messages

### 🔐 Authentication
- **Email/Password Auth**: Secure Firebase authentication
- **Sign Up/Sign In**: Easy onboarding flow
- **Auto-Logout**: Secure session management
- **Password Validation**: 6+ character requirement

### ⌨️ Keyboard Shortcuts
- **Ctrl/Cmd + N**: Create new task
- **Ctrl/Cmd + K**: Focus search
- **Ctrl/Cmd + 1**: My Day
- **Ctrl/Cmd + 2**: Important
- **Ctrl/Cmd + 3**: Planned
- **Ctrl/Cmd + 4**: Assigned to me
- **Ctrl/Cmd + 5**: First custom list
- **Ctrl/Cmd + J**: Toggle sidebar
- **Ctrl/Cmd + D**: Delete selected task
- **Ctrl/Cmd + ,**: Toggle theme
- **Escape**: Deselect task and clear search

### 🌐 Real-time Sync
- **Firebase Realtime Database**: Instant sync across devices
- **Cloud Backup**: All tasks synced to cloud
- **Offline Support**: Local storage fallback (coming soon)
- **Auto-Save**: Changes saved automatically

### 📱 Mobile Responsive
- **Bottom Navigation**: Quick access on mobile
- **Touch-Optimized**: Large touch targets
- **Sidebar Toggle**: Hamburger menu on small screens
- **Fluid Layout**: Adapts to all screen sizes
- **Portrait/Landscape**: Automatic layout adjustment

## Color Scheme

### Dark Mode (Default)
- **Background**: #1D1D1D
- **Sidebar**: #2D2D2D
- **Accent**: #0078D4 (Microsoft Blue)
- **Text**: #FFFFFF
- **Secondary Text**: #CCCCCC
- **Tertiary Text**: #999999

### Light Mode
- **Background**: #FFFFFF
- **Sidebar**: #F3F3F3
- **Accent**: #0078D4
- **Text**: #1D1D1D
- **Secondary Text**: #595959
- **Tertiary Text**: #999999

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Serve built app
npm run serve
```

### Firebase Setup

1. Create a Firebase project at https://firebase.google.com
2. Enable Realtime Database
3. Enable Email/Password Authentication
4. Create a `.env.local` file with your Firebase config:

```
VITE_FIREBASE_API_KEY=xxx
VITE_FIREBASE_AUTH_DOMAIN=xxx
VITE_FIREBASE_DATABASE_URL=xxx
VITE_FIREBASE_PROJECT_ID=xxx
VITE_FIREBASE_STORAGE_BUCKET=xxx
VITE_FIREBASE_MESSAGING_SENDER_ID=xxx
VITE_FIREBASE_APP_ID=xxx
VITE_FIREBASE_MEASUREMENT_ID=xxx
```

## Architecture

### Components
- **App.jsx**: Main entry point with auth state management
- **AuthScreen.jsx**: Login/Register UI
- **MainApp.jsx**: Main application container with keyboard shortcuts
- **Sidebar.jsx**: Navigation and list management
- **TaskList.jsx**: Task display and quick add
- **TaskItem.jsx**: Individual task with context menu
- **TaskDetailPanel.jsx**: Detailed task editor
- **LoadingScreen.jsx**: Loading state

### Styling
- **App.css**: Global styles and theme variables
- **AuthScreen.css**: Authentication UI
- **LoadingScreen.css**: Loading state styles
- **Sidebar.css**: Sidebar and navigation
- **TaskList.css**: Task list container
- **TaskItem.css**: Individual task styling
- **TaskDetailPanel.css**: Detail panel styling

### Firebase Structure
```
users/
  {uid}/
    tasks/
      {taskId}:
        - title
        - description
        - completed
        - important
        - dueDate
        - reminder
        - notes
        - attachments
        - listId
        - createdAt
        - updatedAt
    lists/
      {listId}:
        - name
        - color
        - createdAt
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- **Bundle Size**: ~402KB (gzipped: 122KB)
- **First Paint**: < 1s
- **Interactive**: < 2s
- **CSS**: 20.6KB (gzipped: 3.93KB)

## Security

- Firebase Authentication with email/password
- Real-time database rules (must be configured)
- No sensitive data in localStorage
- All API calls through Firebase SDK
- HTTPS-only in production

## Future Enhancements

- [ ] Offline support with Service Workers
- [ ] Task recurrence
- [ ] Shared tasks and collaboration
- [ ] Task history and undo
- [ ] Rich text editor for notes
- [ ] File attachments with cloud storage
- [ ] Email reminders
- [ ] Integration with calendar
- [ ] Voice notes
- [ ] Mobile app (Capacitor)

## Development

### Project Structure
```
src/
├── App.jsx                 # Main app
├── App.css                 # Global styles
├── main.jsx                # React entry
├── firebase.js             # Firebase config
├── components/             # React components
│   ├── AuthScreen.jsx
│   ├── MainApp.jsx
│   ├── Sidebar.jsx
│   ├── TaskList.jsx
│   ├── TaskItem.jsx
│   ├── TaskDetailPanel.jsx
│   └── LoadingScreen.jsx
└── styles/                 # Component styles
    ├── AuthScreen.css
    ├── Sidebar.css
    ├── TaskList.css
    ├── TaskItem.css
    ├── TaskDetailPanel.css
    ├── LoadingScreen.css
    └── MainApp.css
```

## Building for Mobile

### Android
```bash
npm run android
```

### iOS
```bash
npm run ios
```

## Troubleshooting

### Tasks not syncing
- Check Firebase connection
- Verify database rules allow read/write
- Check browser console for errors

### Styling issues
- Clear browser cache
- Hard refresh (Ctrl+Shift+R)
- Check theme setting

### Authentication fails
- Verify Firebase credentials in .env.local
- Check email format
- Ensure password is 6+ characters

## License

MIT License - Feel free to use this project for personal or commercial use.

## Support

For issues or questions, please open an issue on GitHub or contact support.

---

**Built with ❤️ using React, Firebase, and modern web technologies**
