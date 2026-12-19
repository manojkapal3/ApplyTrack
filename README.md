# ApplyTrack – Internship Application Tracker

**A MERN Stack application to manage, organize and track internship and job applications.**

ApplyTrack helps students keep track of their job and internship applications in one place. Users can add application details, monitor application statuses, manage follow-up reminders, and view application statistics through an interactive dashboard.

## Features

- **Dashboard:** View application statistics and insights.
- **Application Management:** Add, view, edit and delete applications.
- **Status Tracking:** Track applications through Applied, Assessment, Interview, Offer and Rejected stages.
- **Search:** Search applications by company, role and location.
- **Filtering:** Filter applications by their current status.
- **Sorting:** Organize applications by recent or earlier application dates.
- **Upcoming Reminders:** View follow-up tasks due today or within the next seven days.
- **Application Insights:** Visualize application status distribution and weekly application activity.
- **Form Validation:** Validate required fields, dates and job links.
- **Responsive Design:** Use the dashboard on desktop, tablet and mobile devices.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development server and build tool |
| JavaScript | Application logic |
| CSS | Responsive UI styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| Axios | Frontend-backend communication |
| React Router | Client-side navigation |
| Recharts | Dashboard charts |
| Lucide React | Icons |
| Git and GitHub | Version control |

## Application Architecture

ApplyTrack follows a client-server architecture.

```text
          REACT FRONTEND
             (Vite)
                |
                |
          Axios Requests
                |
                v
       NODE.JS + EXPRESS
           REST APIs
                |
                v
          MONGOOSE
                |
                v
            MONGODB
```

### Project Structure

```text
ApplyTrack/
│
├── public/
│
├── src/
│   ├── components/
│   ├── constants/
│   ├── hooks/
│   ├── services/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── index.html
├── package.json
└── README.md
```

### Architecture Explanation

**Frontend (`src/`)**
- `components/` – Reusable UI components, forms, dialogs and dashboard elements.
- `services/` – Axios configuration and API communication.
- `hooks/` – Reusable React hooks.
- `constants/` – Application status constants.
- `App.jsx` – Main application and page-level state management.

**Backend (`server/`)**
- `config/` – MongoDB connection configuration.
- `controllers/` – Application business logic and API handling.
- `models/` – Mongoose database schemas and validation.
- `routes/` – Express API routes.
- `middleware/` – Error handling and request processing.
- `tests/` – Backend API tests.

## Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm.
- MongoDB Community Server or an accessible MongoDB database.
- Git.
- Visual Studio Code (recommended).

MongoDB Compass is optional and can be used to inspect database records.

### 1. Clone the repository

```bash
git clone https://github.com/manojkapal3/ApplyTrack.git
```

Navigate into the project:

```bash
cd ApplyTrack
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Install backend dependencies

```bash
npm install --prefix server
```

### 4. Configure environment variables

Create your backend environment file by copying the example.

In Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

Open `server/.env` and configure:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/applytrack
CLIENT_ORIGIN=http://localhost:5173
```

Make sure your MongoDB service is running before starting the backend.

**Important:** Never upload your actual `.env` file, database credentials or private secrets to GitHub.

### 5. Run the backend

Open a terminal in the project root:

```bash
npm run dev --prefix server
```

The backend will run at:

```text
http://localhost:5000
```

### 6. Run the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## API Documentation

All API endpoints are prefixed with `/api`.

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API availability |
| POST | `/api/applications` | Create an application |
| GET | `/api/applications` | Retrieve applications |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

### Search and Filtering

The GET applications endpoint supports optional query parameters.

Example:

```text
/api/applications?search=designer&status=Interview
```

Search checks company name, role and location.

### Application Fields

Required fields:
- Company
- Role
- Application type
- Application status
- Application date

Optional fields:
- Location
- Job link
- Notes
- Next step
- Reminder date

The API validates user input and returns appropriate HTTP status codes and error messages.

## Testing and Quality Checks

The following checks were performed during development:

| Check | Result |
|---|---|
| Backend API tests | 9/9 passed |
| Frontend production build | Passed |
| ESLint checks | Passed with zero warnings |
| MongoDB connection | Successfully verified locally |
| CRUD operations | Manually verified |
| Search and filtering | Manually verified |
| Dashboard statistics | Manually verified |
| MongoDB document operations | Verified using MongoDB Compass |

### Run the tests

Backend tests:

```bash
npm test --prefix server
```

Frontend production build:

```bash
npm run build
```

Lint checks:

```bash
npm run lint
```

**Testing note:** The backend automated API tests use an in-memory model. MongoDB connectivity and database operations were also verified separately using the local MongoDB instance.

## Screenshots and Demonstration

Screenshots of the actual application will be included in the repository under:

```text
docs/
└── screenshots/
    ├── insights-dashboard.png
    ├── applications-page.png
    ├── add-application.png
    └── edit-application.png
```

A short application demonstration can also be added here.

## AI Development Experience – Code0

Code0 VS Code Extension by Frigga Labs was used as an AI development assistant during this project.

It helped with project understanding, planning, implementation, debugging, code review and testing.

### Development Activities Using Code0

| Activity | How Code0 Helped | Independent Verification |
|---|---|---|
| Project Planning | Assisted with understanding requirements, application architecture and development tasks. | Reviewed the proposed architecture and folder structure. |
| Backend Development | Assisted with Express APIs, Mongoose models, controllers, routes and validation. | Tested API operations and verified MongoDB connectivity. |
| Frontend Development | Assisted with React components, dashboard UI, forms and reusable components. | Manually tested application workflows and navigation. |
| Frontend-Backend Integration | Assisted with Axios integration and connecting React components to backend APIs. | Verified Create, Read, Update, Delete, search and filtering operations. |
| Code Review and Testing | Assisted with identifying validation, accessibility and code-quality improvements and creating additional tests. | Independently reviewed changes and ran backend tests, production build and lint checks. |

**My approach to AI-assisted development:** Code0 was used as a development assistant rather than a replacement for understanding the code. I reviewed the generated changes, executed the application, tested important workflows and investigated reported issues.

## Known Limitations

- The current application does not implement user registration, login or per-user authorization.
- Application records are managed through the local development database.
- The automated backend tests use an in-memory model rather than a live MongoDB server.
- A separate frontend automated test suite has not been configured.
- The application has not been prepared for public production deployment.

The current version is intended as a local development and internship assessment project. Authentication and authorization are required before exposing the API to untrusted users.

## Future Improvements

- User registration and authentication.
- Individual user application management.
- Export application records to CSV.
- Additional dashboard analytics.
- Automated frontend testing.
- Secure cloud deployment.

## Repository

GitHub: https://github.com/manojkapal3/ApplyTrack

---

**Developed by:** Manoj Kapal  
**Project:** ApplyTrack – Internship Application Tracker  
**Technology:** MongoDB, Express.js, React.js and Node.js