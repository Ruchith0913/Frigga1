import Icon from './Icon.jsx';
import TaskCard from './TaskCard.jsx';

const COLUMNS = [
  { key: 'todo', label: 'To do', icon: 'list', tone: 'todo' },
  { key: 'in_progress', label: 'In progress', icon: 'clock', tone: 'progress' },
  { key: 'done', label: 'Done', icon: 'check', tone: 'done' },
];

function KanbanBoard({ tasks, onStatusChange, onDelete }) {
  return (
    <div className="kanban-board">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.key);

        return (
          <section key={column.key} className={`kanban-column column-${column.tone}`}>
            <header className="kanban-header">
              <span className="column-title">
                <Icon name={column.icon} size={16} />
                {column.label}
              </span>
              <span className="column-count">{columnTasks.length}</span>
            </header>
            <div className="kanban-list">
              {columnTasks.length === 0 ? (
                <p className="kanban-empty">Nothing here yet</p>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onStatusChange={onStatusChange}
                    onDelete={onDelete}
                    compact
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default KanbanBoard;
