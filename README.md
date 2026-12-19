# ApplyTrack – Internship Application Tracker

**A MERN Stack application to manage, organize and track internship and job applications.**

ApplyTrack is a full-stack web application designed to help students manage their internship and job applications in one place. It allows users to track application statuses, manage follow-up reminders, search applications and monitor their progress through an interactive dashboard.

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [API Documentation](#api-documentation)
- [Testing and Quality Checks](#testing-and-quality-checks)
- [Application Screenshots](#application-screenshots)
- [AI Development Experience – Code0](#ai-development-experience--code0)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

## Features

- **Dashboard:** View application statistics and insights.
- **Application Management:** Add, view, edit and delete applications.
- **Status Tracking:** Track applications through Applied, Assessment, Interview, Offer and Rejected stages.
- **Search:** Search applications by company, role and location.
- **Filtering:** Filter applications by their current status.
- **Sorting:** Organize applications by application date.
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

The React frontend communicates with the Express backend through HTTP requests using Axios. The backend processes requests, validates data and interacts with MongoDB through Mongoose.

## Project Structure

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
├── docs/
│   └── screenshots/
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

---

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm.
- MongoDB Community Server or access to a MongoDB database.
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

**Security note:** Never upload your actual `.env` file, database credentials or private secrets to GitHub.

### 5. Start the backend

Open a terminal in the project root:

```bash
npm run dev --prefix server
```

The backend will run at:

```text
http://localhost:5000
```

### 6. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

---

## API Documentation

The application uses REST APIs to manage internship and job application records.

All application endpoints are prefixed with `/api`.

| HTTP Method | Endpoint | Description |
|---|---|---|
| POST | `/api/applications` | Create an application |
| GET | `/api/applications` | Retrieve applications |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

### Search and Filtering

The GET applications endpoint supports search and status filtering through query parameters.

Example:

```text
/api/applications?search=designer&status=Interview
```

Search checks company name, role and location.

### Application Information

Application records can include:

**Required information:**
- Company name
- Job role
- Application type
- Application status
- Application date

**Optional information:**
- Location
- Job link
- Notes
- Next step
- Reminder date

The API validates input and returns appropriate HTTP status codes and error messages.

---

## Testing and Quality Checks

The following checks were performed during development:

| Check | Result |
|---|---|
| Backend automated tests | 9/9 passed |
| Frontend production build | Passed |
| ESLint checks | Passed with zero warnings |
| MongoDB connection | Successfully verified locally |
| Create, Read, Update and Delete | Manually verified |
| Search and filtering | Manually verified |
| Dashboard statistics | Manually verified |
| Database operations | Verified using MongoDB Compass |

### Run Backend Tests

```bash
npm test --prefix server
```

### Build the Frontend

```bash
npm run build
```

### Run Lint Checks

```bash
npm run lint
```

**Testing note:** The backend automated API tests use an in-memory model. MongoDB connectivity and database operations were also verified separately using the local MongoDB instance.

---

## Application Screenshots

Screenshots of the actual application can be viewed below.

### 1.  Insights Dashboard

![ApplyTrack Dashboard](docs/screenshots/insights-dashboard.png)

### 2. Applications Management

![ApplyTrack Applications Page](docs/screenshots/applications-page.png)

### 3. Add Application

![ApplyTrack Add Application](docs/screenshots/add-application.png)

### 4. Edit Application

![ApplyTrack Edit Application](docs/screenshots/edit-application.png)

---

## AI Development Experience – Code0

Code0 VS Code Extension by Frigga Labs was used as an AI-assisted development tool during the development of ApplyTrack.

It assisted with project understanding, planning, implementation, debugging, code review and testing.

### Development Activities Using Code0

**Activity 1: Project Planning and Architecture**

- **Code0 assistance:** Analysed project requirements and assisted with planning the folder structure, application architecture, MongoDB model and API endpoints.
- **Independent verification:** Reviewed the proposed architecture and checked the separation of frontend components, backend routes, controllers and models.
- **Outcome:** Established a structured development plan.

**Activity 2: Backend API Development**

- **Code0 assistance:** Assisted with Express server configuration, application CRUD APIs, Mongoose models, database configuration and validation.
- **Independent verification:** Started the backend, verified the MongoDB connection and tested the API operations.
- **Outcome:** Functional backend connected to MongoDB.

**Activity 3: React Frontend Development and Integration**

- **Code0 assistance:** Assisted with React components, dashboard UI, forms, Axios configuration and frontend-backend integration.
- **Independent verification:** Tested application creation, viewing, editing, deletion, searching and filtering.
- **Outcome:** Functional React frontend communicating with the Express backend.

**Activity 4: Debugging and Code Review**

- **Code0 assistance:** Assisted with identifying date-validation issues, form-validation improvements, job-link validation, dialog accessibility and code-quality problems.
- **Independent verification:** Reviewed the proposed changes and tested validation, dialog interactions and existing application functionality.
- **Outcome:** Improved validation, accessibility and maintainability.

**Activity 5: Automated Testing and Final Verification**

- **Code0 assistance:** Assisted with identifying missing test cases, adding backend tests and investigating ESLint warnings.
- **Independent verification:** Ran the backend test suite, frontend production build and lint checks.
- **Outcome:** Nine backend tests passed, the production build succeeded and ESLint completed without warnings.

### Approach to AI-Assisted Development

Code0 was used as a development assistant rather than a replacement for understanding the code.

The suggested code and changes were reviewed, tested and independently verified before being accepted into the project.

---

## Known Limitations

- The current application does not implement user registration, login or per-user authorization.
- Application records are managed through the local development database.
- Automated backend tests use an in-memory model rather than a live MongoDB server.
- A separate frontend automated test suite has not been configured.
- The application has not been prepared for public production deployment.

The current version is intended for local development and internship assessment. Authentication and authorization are required before exposing the API to untrusted users.

## Future Improvements

- User registration and authentication.
- Individual user application management.
- Export application records to CSV.
- Additional dashboard analytics.
- Automated frontend testing.
- Secure cloud deployment.

---

## Repository

**GitHub:** [ApplyTrack – Internship Application Tracker](https://github.com/manojkapal3/ApplyTrack)

**Developed by:** Manoj Kapal

**Project:** ApplyTrack – Internship Application Tracker

**Technology:** MongoDB, Express.js, React.js and Node.js