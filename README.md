# Atlas Todo 🌌

A premium, high-fidelity, responsive Single-Page Application (SPA) designed for task management. Atlas Todo is written in vanilla HTML5, CSS3, and ES6 JavaScript, resulting in instantaneous page loads, offline accessibility, and zero external package dependencies.

## Key Features

- **Rich Visual Aesthetics**: Glassmorphic UI container layers, smooth CSS animations, neon accent glows, and fully customized controls.
- **Bi-directional Theme Engines**: Dark mode (deep obsidian & glowing violet accents) and Light mode (clean milk-glass & vibrant violet contrast).
- **Analytics Dashboard**: Visualize productivity trends, category distribution, and completion rates with interactive charts.
- **Task Reminders**: Desktop notifications for approaching deadlines for both tasks and subtasks.
- **Advanced Subtasks**: Individual due dates and drag-and-drop reordering for granular task management.
- **Productivity Streaks**: Tracks consecutive daily task completions.
- **Dashboard Metrics**: Dynamic SVG progress ring tracking completed tasks.
- **Data Persistence**: Real-time Supabase cloud synchronization with LocalStorage fallbacks.

## File Structure

```
todo-app/
├── index.html   # HTML5 Semantic Skeleton
├── style.css    # Responsive Grid, Theme tokens, Animations
├── app.js       # Audio Synth, State controllers, Rendering Pipeline
└── README.md    # Guide Documentation
```

## Running the Application

Since this application does not require compile or build steps, you can run it in two ways:

1. **Direct File System**: Double-click `index.html` or open it directly in any modern browser (Chrome, Edge, Safari, Firefox).
2. **Local HTTP Server**: For a production-like experience (and to ensure Web Audio API context starts optimally), run a lightweight server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node (npx)
   npx serve
   ```
   Then open `http://localhost:8000` (python) or the address displayed by `serve`.
