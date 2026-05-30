# Task Management System - System Architecture & Design

## Architecture Overview

The Task Management System follows **Clean Architecture** principles, layering the application into distinct responsibility zones:

```
┌──────────────────────────────────────────────────────────────────┐
│                        Presentation Layer                        │
│       (React Frontend: Components, Pages, Context, Routes)       │
└───────────────────────────────┬──────────────────────────────────┘
                                │
                                │ HTTP/JSON (REST API)
                                │
┌───────────────────────────────▼──────────────────────────────────┐
│                      API Layer (ASP.NET Core)                    │
│     ┌──────────────────────────────────────────────────────┐     │
│     │          Controllers: HTTP Request Handlers          │     │
│     │   (AuthController, TaskController, UserController)   │     │
│     └──────────────────────────────────────────────────────┘     │
│                               │                                  │
│                               ▼                                  │
│     ┌──────────────────────────────────────────────────────┐     │
│     │            Business Logic Layer (Services)           │     │
│     │        (TaskService, UserService, AuthService)       │     │
│     │        (ActivityService, NotificationService)        │     │
│     └──────────────────────────────────────────────────────┘     │
│                               │                                  │
│                               ▼                                  │
│     ┌──────────────────────────────────────────────────────┐     │
│     │      Data Access Layer (Entity Framework Core)       │     │
│     │     (AppDbContext, Models, Database Migrations)      │     │
│     └──────────────────────────────────────────────────────┘     │
└───────────────────────────────┬──────────────────────────────────┘
                                │
                                │ SQL
                                │
┌───────────────────────────────▼─────────────────────────────────┐
│                 Data Layer (SQL Server Database)                │
│     (Tables: Users, Tasks, Roles, Categories, ActivityLogs)     │
└─────────────────────────────────────────────────────────────────┘
```


## Component Architecture
### Backend Architecture

```
TaskManagement.API/
│
├── Controllers Layer
│   ├── AuthController          → Handles authentication requests
│   ├── TaskController          → Task CRUD and lifecycle operations
│   ├── UserController          → User management (admin only)
│   ├── ActivityController      → Activity log retrieval
│   ├── CategoryController      → Category management
│   └── RoleController          → Role information retrieval
│
├── Services Layer (Business Logic)
│   ├── AuthService
│   │   └── Methods: Register, Login, ValidateToken, RefreshToken
│   │   └── Dependencies: AppDbContext, ILogger, Configuration
│   │
│   ├── TaskService
│   │   ├── Methods: CreateTask, UpdateTask, DeleteTask
│   │   ├──         GetAllTasks, GetTasksByUser, GetTaskById
│   │   ├──         CompleteTask (request review)
│   │   ├──         GetTaskStats
│   │   └── Dependencies: AppDbContext, ILogger, IActivityService, INotificationService
│   │
│   ├── UserService
│   │   ├── Methods: CreateUser, UpdateUser, DeleteUser
│   │   ├──         GetAllUsers, GetUserById, UpdateProfile
│   │   └── Dependencies: AppDbContext, ILogger, AuthService
│   │
│   ├── ActivityService (Interface)
│   │   ├── Methods: LogActivityAsync
│   │   └── Logs all system activities with metadata
│   │
│   └── NotificationService (Interface)
│       ├── ConsoleNotificationService (Implementation)
│       ├── Methods: SendNotificationAsync
│       └── Sends notifications to admins (console-based in current version)
│
├── Models Layer (Domain Entities)
│   ├── User.cs
│   │   └── Properties: Id, Name, Email, PasswordHash, RoleId, CreatedAt
│   │   └── Navigation: Role (FK), CreatedTasks, AssignedTasks, ActivityLogs
│   │
│   ├── TaskItem.cs
│   │   └── Properties: Id, Title, Description, Status, Priority, DueDate, etc.
│   │   └── Navigation: Creator, Assignee, Category, CreatedAtLogs
│   │
│   ├── Role.cs
│   │   └── Properties: Id, Name
│   │   └── Default Roles: Admin, User
│   │
│   ├── Category.cs
│   │   └── Properties: Id, Name
│   │   └── Default Categories: Work, Personal, Study
│   │
│   └── ActivityLog.cs
│       └── Properties: Id, ActivityType, Message, Timestamp, Icon, UserId, TaskId
│       └── Tracks all system events for audit trail
│
├── DTOs Layer (Data Transfer Objects)
│   ├── Auth/
│   │   ├── RegisterDto: Name, Email, Password
│   │   └── LoginDto: Email, Password
│   │
│   ├── Task/
│   │   ├── CreateTaskDto: Title, Description, Priority, DueDate, AssignedTo, CategoryId
│   │   └── UpdateTaskDto: Title, Description, Status, Priority, DueDate, CategoryId
│   │
│   ├── User/
│   │   ├── CreateUserDto: Name, Email, Password, RoleId
│   │   ├── UpdateUserDto: Name, Email, Password
│   │   └── AdminUpdateUserDto: Name, Email, RoleId (admin-only fields)
│   │
│   └── Dashboard/
│       └── TaskStatsDto: Pending, InProgress, Completed (counts)
│
├── Data Layer
│   └── AppDbContext.cs
│       ├── DbSets: Users, Tasks, Roles, Categories, ActivityLogs
│       ├── Configures: Foreign keys, constraints, default values
│       └── OnModelCreating: Sets up indexes, relationships, constraints
│
├── Middleware
│   └── ExceptionMiddleware.cs
│       ├── Catches unhandled exceptions
│       ├── Formats error responses consistently
│       ├── Logs errors with Serilog
│       └── Returns appropriate HTTP status codes
│
├── BackgroundServices
│   └── DeadlineCheckService (IHostedService)
│       ├── Runs: Continuously in background
│       ├── Checks: Overdue task flagging every N seconds
│       ├── Logs: Deadline check results
│       └── Dependencies: IServiceProvider, ILogger, AppDbContext
│
└── Program.cs (Dependency Injection & Configuration)
    ├── Registers: DbContext, Services, Authentication, CORS
    ├── Configures: Serilog, JWT, Middleware pipeline
    └── Bootstraps: Application startup
```

---

### Frontend Architecture

```
taskmanagement-frontend/
│
├── pages/ (Route-Based Components)
│   ├── auth/
│   │   ├── Login.jsx        → User login form
│   │   └── Register.jsx     → User registration form
│   │
│   ├── dashboard/
│   │   └── Dashboard.jsx    → Main dashboard with statistics
│   │
│   ├── tasks/
│   │   ├── Tasks.jsx        → Task list view with filters
│   │   ├── CreateTask.jsx   → Create new task form
│   │   └── EditTask.jsx     → Edit existing task form
│   │
│   ├── users/ (Admin only)
│   │   ├── Users.jsx        → User management list
│   │   ├── CreateUser.jsx   → Create new user form
│   │   └── EditUser.jsx     → Edit user details form
│   │
│   └── profile/
│       └── Profile.jsx      → User profile management
│
├── components/ (Reusable UI Components)
│   └── layout/
│       ├── Navbar.jsx       → Top navigation bar
│       ├── Sidebar.jsx      → Left sidebar navigation
│       └── DashboardLayout.jsx → Dashboard wrapper
│
├── context/ (State Management)
│   └── AuthContext.jsx
│       ├── Provides: user, login(), logout()
│       ├── Manages: Authentication state globally
│       └── Persists: Token in localStorage
│
├── routes/ (Route Protection)
│   ├── ProtectedRoute.jsx   → Wraps routes requiring authentication
│   └── AdminRoute.jsx       → Wraps routes requiring admin role
│
├── api/ (API Integration)
│   ├── axios.js             → Axios instance with auth header setup
│   ├── authApi.js           → Auth endpoints (register, login)
│   ├── taskApi.js           → Task CRUD endpoints
│   ├── userApi.js           → User management endpoints
│   ├── activityApi.js       → Activity log endpoints
│   ├── categoryApi.js       → Category list endpoints
│   └── roleApi.js           → Role list endpoints
│
├── utils/ (Helper Functions)
│   ├── auth.js              → JWT decoding, token validation, user extraction
│   └── [Other helpers]
│
├── assets/ (Static Assets)
│   └── [Images, icons]
│
├── App.jsx (Main Router)
│   └── Defines: All routes, protected routes, redirects
│
├── main.jsx (Entry Point)
│   └── Renders: React app with AuthProvider
│
├── index.css (Global Styles)
│   └── Tailwind CSS utilities and custom styles
│
└── Configuration Files
    ├── package.json         → Dependencies, scripts
    ├── vite.config.js       → Vite build configuration
    └── index.html           → HTML template
```



## Data Flow Architecture

### Authentication Flow (Sequence Diagram)

```
User               Frontend           AuthService        Database
 │                   │                   │                  │
 ├─ Submit Login ───→│                   │                  │
 │                   ├─ POST /login ────→│                  │
 │                   │                   ├─ Query user ────→│
 │                   │                   │←─ User record ─┤
 │                   │                   ├─ BCrypt compare   │
 │                   │                   │   (password)      │
 │                   │  ← JWT Token ─────┤                  │
 │                   ├─ Store JWT in localStorage
 │ ← Show Dashboard ─┤
 │                   ├─ Set Authorization header with JWT
 │                   ├─ All future requests include JWT
```

### Task Creation Flow (Admin)

```
Admin               Frontend           TaskService        ActivityService    Database
 │                   │                    │                     │              │
 ├─ Fill form ──────→│                    │                     │              │
 │                   ├─ POST /task ──────→│                     │              │
 │                   │                    ├─ Validate task ─────┤              │
 │                   │                    ├─ Insert task ──────────────────────→│
 │                   │                    │←─ Task ID ───────────────────────┤
 │                   │                    ├─ Log activity (TaskAdded) ──────→│
 │                   │                    │                     ├─ Insert log ─→
 │                   │ ← Task object ─────┤                     │              │
 │ ← Show in list ───┤                    │                     │              │
```

### Task Completion Request Flow (User)

```
User                Frontend           TaskService       NotificationService   ActivityService
 │                   │                    │                     │                    │
 ├─ Click Complete ─→│                    │                     │                    │
 │                   ├─ POST /complete ──→│                     │                    │
 │                   │                    ├─ Verify assignment  │                    │
 │                   │                    ├─ Send notification ─────────────→│       │
 │                   │                    │                     │            │       │
 │                   │                    ├─ Log activity ────────────────────────→ │
 │                   │ ← Success ─────────┤                     │            │       │
 │ ← Notification ───┤                    │                     │            │       │
 │ ← Sent to admin ──┤                    │                     │            │       │
```


## Design Patterns Used

### 1. Repository Pattern (Implicit)
- Entity Framework Core DbContext acts as repository
- All data access through DbContext methods
- Abstraction layer between services and database

### 2. Service Layer Pattern
- Business logic isolated in Services
- Controllers delegate to Services
- Services handle validation, orchestration, logging

### 3. Dependency Injection (DI)
- Services registered in Program.cs with scoped lifetime
- Controllers receive dependencies via constructor injection
- Promotes loose coupling and testability

### 4. Data Transfer Objects (DTO)
- APIs accept/return DTOs, not domain models
- Prevents exposure of internal structure
- Enables validation at API boundary

### 5. Authorization Pattern
- Attribute-based authorization on controllers
- Role claims in JWT token
- Permission checks within services

### 6. Middleware Chain
- ExceptionMiddleware catches and formats errors
- Authentication middleware validates JWT
- CORS middleware configured for frontend access

### 7. Observer Pattern (Notifications)
- INotificationService interface allows swappable implementations
- ConsoleNotificationService implements base behavior
- Can extend to EmailNotificationService, SMSNotificationService

### 8. Background Service Pattern
- DeadlineCheckService implements IHostedService
- Runs independently in application lifecycle
- Non-blocking async operations



## Security Architecture

### Authentication & Authorization

```
┌─────────────────────────────────────────────────────┐
│              JWT Token Generation                   │
│   ┌─────────────────────────────────────────────┐   │
│   │ 1. User submits credentials to /auth/login  │   │
│   │ 2. AuthService validates email & password   │   │
│   │ 3. BCrypt.Verify compares with stored hash  │   │
│   │ 4. If valid, generate JWT token with:       │   │
│   │    - NameIdentifier claim (userId)          │   │
│   │    - Role claim (Admin/User)                │   │
│   │    - Expiration time                        │   │
│   │ 5. Return token to client                   │   │
│   └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│              JWT Token Validation                   │
│   ┌─────────────────────────────────────────────┐   │
│   │ 1. Client sends request with Authorization  │   │
│   │    header: "Bearer <token>"                 │   │
│   │ 2. JWT Middleware intercepts request        │   │
│   │ 3. Validates token signature                │   │
│   │ 4. Checks expiration                        │   │
│   │ 5. Extracts claims (userId, role)           │   │
│   │ 6. Stores in User.ClaimsPrincipal           │   │
│   └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│              Authorization Checks                   │
│   ┌─────────────────────────────────────────────┐   │
│   │ 1. Controller decorated with [Authorize]    │   │
│   │ 2. [Authorize(Roles = "Admin")] for admin   │   │
│   │ 3. Service methods check User.FindFirst()   │   │
│   │    to extract role and userId claims        │   │
│   │ 4. RBAC logic restricts operations:         │   │
│   │    - Admins: Full access                    │   │
│   │    - Users: Restricted to own data          │   │
│   └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

### Password Security

```
┌──────────────────────────────────────────────┐
│       Password Hashing (BCrypt)              │
│   ┌──────────────────────────────────────┐   │
│   │ Registration:                        │   │
│   │ 1. User enters password              │   │
│   │ 2. BCrypt.HashPassword() applied     │   │
│   │ 3. 12-round salt generated           │   │
│   │ 4. Hash stored in Users.PasswordHash │   │
│   │ 5. Original password discarded       │   │
│   └──────────────────────────────────────┘   │
│   ┌──────────────────────────────────────┐   │
│   │ Login:                               │   │
│   │ 1. User submits password             │   │
│   │ 2. BCrypt.Verify() compares          │   │
│   │ 3. Hash is time-constant (safe)      │   │
│   │ 4. Timing attacks prevented          │   │
│   └──────────────────────────────────────┘   │
└──────────────────────────────────────────────┘
```

### SQL Injection Prevention

- Entity Framework Core parameterized queries used throughout
- No string concatenation in SQL queries
- LINQ-to-SQL translates safely to SQL commands

### CORS Security

- Currently set to `AllowAnyOrigin()` for development
- Production should restrict to specific domain:
```csharp
options.AddPolicy("AllowSpecificOrigins",
    policy => policy.WithOrigins("https://yourdomain.com")
                    .AllowAnyMethod()
                    .AllowAnyHeader());
```


## Database Architecture

### Entity Relationships

```
┌─────────┐
│  Roles  │◄────────┐
├─────────┤         │ 1:N
│ Id (PK) │         │
│ Name    │         │
└─────────┘         │
                    │
                ┌───────────┐
                │  Users    │
                ├───────────┤
                │ Id (PK)   │
                │ Email     │
                │ Password  │
                │ RoleId(FK)├────────┐
                └───────────┘        │
                    1                 1:N
                    │                 │
        ┌───────────┴──────────┐      │
        │                      │      │
        │ N              1     │      │
        │                      │      │
    ┌───────────┐        ┌────────────┐
    │  Tasks    │        │ Categories │
    ├───────────┤        ├────────────┤
    │ Id (PK)   │        │ Id (PK)    │
    │ Title     │        │ Name       │
    │ Status    │        └────────────┘
    │ Priority  │
    │ CreatedBy (FK) ─→ Users(1)
    │ AssignedTo(FK) ─→ Users(1)
    │ CategoryId(FK) ──→ Categories(1)
    └───────────┘

    ┌──────────────────┐
    │  ActivityLogs    │
    ├──────────────────┤
    │ Id (PK)          │
    │ ActivityType     │
    │ Message          │
    │ Timestamp        │
    │ UserId (FK) ─────→ Users
    │ TaskId (FK) ─────→ Tasks
    └──────────────────┘
```

### Indexes for Performance

- `idx_tasks_assignedto` on `Tasks(AssignedTo)` → Fast user task queries
- Primary Keys on all entities for quick lookups
- Foreign Keys indexed automatically by SQL Server


## Scalability Considerations

### Current Architecture Limitations
- Single database instance (no replication)
- In-memory notifications (no message queue)
- Synchronous task processing
- No caching layer

### Future Scalability Improvements
1. **Database Sharding**: Partition users/tasks by region or tenant
2. **Message Queue**: Redis/RabbitMQ for async notifications
3. **Caching**: Redis cache layer for frequently accessed data
4. **API Gateway**: Kong/APIGEE for load balancing and rate limiting
5. **Microservices**: Split Tasks/Users/Notifications into separate services
6. **CDN**: Static assets served from CDN for frontend
7. **Read Replicas**: Separate read database for reporting


## Deployment Architecture

### Development Environment
```
Local Machine
├── SQL Server LocalDB (myDB)
├── ASP.NET Core API (localhost:7xxx)
└── React Vite Dev Server (localhost:5173)
```

### Production Environment (Proposed)
```
Azure Cloud / AWS
├── Azure App Service (Backend)
│   ├── Multiple instances with load balancer
│   └── Application Insights for monitoring
├── Azure SQL Database (Production DB)
│   ├── Automatic backups
│   └── Failover replicas for HA
├── Azure Static Web Apps (Frontend)
│   ├── CDN for static assets
│   └── SSL/TLS encryption
└── Application Gateway
    ├── HTTPS termination
    ├── Rate limiting
    └── WAF (Web Application Firewall)
```


## Integration Points

### Frontend-to-Backend Integration
- REST API via HTTP/HTTPS
- JSON request/response format
- JWT authentication in headers
- CORS headers for cross-origin access

### Database Integration
- Entity Framework Core ORM
- SQL Server provider
- Connection pooling for performance
- Transaction support for data consistency

### Logging Integration
- Serilog configured in Program.cs
- Console sink for development
- File sink for production logs
- Structured logging with context enrichment

### Background Service Integration
- DeadlineCheckService runs in application lifecycle
- No separate worker process needed
- Scales with application instances (duplicate processing possible, acceptable for this use case)
