# Quick Start Guide - Atlas Todo

## 🚀 Setup in 5 Minutes

### Step 1: Firebase Setup

1. Go to https://firebase.google.com
2. Click "Go to Console"
3. Create a new project called "Atlas Todo"
4. Create a Realtime Database (US region, test mode)
5. Enable Email/Password Authentication
6. Copy your Firebase config

### Step 2: Configure Environment

Create `.env.local` in the project root:

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### Step 3: Install & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app opens at `http://localhost:5173`

### Step 4: Test the App

1. **Sign Up**: Create an account with email & password
2. **Add Task**: Type in the quick add box at the top
3. **Try Features**:
   - Click checkbox to complete
   - Click star to mark important
   - Click task to open details panel
   - Right-click for context menu
   - Try keyboard shortcuts (Ctrl+K, Ctrl+N, etc)

---

## 📋 Feature Quick Tour

### Add Tasks
- Type in the "Add a task..." box
- Press Enter or click Add
- Tasks appear immediately

### Organize Tasks
- **My Day**: Tasks due today
- **Important**: Starred tasks
- **Planned**: Tasks with due dates
- **Custom Lists**: Create your own

### Task Details
- Click a task to open the detail panel
- Edit title, description, due date
- Add reminders, notes, attachments
- Change priority or list

### Search
- Press Ctrl+K or click search box
- Search across all tasks and descriptions
- Results filter instantly

### Theme
- Click sun/moon icon in sidebar
- Dark mode is default
- Choice is saved

### Keyboard Shortcuts
- Ctrl+N: New task
- Ctrl+K: Search
- Ctrl+1-4: Switch lists
- Ctrl+J: Toggle sidebar
- Escape: Close panel
- See FEATURES.md for all shortcuts

---

## 🔧 Build for Production

### Web
```bash
npm run build
# Output in ./www folder
```

### Mobile (Capacitor)
```bash
# Android
npm run android

# iOS
npm run ios
```

---

## 🆘 Troubleshooting

### Tasks not appearing?
- Check Firebase connection
- Verify .env.local has correct keys
- Check browser console for errors
- Try logging out and back in

### Firebase errors?
- Verify database rules allow read/write:
  ```json
  {
    "rules": {
      "users": {
        "$uid": {
          ".read": "$uid === auth.uid",
          ".write": "$uid === auth.uid"
        }
      }
    }
  }
  ```

### Styling issues?
- Clear browser cache (Ctrl+Shift+Delete)
- Hard refresh (Ctrl+Shift+R)
- Restart dev server

### Can't login?
- Email must be valid format
- Password must be 6+ characters
- Check firebase allows email/password auth

---

## 📂 Project Structure

```
todo-app/
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   ├── firebase.js
│   ├── components/
│   │   ├── AuthScreen.jsx
│   │   ├── MainApp.jsx
│   │   ├── Sidebar.jsx
│   │   ├── TaskList.jsx
│   │   ├── TaskItem.jsx
│   │   ├── TaskDetailPanel.jsx
│   │   └── LoadingScreen.jsx
│   └── styles/
│       ├── AuthScreen.css
│       ├── MainApp.css
│       ├── Sidebar.css
│       ├── TaskList.css
│       ├── TaskItem.css
│       ├── TaskDetailPanel.css
│       └── LoadingScreen.css
├── index.html
├── package.json
├── vite.config.js
├── FEATURES.md
└── IMPLEMENTATION.md
```

---

## 💡 Tips & Tricks

### Power User Mode
- Use keyboard shortcuts for speed
- Right-click tasks for context menu
- Drag tasks to reorder (in progress)
- Filter by list to focus work

### Organization
- Create lists for different projects
- Use My Day for daily focus
- Star important tasks
- Add due dates for deadlines

### Mobile
- Swipe to toggle sidebar
- Use bottom buttons on mobile
- Tap tasks to expand details
- Landscape mode works great

---

## 📖 Learn More

- **FEATURES.md** - Complete feature list
- **IMPLEMENTATION.md** - Technical details
- **Firebase Docs** - https://firebase.google.com/docs
- **React Docs** - https://react.dev
- **Vite Docs** - https://vitejs.dev

---

## 🎉 That's It!

Your Atlas Todo app is ready to use. Enjoy!

For support, check the documentation files or open an issue.

---

**Happy Task Management! ✨**
