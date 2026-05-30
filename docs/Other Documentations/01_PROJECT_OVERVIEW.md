# Task Management System - Project Overview


## 1. Executive Summary
This is an enterprise-grade **Task Management System** designed and built during an internship. It's a modern, full-stack web application that enables users to create, assign, track, and manage tasks efficiently with role-based access control and real-time notifications.


## 2. Project Purpose
The system addresses the need for a centralized task management platform that:
- Allows administrators to create, assign, and track tasks globally
- Enables regular users to view and update only their assigned tasks
- Provides real-time notifications and activity logging
- Automatically monitors and flags overdue tasks
- Maintains comprehensive audit trails for compliance


## 3. Key Stakeholders & Roles
1. **Admin/Manager**: Full system control, can create/delete/assign tasks, manage users
2. **Regular User**: Can only view their assigned tasks, request task completion, and update own profile


## 4. Technology Stack
### Backend
- **Framework**: ASP.NET Core 8.0 Web API
- **ORM**: Entity Framework Core 8.0
- **Database**: SQL Server / LocalDB (`(localdb)\MSSQLLocalDB`)
- **Authentication**: JWT (JSON Web Tokens) with role-based claims
- **Password Security**: BCrypt hashing
- **Logging**: Serilog (Console + Daily rolling file logs)
- **API Documentation**: Swagger/OpenAPI

### Frontend
- **Framework**: React 19 with Vite
- **Styling**: Tailwind CSS v4 with custom fonts (Inter, Outfit)
- **Routing**: React Router v7
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast
- **State Management**: React Context API

### Quality Assurance
- **Unit Testing**: xUnit + Moq framework
- **Mocking**: EF Core InMemory Database for test isolation
- **Static Analysis**: SonarQube (SonarAnalyzer.CSharp for IDE, dotnet-sonarscanner for CI/CD)
- **Test Coverage**: 17 comprehensive unit test cases


## 5. Core Features
### i. Authentication & Authorization
- **Registration**: New users register with email, name, and password
- **Login**: JWT token-based authentication
- **Role-Based Access Control (RBAC)**: 
  - Admin role: Full system access
  - User role: Limited to assigned tasks only
- **Secure Password Storage**: BCrypt hashing with salt

### ii. Task Lifecycle Management
- **Create**: Users/Admins can create new tasks with title, description, category, priority, and due date
- **Assign**: Only admins can assign tasks to users
- **Update**: Admins can modify any task; users can only update tasks they created
- **Status Tracking**: Tasks can be in Pending, InProgress, or Completed states
- **Priority Levels**: Low, Medium, High
- **Categories**: Work, Personal, Study (extensible)

### iii. Task Completion & Notifications
- **Completion Request**: When a user marks a task as complete, a notification is sent to the task creator (admin)
- **Notification System**: Simulated console-based notifications with email information stored
- **Real-Time Activity Logging**: Tracks task completion requests with user and task details

### iv. Dashboard & Analytics
- **Task Statistics**: 
  - Pending task count
  - In-Progress task count
  - Completed task count
- **Role-Based Dashboard**:
  - Admins see system-wide statistics
  - Users see only their assigned task statistics

### v. Activity Logging & Audit Trail
- **Comprehensive Activity Tracking**:
  - User registrations
  - Task creation/updates/deletions
  - Task completion requests
  - Deadline triggers
  - User profile updates
- **Searchable Logs**: Each log entry includes timestamp, activity type, icon, and affected user/task
- **Persistent Storage**: All activities stored in ActivityLogs table for compliance

### vi. Automated Background Workers
- **Deadline Monitoring**: `DeadlineCheckService` continuously monitors tasks
- **Overdue Flagging**: Automatically identifies tasks past their due date
- **Background Processing**: Runs independently without blocking API requests

### vii. User Management (Admin Only)
- **View All Users**: List all system users with their details
- **Create Users**: Admin can create new user accounts
- **Update Users**: Admin can modify user roles, email, and names
- **Delete Users**: Admin can remove users from the system


## 6. System Architecture Overview

### Architectural Pattern
The backend follows **Clean Architecture** principles:
```
Domain Layer (Models) → Service Layer → Controller Layer (API Endpoints)
     ↓
Data Layer (Entity Framework Core)
     ↓
SQL Server Database
```

### Key Components

#### Backend Components
1. **Models**: Domain entities (User, TaskItem, Category, Role, ActivityLog)
2. **DTOs**: Data Transfer Objects for API contracts with strict null safety
3. **Services**: Business logic layer with validation and orchestration
4. **Controllers**: HTTP endpoint handlers with authorization attributes
5. **Middleware**: Exception handling and error formatting
6. **BackgroundServices**: Async workers for deadline checking and notifications

#### Frontend Components
1. **Pages**: Complete page components (Dashboard, Tasks, Users, Profile)
2. **Components**: Reusable UI components (Sidebar, Navbar, DashboardLayout)
3. **Context**: React Context for authentication state management
4. **Routes**: Protected routes with role-based access
5. **API Layer**: Axios services for backend communication
6. **Utils**: Helper functions for auth, token management, etc.

---

## Data Flow

### Task Creation Flow
1. Admin fills task creation form (frontend)
2. Sends POST request to `/api/task/create` with task details
3. TaskService validates and creates task in database
4. ActivityService logs "TaskAdded" activity
5. Response sent back to frontend with created task ID
6. UI updates to show new task

### Task Completion Flow
1. User marks task as complete (frontend)
2. Sends POST request to `/api/task/complete/{id}` (userId from JWT claims)
3. TaskService verifies task is assigned to user
4. NotificationService sends email notification to task creator
5. ActivityService logs "TaskReviewRequested" activity
6. Admin later updates task status to Completed

### Authentication Flow
1. User enters email and password on login page
2. Frontend sends POST to `/api/auth/login` with credentials
3. AuthService validates password (BCrypt comparison)
4. If valid, JWT token generated with userId and role claims
5. Token stored in localStorage
6. All subsequent requests include token in Authorization header
7. AuthMiddleware validates JWT on each protected route

---

## Database Schema

### Core Tables

#### Users Table
- **Id** (int, PK, identity): Unique user identifier
- **Name** (nvarchar): User's full name
- **Email** (nvarchar, unique): Email for login and notifications
- **PasswordHash** (nvarchar): BCrypt hashed password
- **RoleId** (int, FK): Reference to Roles table
- **CreatedAt** (datetime): Account creation timestamp

#### Tasks Table
- **Id** (int, PK, identity): Unique task identifier
- **Title** (nvarchar): Task title
- **Description** (nvarchar, max): Detailed task description
- **Status** (nvarchar): Check constraint (Pending, InProgress, Completed)
- **Priority** (nvarchar): Check constraint (Low, Medium, High)
- **CreatedAt** (datetime): Task creation date
- **DueDate** (datetime, nullable): Task deadline
- **CreatedBy** (int, FK): Admin who created the task
- **AssignedTo** (int, FK): User assigned to complete the task
- **CategoryId** (int, FK): Task category reference
- **Indexes**: idx_tasks_assignedto for efficient user task queries

#### Roles Table
- **Id** (int, PK): Role identifier
- **Name** (nvarchar): Role name (Admin, User)

#### Categories Table
- **Id** (int, PK): Category identifier
- **Name** (nvarchar, unique): Category name (Work, Personal, Study)

#### ActivityLogs Table
- **Id** (int, PK): Log entry identifier
- **ActivityType** (nvarchar): Type of activity (TaskAdded, TaskCompleted, etc.)
- **Message** (nvarchar, max): Human-readable activity description
- **Timestamp** (datetime): When activity occurred
- **Icon** (nvarchar): Emoji or icon representation
- **UserId** (int, FK, nullable): User involved in activity
- **TaskId** (int, FK, nullable): Task involved in activity

---

## Project File Structure

```
Task Management System/
├── docs/                                    # Documentation folder
│   ├── 01_PROJECT_OVERVIEW.md             # This file
│   ├── 02_API_DOCUMENTATION.md            # Detailed API endpoints
│   ├── 03_SYSTEM_ARCHITECTURE.md          # Architecture diagrams and patterns
│   ├── 04_DATABASE_SCHEMA.md              # Database schema details
│   ├── 05_FRONTEND_ARCHITECTURE.md        # Frontend structure and components
│   └── 06_TESTING_STRATEGY.md             # Testing approach and test cases
│
├── database/
│   └── Database Schema.sql                 # SQL script for database initialization
│
├── backend/
│   └── TaskManagement.API/
│       ├── Controllers/                    # API endpoint definitions
│       │   ├── AuthController.cs          # Auth endpoints (login, register)
│       │   ├── TaskController.cs          # Task CRUD and operations
│       │   ├── UserController.cs          # User management endpoints
│       │   ├── ActivityController.cs      # Activity log endpoints
│       │   ├── CategoryController.cs      # Category management
│       │   └── RoleController.cs          # Role retrieval endpoints
│       │
│       ├── Services/                      # Business logic layer
│       │   ├── AuthService.cs             # Authentication logic
│       │   ├── TaskService.cs             # Task operations
│       │   ├── UserService.cs             # User operations
│       │   ├── ActivityService.cs         # Activity logging
│       │   └── NotificationService.cs     # Notification dispatch
│       │
│       ├── Models/                        # Domain entities
│       │   ├── User.cs
│       │   ├── TaskItem.cs
│       │   ├── Role.cs
│       │   ├── Category.cs
│       │   └── ActivityLog.cs
│       │
│       ├── DTOs/                          # Data Transfer Objects
│       │   ├── Auth/                      # Login, Register DTOs
│       │   ├── Task/                      # Create, Update Task DTOs
│       │   ├── User/                      # User DTOs
│       │   └── Dashboard/                 # Dashboard stats DTO
│       │
│       ├── Data/
│       │   └── AppDbContext.cs            # Entity Framework context
│       │
│       ├── Middleware/
│       │   └── ExceptionMiddleware.cs     # Global exception handling
│       │
│       ├── BackgroundServices/
│       │   └── DeadlineCheckService.cs    # Background deadline monitoring
│       │
│       ├── Program.cs                     # DI setup and middleware pipeline
│       └── appsettings.json               # Configuration file
│
│       └── TaskManagement.API.Tests/      # xUnit test suite (17 tests)
│           ├── TaskServiceTests.cs
│           ├── AuthServiceTests.cs
│           ├── UserServiceTests.cs
│           └── [other test files]
│
├── frontend/
│   └── taskmanagement-frontend/
│       ├── src/
│       │   ├── pages/                     # Page components
│       │   │   ├── auth/
│       │   │   │   ├── Login.jsx
│       │   │   │   └── Register.jsx
│       │   │   ├── dashboard/
│       │   │   │   └── Dashboard.jsx
│       │   │   ├── tasks/
│       │   │   │   ├── Tasks.jsx
│       │   │   │   ├── CreateTask.jsx
│       │   │   │   └── EditTask.jsx
│       │   │   ├── users/
│       │   │   │   ├── Users.jsx
│       │   │   │   ├── CreateUser.jsx
│       │   │   │   └── EditUser.jsx
│       │   │   └── profile/
│       │   │       └── Profile.jsx
│       │   │
│       │   ├── components/                # Reusable UI components
│       │   │   └── layout/
│       │   │       ├── Navbar.jsx
│       │   │       ├── Sidebar.jsx
│       │   │       └── DashboardLayout.jsx
│       │   │
│       │   ├── context/
│       │   │   └── AuthContext.jsx        # Authentication context
│       │   │
│       │   ├── routes/
│       │   │   ├── ProtectedRoute.jsx     # User protection wrapper
│       │   │   └── AdminRoute.jsx         # Admin protection wrapper
│       │   │
│       │   ├── api/                       # Axios service modules
│       │   │   ├── authApi.js
│       │   │   ├── taskApi.js
│       │   │   ├── userApi.js
│       │   │   ├── activityApi.js
│       │   │   ├── categoryApi.js
│       │   │   ├── roleApi.js
│       │   │   └── axios.js               # Axios instance configuration
│       │   │
│       │   ├── utils/
│       │   │   ├── auth.js                # Token parsing and validation
│       │   │   └── [helpers]
│       │   │
│       │   ├── assets/                    # Images and static assets
│       │   ├── App.jsx                    # Main app component with routing
│       │   ├── main.jsx                   # React entry point
│       │   └── index.css                  # Global styles
│       │
│       ├── package.json                   # Frontend dependencies
│       ├── vite.config.js                 # Vite configuration
│       └── index.html                     # HTML template
│
├── README.md                              # Project setup instructions
└── sonar-scanner-example.ps1              # SonarQube CI/CD integration script
```

---

## Setup & Deployment Requirements

### Prerequisites
- **.NET Runtime**: .NET 8.0 or later
- **SQL Server**: SQL Server 2019+ or LocalDB
- **Node.js**: v18+ with npm
- **IDE**: Visual Studio Code or Visual Studio 2022+ (for backend)

### Local Development Setup
1. Database: Run `database/Database Schema.sql` in SQL Server Management Studio
2. Backend: Navigate to `backend/TaskManagement.API/` and run `dotnet run`
3. Frontend: Navigate to `frontend/taskmanagement-frontend/` and run `npm install && npm run dev`
4. Access: Frontend at `http://localhost:5173`, API Swagger at `/swagger`

### Production Deployment
- Backend: Deploy ASP.NET Core app to Azure App Service or similar
- Frontend: Build with `npm run build` and deploy dist/ folder to CDN or static hosting
- Database: Provision SQL Server instance in cloud environment
- Monitoring: Enable Application Insights and SonarQube scans in CI/CD pipeline

---

## Security Considerations

### Authentication & Authorization
- JWT tokens expire after configured duration
- Roles enforced at controller level with `[Authorize(Roles = "Admin")]`
- Sensitive operations require proper role validation

### Data Protection
- Passwords hashed with BCrypt
- SQL Server parameterized queries prevent injection
- CORS configured for development (should be restricted in production)
- HTTPS enforced in production

### Audit & Compliance
- All activities logged to ActivityLogs table
- Timestamps recorded in UTC
- User tracking on all sensitive operations
- Deletion cascades prevent orphaned records

---

## Performance Considerations

- **Database Indexing**: idx_tasks_assignedto optimizes user task queries
- **Lazy Loading**: EF Core relationships loaded as needed
- **Background Services**: Deadline checking runs async to avoid blocking
- **Logging**: Serilog configured for minimal performance impact
- **API Response**: DTOs map domain models for efficient serialization

---

## Monitoring & Observability

### Logging
- **Serilog**: All application events logged to console and daily rolling files
- **Log Levels**: Information, Warning, Error captures system events
- **Structured Logging**: Request/response tracking with correlation IDs

### Metrics
- **Task Statistics**: Pending/InProgress/Completed counts
- **User Activity**: Activity logs track all system events
- **Performance**: SonarQube static analysis identifies bottlenecks

### Health Checks
- API healthz endpoint for monitoring
- Database connectivity validation on startup
- JWT token validation on protected endpoints

---

## Known Limitations & Future Enhancements

### Current Limitations
1. Notifications are console-based (not real email)
2. No file attachments on tasks
3. No recurring/recurring task templates
4. Single admin notification receiver per task

### Planned Enhancements
1. Real SMTP email notifications
2. Task attachments and file storage
3. Task dependencies and subtasks
4. Team collaboration features
5. Mobile app (React Native)
6. Advanced filtering and search
7. Task templates and automation
8. Integration with calendar systems

---

## Support & Maintenance

### Development Team
- Backend: ASP.NET Core specialists
- Frontend: React developers
- Database: SQL Server administrators
- DevOps: CI/CD and deployment specialists

### Version Control
- Repository: Git-based (GitHub recommended)
- Branch Strategy: main (production), develop (staging), feature branches
- Code Review: All PRs require review before merge

### Updates & Patches
- Security patches: Applied immediately upon discovery
- Feature releases: Quarterly updates
- Dependency updates: Monthly reviews for vulnerabilities
