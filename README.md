# DevTrack — Lightweight Issue & Sprint Tracker

DevTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application built to help software teams and developers track bugs, tasks, and sprint progress in one centralized place.

## Features
- **Issue Tracking:** Create, view, edit, and delete software issues.
- **Status Workflow:** Track issues across `Todo`, `In Progress`, and `Done` stages.
- **Priority & Categorization:** Assign priorities and filter/search issues quickly.
- **Persistent Storage:** All issues are stored in MongoDB Atlas via Mongoose.
- **Validation & Error Handling:** Server-side input validation and structured error responses.

## Technologies Used
- **Frontend:** React.js, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose

## Application Architecture
```text
DevTrack/
├── client/                  # React.js frontend (Vite)
│   ├── src/
│   │   ├── App.jsx          # Main application UI & state
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
└── server/                  # Node.js + Express.js backend
    ├── server.js            # Express server, routes, and MongoDB connection
    ├── .env                 # Environment variables (not committed)
    └── package.json
```

## Setup & Installation

### Prerequisites
- Node.js (v20.19+ recommended)
- MongoDB Atlas account (or local MongoDB)

### 1. Backend Setup
```bash
cd server
npm install
```
Create a `.env` file in `server/` with:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

### 2. Frontend Setup
```bash
cd client
npm install
```

## Running the Application
1. Start the backend server:
   ```bash
   cd server
   npm start
   ```
2. Start the frontend dev server (in a new terminal):
   ```bash
   cd client
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

## Known Limitations
- No user authentication/login system in this version.
- Drag-and-drop between columns is not implemented; status updates use buttons/forms.

## Screenshots / Demonstration
![DevTrack Board](screenshots/DevTrack.png)

## AI Development Experience (Code0)
I used the **CodeZero AI IDE (Code0)** VS Code extension (`frigga.code0`) during development for the following tasks:

### CodeZero Usage and Independent Verification
CodeZero was used as an AI-assisted code understanding and review tool during development. It analysed existing source files, explained implementation details, and suggested potential improvements to user experience and error handling.

No automatic code modifications were applied by CodeZero. All implementation decisions and code verification were handled independently. The suggestions received during the review activities were documented in this README.

1. **Task 1 — API Route & Mongoose Schema Understanding**
   - **How Code0 helped:** Explained how `server/routes/issueRoutes.js` and `server/models/Issue.js` work together using the MVC pattern, including how routes call Mongoose methods (`find`, `create`, `findByIdAndUpdate`, `findByIdAndDelete`) and how schema validation is enforced.
   - **What I independently verified:** Checked each endpoint in `issueRoutes.js` against the `Issue` schema fields (`title`, `description`, `status`, `priority`, `tags`, `assignee`, `comments`) and tested creating/updating issues in the running app.
   - **Outcome:** Confirmed clean separation between HTTP routing and database persistence.

2. **Task 2 — Error Handling & Edge-Case Review**
   - **How Code0 helped:** Reviewed `server/middleware/errorHandler.js` and identified that while `ValidationError` and `CastError` were handled, production error logging, structured error codes, and custom error classes were areas to watch.
   - **What I independently verified:** Tested invalid issue submissions (e.g., short title) and verified that the middleware returned structured `400` JSON responses with `details`.
   - **Outcome:** Validated that common API and Mongoose errors are handled gracefully without crashing the server.

3. **Task 3 — Frontend UX & Error-Handling Review**
   - **How Code0 helped:** Reviewed `client/src/App.jsx` and suggested adding toast notifications for non-blocking feedback and a confirmation dialog before deleting issues.
   - **What I independently verified:** Tested the current inline `error`/`formError` alerts and delete flow in the browser at `http://localhost:5173`.
   - **Outcome:** Documented these UX enhancements as next-step improvements while keeping the core workflow clean and functional.

4. **Task 4 — Express Middleware Order & DB Connection Verification**
   - **How Code0 helped:** Verified `server/server.js` middleware ordering (`cors` → `express.json` → routes → `notFound` → `errorHandler`) and confirmed that MongoDB connection failures log the error and exit cleanly.
   - **What I independently verified:** Tested starting the server with an invalid `MONGO_URI` first and then with the valid MongoDB Atlas URI, confirming it exits on failure and listens on port `5000` on success.
   - **Outcome:** Confirmed reliable startup and error-handling flow in the backend.

5. **Task 5 — Vite `/api` Proxy Configuration Understanding**
   - **How Code0 helped:** Explained how `client/vite.config.js` forwards `/api` requests from the React dev server (`localhost:5173`) to the Express backend (`localhost:5000`) while preserving paths and query parameters.
   - **What I independently verified:** Created, filtered, and updated issues in the browser and confirmed requests routed cleanly to `localhost:5000` without CORS issues.
   - **Outcome:** Verified seamless local full-stack communication between React and Express.
