# ApplyTrack

ApplyTrack has a responsive React/Vite frontend connected to its Express/MongoDB API. Applications shown on the dashboard are loaded from the database.

## Frontend

Start the frontend with `npm run dev` and build it with `npm run build`.

- `index.html` — document metadata, ApplyTrack browser title, briefcase favicon reference, and React mount element.
- `public/favicon.svg` — briefcase browser-tab icon in the ApplyTrack palette.
- `src/App.jsx` — routed Applications and Insights pages and shared React state. `useEffect` loads records from the API when the page opens and when search/status filters change; `useState` tracks records, loading, errors, and modal state; `useMemo` sorts the visible records. Statistics are calculated from the full API result, not only the filtered table.
- `src/App.css` — dashboard layout, responsive component styles, and modal styling.
- `src/index.css` — global reset, shared color tokens, typography, and focus styles. Palette: `#FBEBDA`, `#C092AD`, and `#92745B`.
- `src/main.jsx` — loads global styles and mounts the app inside React Router's `BrowserRouter` for browser-history navigation.
- `src/components/Sidebar.jsx` — brand, workspace identity, and route-aware Applications and Insights navigation.
- `src/components/DashboardHeader.jsx` — current-route breadcrumb; search and add controls appear on the Applications page.
- `src/components/StatCard.jsx` — reusable application statistic card.
- `src/components/InsightsCharts.jsx` — Recharts status donut and weekly application bar chart derived from all loaded database records.
- `src/components/ApplicationsTable.jsx` — application table with server-side status filtering, recent/earlier sorting, loading feedback, and delete controls; rows become labeled cards on tablet and mobile widths.
- `src/components/UpcomingReminders.jsx` — highlights saved next steps due today or within seven days.
- `src/components/StatusBadge.jsx` — status-colored selector that saves status changes through the update API.
- `src/components/AddApplicationModal.jsx` — validated add form with a saving indicator and API error feedback.
- `src/components/EditApplicationDetailsModal.jsx` — edits an application's job link, note, next step, and reminder date through the existing PUT route.
- `src/components/DeleteApplicationDialog.jsx` — styled Yes/No confirmation before an application is deleted.
- `src/services/apiClient.js` — shared Axios client, API URL configuration, timeout, and readable network/server errors.
- `src/services/applicationsApi.js` — functions for listing, creating, updating, and deleting applications using the existing backend routes; converts MongoDB `_id` into the frontend's `id`.

Set `VITE_API_URL` in a frontend `.env` file to override the API base URL (default: `http://localhost:5000/api`). The value should include `/api`. The frontend calls `GET /applications` with optional `search` and `status` query parameters, `POST /applications`, `PUT /applications/:id`, and `DELETE /applications/:id`. Create and edit operations only update the UI after the API responds successfully. A status change reloads the page after the PUT succeeds, so the refreshed dashboard reads the saved status from MongoDB. If the API is unavailable, the dashboard shows an error rather than replacing database records with sample data.

The browser routes are `/`, `/applications`, and `/insights`. The home route and unknown paths redirect to `/insights`, making Insights the first page when the app opens at its root URL. `/applications` shows only the searchable application table, and `/insights` shows the four database-derived statistic cards, a status breakdown, and applications by week for the last eight weeks. Refreshing an explicit route such as `/applications` keeps that route. When deploying, configure the web host to serve `index.html` for these client-side routes so direct URL visits and refreshes work.

## Backend

The Express/MongoDB API is implemented in the `server/` directory using MVC (models hold data rules, controllers implement request behavior, and routes map URLs to controller functions).

## Backend setup

1. Install the backend packages: `npm install --prefix server`
2. Copy `server/.env.example` to `server/.env`.
3. Set `MONGODB_URI` in `server/.env` to your MongoDB connection string. The example uses a local MongoDB database.
4. Start the API: `npm run dev --prefix server` (or `npm start --prefix server`).
5. The API listens on port `5000` by default. Change `PORT` or `CLIENT_ORIGIN` in `server/.env` if needed.

Never commit `server/.env`; it may contain database credentials. `.env.example` contains safe configuration names and defaults only.

## API endpoints

All API routes start with `/api`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check whether the API process is responding. |
| POST | `/api/applications` | Create an application. |
| GET | `/api/applications` | List applications; optional `search` and `status` query filters. |
| PUT | `/api/applications/:id` | Update one or more application fields. |
| DELETE | `/api/applications/:id` | Delete an application. |

Example list filters: `/api/applications?search=designer&status=Interview`. Search checks company, role, and location. Supported statuses are `Applied`, `Assessment`, `Interview`, `Offer`, and `Rejected`; types are `Internship`, `Full-time`, `Part-time`, and `Contract`.

Send JSON for create and update requests. Create requires `company`, `role`, `type`, `status`, and `appliedAt`; `location`, `jobLink`, `notes`, `nextStep`, and `nextStepAt` are optional. `jobLink` must be a valid HTTP(S) URL when provided; `nextStepAt` must be a valid date. Update accepts any non-empty subset of editable fields, including job details and reminder fields. Successful list responses have `{ "data": [], "count": 0 }`; one-record responses have a `data` object. Errors return a JSON `error` and, for model validation, `details`.

## Backend file guide

- `server/package.json` — backend-only dependencies and start, development, and test commands; separate from frontend dependencies.
- `server/server.js` — loads the private environment file, connects to MongoDB, and starts listening only after a successful connection.
- `server/app.js` — configures JSON parsing, CORS, the health route, API routes, and shared error handling. `createApp` accepts a model so route behavior can be tested independently.
- `server/config/db.js` — validates that a MongoDB URI is configured and opens the Mongoose connection.
- `server/models/Application.js` — defines the MongoDB document shape, including optional job links, notes, next steps, and reminder dates, required fields, string trimming, allowed types/statuses, and automatic timestamps.
- `server/controllers/applicationController.js` — validates request input and implements create, list/search/filter, update, and delete behavior.
- `server/routes/applicationRoutes.js` — maps HTTP methods and URL paths to controller functions.
- `server/middleware/errorHandler.js` — formats malformed JSON, validation failures, invalid ids, unknown routes, and unexpected errors into JSON responses.
- `server/.env.example` — safe template for local environment variables; copy it to `.env` and add a real connection URI there.
- `server/tests/applicationApi.test.js` — HTTP tests for the API using an in-memory model, so endpoint behavior can be tested without MongoDB credentials.

## Tests

Run API tests with `npm test --prefix server`. They use a small in-memory model and do not require MongoDB to be running. Run `npm run build` to build the Vite frontend.
