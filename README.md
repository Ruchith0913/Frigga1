# TaskPilot

TaskPilot is a full-stack MERN task management dashboard for personal or project work. It helps users capture tasks, move them through a Kanban workflow, and spot overdue or upcoming items through a visual dashboard.

This project was built as a practical MERN assessment submission.

## Problem Statement

When tasks are scattered across notes and messages, it is easy to lose track of priorities, due dates, and progress. TaskPilot solves this by providing a single place to create, view, update, filter, and complete tasks.

## Features

- **Create tasks** with title, description, status, priority, category, and due date.
- **View tasks** in a responsive card/list view with key details and priority indicators.
- **Kanban board view** with `To do`, `In progress`, and `Done` columns for a workflow-style overview.
- **Edit tasks** and update task information through a validated form.
- **Quick status updates** directly from task cards or board cards.
- **Delete tasks** with a confirmation prompt and icon-based actions.
- **Search and filters** by text, status, priority, and sort order (newest, oldest, due date).
- **Dashboard summary** showing total, to-do, in-progress, done, overdue, and due-soon counts.
- **Insights panel** with completion rate, priority mix, upcoming deadlines, and recently added tasks.
- **Light/dark theme toggle** with the preference saved in browser storage.
- **Validation & error handling** on both client and server (required fields, invalid IDs/dates, API errors).
- **User-friendly states** for loading, empty results, and server/network errors.

## Tech Stack

### Frontend
- React.js (Vite)
- React Router DOM
- CSS (custom responsive styling)
- Fetch API for HTTP requests

### Backend
- Node.js
- Express.js
- Mongoose
- CORS
- dotenv

### Database
- MongoDB (local MongoDB or MongoDB Atlas)

## Project Structure

```text
Frigga1/
├── client/                     # React frontend (Vite)
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── api/
│       │   └── tasks.js        # API client (fetch wrappers)
│       ├── components/
│       │   ├── Icon.jsx            # Reusable inline SVG icons
│       │   ├── Sidebar.jsx         # Responsive sidebar navigation + theme toggle
│       │   ├── StatsBar.jsx        # Dashboard summary cards
│       │   ├── TaskCard.jsx        # Task display + actions
│       │   ├── TaskFilters.jsx     # Search/filter/sort controls
│       │   ├── KanbanBoard.jsx     # Three-column workflow board
│       │   ├── InsightsPanel.jsx   # Progress, priority, deadlines, activity
│       │   └── ProgressRing.jsx    # CSS completion indicator
│       ├── pages/
│       │   ├── TaskListPage.jsx    # Dashboard + list/board views
│       │   ├── TaskFormPage.jsx    # Create/edit task form
│       │   └── NotFoundPage.jsx    # 404 page
│       ├── App.jsx             # Routes and layout
│       ├── main.jsx            # React entry point
│       └── index.css           # Responsive light/dark theme styles
├── server/                     # Express backend
│   ├── .env.example
│   ├── package.json
│   ├── index.js                # Server entry point
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── models/
│   │   └── Task.js             # Mongoose Task schema/model
│   ├── controllers/
│   │   └── taskController.js   # Request handlers / business logic
│   ├── routes/
│   │   └── taskRoutes.js       # API route definitions
│   └── middleware/
│       ├── asyncHandler.js     # Async error wrapper
│       └── errorHandler.js     # 404 + centralized error handling
├── .gitignore
└── README.md
```

## Application Architecture

- The **React client** renders the UI, manages form/filter state, and calls the backend through a small API module (`client/src/api/tasks.js`).
- The **Express server** exposes REST endpoints under `/api/tasks`, validates input, and handles errors consistently.
- The **controller layer** contains task business logic (CRUD, filtering, stats).
- The **Mongoose model** defines the Task schema, defaults, enums, and field validation.
- **MongoDB** stores task documents.
- Data flow: `React UI -> API client (fetch) -> Express route -> controller -> Mongoose model -> MongoDB` and back as JSON.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/tasks` | List tasks (supports `search`, `status`, `priority`, `category`, `sort`) |
| GET | `/api/tasks/stats` | Task summary counts |
| GET | `/api/tasks/:id` | Get a single task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task (full update) |
| PATCH | `/api/tasks/:id` | Partially update a task (e.g., status) |
| DELETE | `/api/tasks/:id` | Delete a task |

## Setup and Installation

### Prerequisites
- Node.js (v18+ recommended; tested with Node v26)
- npm
- MongoDB installed locally **or** a MongoDB Atlas connection string

### 1. Clone the repository
```bash
git clone https://github.com/Ruchith0913/Frigga1.git
cd Frigga1
```

### 2. Install backend dependencies
```bash
cd server
npm install
```

### 3. Configure backend environment
Create `server/.env` from the example:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Default `server/.env` values:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/taskpilot
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

To use MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### 4. Install frontend dependencies
```bash
cd ../client
npm install
```

### 5. (Optional) Configure frontend API URL
The frontend defaults to `http://localhost:5000/api`. To override it, create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

Start the backend and frontend in separate terminals.

### Terminal 1 — Backend
```bash
cd server
npm run dev
```
The API runs at `http://localhost:5000`.

> If MongoDB is not installed locally and you do not want to use Atlas yet, run `npm run dev:memory` instead. This starts a temporary in-memory MongoDB, seeds a few sample tasks, and lets the full app work locally. Data resets when the process stops.

### Terminal 2 — Frontend
```bash
cd client
npm run dev
```
The app runs at `http://localhost:5173`.

### Production-style backend start
```bash
cd server
npm start
```

## How to Use

1. Open `http://localhost:5173`.
2. Click **+ New task** to create a task.
3. Use search, status, priority, and sort controls to filter tasks.
4. Change a task's status directly from the task card.
5. Click **Edit** to update task details.
6. Click **Delete** to remove a task (with confirmation).
7. Review the summary cards for totals, overdue, and due-soon tasks.

## Screenshots / Demo

### Task dashboard / list view

![TaskPilot dashboard and task list](./docs/screenshots/dashboard.png)

### Create / edit task form

![TaskPilot task form](./docs/screenshots/task-form.png)

### Kanban board view

![TaskPilot Kanban board](./docs/screenshots/board.png)

> The screenshots above were captured with sample data in a local development environment.

## Testing & Validation Performed

### Automated API tests

An automated integration suite uses Node's built-in test runner, Supertest, and an in-memory MongoDB:

```bash
cd server
npm test
```

Covered tests:
- Health check response.
- Full create → list → get → update → delete workflow.
- Create payload validation (missing title, short title, invalid enum, invalid date).
- Invalid ObjectId and missing task handling (400/404).
- Search, status/priority/category filters, due-date sorting, regex-safe search, and stats.
- Empty PATCH payload rejection and unknown route 404 handling.

### Manual testing

Manual testing was performed on the main workflows:

- **Create task:** valid task creation; required-title validation; max-length checks.
- **Read/list:** tasks load from MongoDB; empty state shown when no tasks exist.
- **Filter/search:** status/priority/search/sort query combinations return expected results.
- **Update:** edit form saves changes; inline status update (PATCH) reflects immediately.
- **Delete:** delete confirmation works; deleted task is removed from list and DB.
- **API validation:** invalid task ID returns 400; missing task returns 404; invalid payload returns validation errors.
- **Error handling:** UI shows friendly error message when backend is unreachable.
- **Build check:** frontend production build (`npm run build`) completes successfully.

## Known Limitations

- No authentication/multi-user support (single-user local task tracker).
- No frontend component test suite (API integration tests and manual UI testing are documented above).
- No pagination (suitable for small personal task lists).
- Due-soon is calculated as tasks due within the next 3 days.
- Requires MongoDB to be running/accessible before starting the backend.

## AI Development Experience (Code0)

I used the **Code0 VS Code Extension** during development to speed up implementation while keeping full control over the final code.

- Extension: [Code0 for VS Code](https://marketplace.visualstudio.com/items?itemName=frigga.code0)

### Code0-assisted development activities (3–5)

> Replace/confirm the details below with your actual Code0 prompts and observations before submission. Keep only what you personally used and verified.

1. **Task schema & validation design (backend)**
   - **How Code0 helped:** Asked Code0 to draft a Mongoose `Task` schema with sensible fields (title, description, status, priority, category, dueDate, timestamps) and validation rules.
   - **What I independently verified:** Reviewed the generated schema against requirements, confirmed enum values/defaults, checked required/maxlength rules, and tested invalid payloads against the API.
   - **Outcome:** A clean `Task` model with consistent validation used by create/update endpoints.

2. **Express CRUD API scaffolding**
   - **How Code0 helped:** Used Code0 to scaffold Express routes/controller structure for task CRUD and stats endpoints.
   - **What I independently verified:** Read every route/controller, verified HTTP methods/status codes, tested endpoints with real requests, and fixed/adjusted validation and error responses where needed.
   - **Outcome:** Working REST API (`/api/tasks`, `/api/tasks/:id`, `/api/tasks/stats`) with consistent JSON responses.

3. **React task form (create/edit)**
   - **How Code0 helped:** Used Code0 to generate an initial React form for creating and editing tasks with controlled inputs.
   - **What I independently verified:** Checked state handling, added/confirmed client-side validation, tested create/edit flows in the browser, and ensured API errors display correctly.
   - **Outcome:** A reusable task form page that supports both create and edit modes.

4. **Filtering/search UI and API query wiring**
   - **How Code0 helped:** Asked Code0 for a filter bar (search, status, priority, sort) and the corresponding query-parameter wiring.
   - **What I independently verified:** Traced filter state -> API params -> MongoDB query, tested combinations manually, and confirmed empty/loading states behaved correctly.
   - **Outcome:** Task list filtering/search/sort works end-to-end.

5. **Debugging & refactor pass**
   - **How Code0 helped:** Used Code0 to spot edge cases (invalid ObjectId handling, empty update payloads, date formatting) and suggest small refactors.
   - **What I independently verified:** Reproduced issues locally, reviewed the suggested changes line-by-line, applied only correct fixes, and re-tested the affected flows.
   - **Outcome:** More robust error handling and clearer UI behavior for edge cases.

## Notes on AI Usage

AI (Code0) was used as a development assistant. All generated suggestions were reviewed, tested, and adjusted to ensure I understood the implementation and that the final application works correctly.
