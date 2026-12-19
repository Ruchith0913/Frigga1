import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import TaskListPage from './pages/TaskListPage.jsx';
import TaskFormPage from './pages/TaskFormPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('taskpilot-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('taskpilot-theme', theme);
    } catch {
      // Storage can be unavailable in private browsing; the theme still works for this session.
    }
  }, [theme]);

  return (
    <div className="app-shell">
      <Sidebar theme={theme} onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))} />

      <div className="workspace">
        <main className="main-content">
          <Routes>
            <Route path="/" element={<TaskListPage view="list" />} />
            <Route path="/board" element={<TaskListPage view="board" />} />
            <Route path="/tasks/new" element={<TaskFormPage mode="create" />} />
            <Route path="/tasks/:id/edit" element={<TaskFormPage mode="edit" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <footer className="footer">TaskPilot &middot; Built with React, Express and MongoDB</footer>
      </div>
    </div>
  );
}

export default App;
