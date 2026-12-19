import { NavLink, Route, Routes } from 'react-router-dom';
import TaskListPage from './pages/TaskListPage.jsx';
import TaskFormPage from './pages/TaskFormPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function App() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/" className="brand" end>
            <span className="brand-mark">TP</span>
            <span className="brand-name">TaskPilot</span>
          </NavLink>
          <nav className="nav">
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Tasks
            </NavLink>
            <NavLink to="/tasks/new" className={({ isActive }) => (isActive ? 'nav-link nav-cta active' : 'nav-link nav-cta')}>
              + New Task
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<TaskListPage />} />
          <Route path="/tasks/new" element={<TaskFormPage mode="create" />} />
          <Route path="/tasks/:id/edit" element={<TaskFormPage mode="edit" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>TaskPilot &middot; A simple MERN task tracker</p>
      </footer>
    </div>
  );
}

export default App;
