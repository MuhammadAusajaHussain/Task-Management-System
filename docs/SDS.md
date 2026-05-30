# SOFTWARE DESIGN SPECIFICATION (SDS)
## Task Management System

**Project**: Task Management System (10Pearls Internship Project)  
**Version**: 1.0  
**Date**: May 22, 2026  
**Status**: In Development

---

## 1. INTRODUCTION

### 1.1 Purpose
This Software Design Specification (SDS) document details the architectural design, component interactions, and implementation strategies for the Task Management System. It serves as a blueprint for developers, architects, and QA engineers to understand the system's internal structure, design patterns, and technical decisions.

### 1.2 Scope
This SDS covers:
- High-level system architecture (three-tier architecture)
- Component design and responsibilities
- Data design (database schema and relationships)
- Module design (backend services and controllers)
- Technology selection and rationale
- Design patterns and principles applied
- Error handling and logging strategies
- Security architecture
- Performance optimization approaches

### 1.3 Design Methodology
The system follows:
- **Clean Architecture** - Separation of concerns with independent layers
- **SOLID Principles** - Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion
- **Repository Pattern** - Abstract data access layer
- **Dependency Injection** - Loose coupling via IoC container
- **Service Layer Pattern** - Business logic centralized in services

---

## 2. SYSTEM ARCHITECTURE OVERVIEW

### 2.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  React 19 SPA (taskmanagement-frontend)                 │   │
│  │  - Components (Dashboard, TaskList, UserMgmt)          │   │
│  │  - State Management (React Hooks, Context API)         │   │
│  │  - HTTP Client (Axios)                                 │   │
│  │  - Styling (Tailwind CSS v4)                           │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────┬─────────────────────────────────────────────────────┘
             │ HTTPS/REST
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API GATEWAY / CORS MIDDLEWARE                │
└────────────┬─────────────────────────────────────────────────────┘
             │ Request Processing
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                       APPLICATION LAYER                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  ASP.NET Core 8 Web API                                 │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │   │
│  │  │ Controllers │  │  Services   │  │ Middleware  │   │   │
│  │  │ (6 routes)  │  │ (Business   │  │ (Auth, Exc) │   │   │
│  │  │             │  │  Logic)     │  │             │   │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘   │   │
│  │                                                        │   │
│  │  ┌──────────────────────────────────────────────────┐ │   │
│  │  │  DTOs (Data Transfer Objects)                  │ │   │
│  │  │  - CreateTaskDto, UpdateTaskDto                │ │   │
│  │  │  - LoginDto, RegisterDto                       │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  │                                                        │   │
│  │  ┌──────────────────────────────────────────────────┐ │   │
│  │  │  JWT Authentication & Authorization             │ │   │
│  │  │  - Token Validation                            │ │   │
│  │  │  - Role-Based Access Control                   │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────┬──────────────────────────────────────────────────┘
             │ ORM (EF Core 8)
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DATA ACCESS LAYER                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Entity Framework Core 8                               │   │
│  │  - DbContext (AppDbContext)                           │   │
│  │  - Repositories (Data abstraction)                    │   │
│  │  - Migrations (Schema versioning)                     │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────┬──────────────────────────────────────────────────┘
             │ SQL Queries
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                       PERSISTENCE LAYER                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  SQL Server / LocalDB                                 │   │
│  │  - Tables: Users, Tasks, Roles, Categories, etc.    │   │
│  │  - Indexes & Constraints                             │   │
│  │  - Backup & Recovery                                 │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    SUPPORT SERVICES LAYER                        │
│  ┌──────────────────────────────────────┐                       │
│  │  Background Workers (DeadlineCheck)  │                       │
│  │  - Monitors overdue tasks            │                       │
│  │  - Triggered periodically            │                       │
│  └──────────────────────────────────────┘                       │
│  ┌──────────────────────────────────────┐                       │
│  │  Notification Service                │                       │
│  │  - ConsoleNotificationService        │                       │
│  │  - Alerts administrators             │                       │
│  └──────────────────────────────────────┘                       │
│  ┌──────────────────────────────────────┐                       │
│  │  Logging & Monitoring                │                       │
│  │  - Serilog (structured logging)      │                       │
│  │  - Daily rolling file appender       │                       │
│  └──────────────────────────────────────┘                       │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Architectural Layers

The system uses a **Three-Tier Architecture** with clear separation of concerns:

| Layer | Responsibility | Technologies |
|-------|----------------|--------------|
| **Presentation** | User interface, HTTP requests/responses | React 19, Tailwind CSS, Axios |
| **Business Logic** | Services, business rules, validation | ASP.NET Core 8, Services, DTOs |
| **Data Access** | Database operations, queries | Entity Framework Core 8, SQL Server |

### 2.3 Design Patterns

#### 2.3.1 Repository Pattern
- **Purpose**: Abstract data access layer, provide consistent interface
- **Implementation**: Repositories for each entity (UserRepository, TaskRepository, etc.)
- **Benefits**: Testability, loose coupling, easier to switch databases

#### 2.3.2 Service Layer Pattern
- **Purpose**: Encapsulate business logic separate from controllers
- **Implementation**: Services (UserService, TaskService, AuthService, etc.)
- **Benefits**: Reusability, testability, centralized business rules

#### 2.3.3 Dependency Injection
- **Purpose**: Loose coupling, testability, configuration
- **Implementation**: ASP.NET Core built-in IoC container in `Program.cs`
- **Benefits**: Components depend on abstractions, not implementations

#### 2.3.4 DTO (Data Transfer Object) Pattern
- **Purpose**: Decouple API contracts from domain models
- **Implementation**: Separate DTOs for Create, Update, Read operations
- **Benefits**: Versioning flexibility, security (hide internal fields)

#### 2.3.5 Middleware Pattern
- **Purpose**: Cross-cutting concerns (logging, error handling, auth)
- **Implementation**: `ExceptionMiddleware`, JWT authentication middleware
- **Benefits**: Centralized handling, consistent responses

---

## 3. COMPONENT DESIGN

### 3.1 Backend Components

#### 3.1.1 Controllers Layer

**Purpose**: HTTP request routing, parameter validation, response formatting

**Components**:
1. **AuthController** (`/api/auth`)
   - Endpoints: Register, Login
   - Responsibilities: User authentication/registration routing
   - Dependencies: AuthService

2. **TaskController** (`/api/tasks`)
   - Endpoints: Get, Create, Update, Delete, GetById, UpdateStatus
   - Responsibilities: Task CRUD operations
   - Dependencies: TaskService, Authorization claims
   - Access Control: Admins see all; Users see own tasks

3. **UserController** (`/api/users`)
   - Endpoints: Get, Create, Update, Delete, GetProfile
   - Responsibilities: User management
   - Dependencies: UserService
   - Access Control: Admin-only (except GetProfile)

4. **RoleController** (`/api/roles`)
   - Endpoints: GetRoles
   - Responsibilities: Role enumeration
   - Dependencies: RoleService

5. **CategoryController** (`/api/categories`)
   - Endpoints: GetCategories
   - Responsibilities: Category enumeration
   - Dependencies: CategoryService

6. **ActivityController** (`/api/activity`)
   - Endpoints: GetActivityLogs
   - Responsibilities: Audit trail retrieval
   - Dependencies: ActivityService
   - Access Control: Admin-only

**Design Principles Applied**:
- Thin controllers (business logic delegated to services)
- Consistent request/response formats
- Comprehensive authorization checks
- Input validation before service call

#### 3.1.2 Services Layer

**Purpose**: Encapsulate business logic, enforce business rules

**Components**:

1. **AuthService**
   - Responsibilities:
     - User registration (validate email, hash password, create user)
     - User login (retrieve user, verify password, generate JWT)
     - JWT token generation with claims
   - Dependencies: UserRepository, BCryptPasswordHasher
   - Returns: AuthResponse DTO with token

2. **UserService**
   - Responsibilities:
     - Create user (validation, BCrypt hashing)
     - Retrieve users (single, all, filtered)
     - Update user (name, email validation)
     - Delete user
     - Activity logging for user operations
   - Dependencies: UserRepository, ActivityService
   - RBAC: Enforces role-based permissions

3. **TaskService**
   - Responsibilities:
     - Create task (validation, defaults)
     - Retrieve tasks (all, by user, by ID, with filtering/sorting)
     - Update task (fields validation, permission checks)
     - Update task status (state machine validation)
     - Delete task
     - Calculate task statistics for dashboard
     - Trigger notifications on completion
   - Dependencies: TaskRepository, NotificationService, ActivityService
   - Authorization: Checks task creator or admin role

4. **NotificationService** (Interface)
   - **ConsoleNotificationService** (Implementation)
     - Responsibilities: Output notifications to console
     - Triggers: Task completion, deadline alerts
     - Format: Timestamp, message, icon
   - Extensibility: Can be replaced with EmailNotificationService, SlackNotificationService, etc.

5. **ActivityService**
   - Responsibilities:
     - Log activity events (type, message, user, task)
     - Retrieve activity logs (with filtering/pagination)
     - Format activity entries for display
   - Dependencies: ActivityLogRepository
   - Audit Trail: All state-changing operations logged

6. **DeadlineCheckService** (Background Service)
   - Responsibilities:
     - Periodically scan tasks for overdue status
     - Mark overdue tasks
     - Trigger notifications for deadline breaches
     - Log deadline events
   - Execution: Runs in background via `IHostedService`
   - Frequency: Configurable interval (default: hourly)

**Design Principles Applied**:
- Single Responsibility Principle (each service has one reason to change)
- Dependency Injection for testability
- Transaction handling for data consistency
- Comprehensive error handling and logging
- No direct database queries (uses repositories)

#### 3.1.3 Data Access Layer (Repositories)

**Purpose**: Abstract database operations, provide consistent data interface

**Repository Pattern Implementation**:

```csharp
interface IRepository<T> where T : class
{
    IEnumerable<T> GetAll();
    T GetById(int id);
    void Add(T entity);
    void Update(T entity);
    void Delete(T entity);
    void Save();
}
```

**Concrete Repositories**:
1. **UserRepository** - User CRUD and queries by email
2. **TaskRepository** - Task queries (by user, by status, filtered)
3. **RoleRepository** - Role retrieval
4. **CategoryRepository** - Category retrieval
5. **ActivityLogRepository** - Activity log persistence and queries

**Benefits**:
- Testable: Can mock for unit tests
- Maintainable: Data logic centralized
- Flexible: Switch database without changing services

#### 3.1.4 Middleware & Cross-Cutting Concerns

1. **ExceptionMiddleware**
   - Purpose: Catch all unhandled exceptions
   - Responsibilities:
     - Log full exception details
     - Return standardized error response
     - Prevent sensitive info leaking to client
   - Response Format:
     ```json
     {
       "StatusCode": 500,
       "Message": "Internal Server Error",
       "Details": "Optional stack trace (dev only)"
     }
     ```

2. **JWT Authentication Middleware**
   - Purpose: Validate JWT token on protected endpoints
   - Responsibilities:
     - Extract token from Authorization header
     - Validate signature and expiration
     - Populate User claims (Id, Email, Role)
   - Configuration: Symmetric key defined in appsettings.json

3. **CORS Middleware**
   - Purpose: Allow cross-origin requests from frontend
   - Configuration: Frontend origin whitelist
   - Methods: GET, POST, PUT, DELETE

#### 3.1.5 DTOs (Data Transfer Objects)

**Purpose**: Define API contracts, decouple from domain models

**DTO Categories**:

1. **Auth DTOs**
   - `RegisterDto`: { Name, Email, Password }
   - `LoginDto`: { Email, Password }
   - `AuthResponse`: { Token, User }

2. **Task DTOs**
   - `CreateTaskDto`: { Title, Description, Priority, CategoryId, AssignedTo, DueDate }
   - `UpdateTaskDto`: { Title, Description, Priority, CategoryId, AssignedTo, DueDate, Status }
   - `TaskStatsDto`: { Total, Completed, Pending, InProgress, ByPriority, ByCategory }
   - `TaskResponseDto`: { Id, Title, Description, Status, Priority, DueDate, CreatedBy, AssignedTo, Category }

3. **User DTOs**
   - `CreateUserDto`: { Name, Email, Password, RoleId }
   - `UpdateUserDto`: { Name }
   - `AdminUpdateUserDto`: { Name, RoleId }
   - `UserResponseDto`: { Id, Name, Email, Role, CreatedAt }

**Design Benefits**:
- API versioning without breaking domain model
- Security: Hide internal fields (e.g., PasswordHash)
- Flexibility: Add/remove fields independently

### 3.2 Frontend Components (React 19)

#### 3.2.1 Component Hierarchy

```
App (Root)
├── AuthLayout
│   ├── LoginPage
│   └── RegisterPage
├── MainLayout
│   ├── Sidebar (Navigation)
│   ├── Header (User profile, logout)
│   └── Content
│       ├── DashboardPage
│       │   ├── TaskStatsCard
│       │   ├── TaskPriorityChart (if using chart library)
│       │   └── RecentActivityWidget
│       ├── TaskListPage
│       │   ├── TaskTable
│       │   ├── TaskFilters
│       │   ├── TaskCreateDialog
│       │   └── TaskEditDialog
│       ├── UserManagementPage (Admin only)
│       │   ├── UserTable
│       │   ├── UserCreateDialog
│       │   └── UserEditDialog
│       └── ActivityLogsPage (Admin only)
│           └── ActivityLogTable
```

#### 3.2.2 State Management Strategy

- **Local Component State**: Form inputs, UI toggles
- **Context API**: Global state (current user, auth token)
- **Custom Hooks**: Reusable logic (useApi, usePagination)
- **No Redux/Zustand**: Excessive for current requirements; can be added later

#### 3.2.3 HTTP Client Integration (Axios)

```javascript
// api/client.js
const apiClient = axios.create({
  baseURL: process.env.VITE_API_URL || 'http://localhost:7155/api',
  timeout: 5000,
});

// Interceptors
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
    }
    return Promise.reject(error);
  }
);
```

#### 3.2.4 Key Components

1. **DashboardPage**
   - Displays role-based statistics
   - Uses TaskStatsDto from backend
   - Refresh interval: 5 minutes (configurable)

2. **TaskListPage**
   - Paginated task display
   - Filters: Status, Priority, Category
   - Sorting: By creation date, due date, priority
   - Actions: Create, Edit, Delete, UpdateStatus

3. **TaskCreateEditDialog**
   - Form with validation
   - Date picker for DueDate
   - Dropdown for Category, AssignedTo (admin only)
   - Submit to POST /api/tasks or PUT /api/tasks/{id}

4. **UserManagementPage** (Admin only)
   - User CRUD operations
   - Role assignment
   - Delete with confirmation

5. **ActivityLogsPage** (Admin only)
   - Paginated activity log display
   - Filter by date range, user, activity type

---

## 4. DATA DESIGN

### 4.1 Database Schema

#### 4.1.1 Tables and Relationships

```sql
-- Roles Table (Reference/Lookup)
CREATE TABLE Roles(
    Id INT PRIMARY KEY IDENTITY,
    Name NVARCHAR(50) NOT NULL UNIQUE
);

-- Users Table (Core Entity)
CREATE TABLE Users(
    Id INT PRIMARY KEY IDENTITY,
    Name NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) UNIQUE NOT NULL,
    PasswordHash NVARCHAR(255) NOT NULL,
    RoleId INT NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (RoleId) REFERENCES Roles(Id)
);

-- Categories Table (Reference/Lookup)
CREATE TABLE Categories(
    Id INT PRIMARY KEY IDENTITY,
    Name NVARCHAR(100) UNIQUE NOT NULL
);

-- Tasks Table (Core Entity)
CREATE TABLE Tasks(
    Id INT PRIMARY KEY IDENTITY,
    Title NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX),
    Status NVARCHAR(50) CHECK (Status IN ('Pending', 'InProgress', 'Completed')) DEFAULT 'Pending',
    Priority NVARCHAR(50) CHECK (Priority IN ('Low', 'Medium', 'High')) DEFAULT 'Medium',
    CreatedAt DATETIME DEFAULT GETDATE(),
    DueDate DATETIME,
    CreatedBy INT NOT NULL,
    AssignedTo INT NOT NULL,
    CategoryId INT,
    FOREIGN KEY (CreatedBy) REFERENCES Users(Id),
    FOREIGN KEY (AssignedTo) REFERENCES Users(Id),
    FOREIGN KEY (CategoryId) REFERENCES Categories(Id),
    CONSTRAINT CK_DueDate CHECK (DueDate >= CreatedAt)
);

-- Activity Logs Table (Audit Trail)
CREATE TABLE ActivityLogs(
    Id INT PRIMARY KEY IDENTITY,
    ActivityType NVARCHAR(50) NOT NULL,
    Message NVARCHAR(MAX) NOT NULL,
    Timestamp DATETIME DEFAULT GETDATE(),
    Icon NVARCHAR(10),
    UserId INT NULL,
    TaskId INT NULL,
    FOREIGN KEY (UserId) REFERENCES Users(Id),
    FOREIGN KEY (TaskId) REFERENCES Tasks(Id)
);
```

#### 4.1.2 Indexes for Performance

```sql
-- Query optimization indexes
CREATE INDEX idx_tasks_assignedto ON Tasks(AssignedTo);
CREATE INDEX idx_tasks_createdby ON Tasks(CreatedBy);
CREATE INDEX idx_tasks_status ON Tasks(Status);
CREATE INDEX idx_tasks_duedate ON Tasks(DueDate);
CREATE INDEX idx_activitylogs_timestamp ON ActivityLogs(Timestamp DESC);
CREATE INDEX idx_activitylogs_userid ON ActivityLogs(UserId);
CREATE UNIQUE INDEX idx_users_email ON Users(Email);
```

#### 4.1.3 Entity Relationships

**User → Role** (Many-to-One)
- One role can have many users
- Every user must have a role
- Cardinality: N:1

**Task → User (CreatedBy)** (Many-to-One)
- One user can create many tasks
- Every task has a creator
- Cardinality: N:1

**Task → User (AssignedTo)** (Many-to-One)
- One user can have many assigned tasks
- Every task is assigned to one user
- Cardinality: N:1

**Task → Category** (Many-to-One)
- One category can have many tasks
- Task category is optional
- Cardinality: N:1

**ActivityLog → User** (Many-to-One)
- One user can have many activity logs
- Activity log user is optional (system events)
- Cardinality: N:1

**ActivityLog → Task** (Many-to-One)
- One task can have many activity logs
- Activity log task is optional (user events)
- Cardinality: N:1

#### 4.1.4 Entity-Relationship Diagram (ERD)

```
┌─────────────────┐         ┌──────────────────┐
│     Roles       │◄────┐   │     Users        │
├─────────────────┤     │   ├──────────────────┤
│ Id (PK)         │     └───┤ RoleId (FK)      │
│ Name            │         │ Id (PK)          │
└─────────────────┘         │ Name             │
                            │ Email            │
                            │ PasswordHash     │
                            │ CreatedAt        │
                            └──────────────────┘
                                   ▲
                       ┌───────────┴───────────┐
                       │                       │
                       │ CreatedBy (FK)        │ AssignedTo (FK)
                       │                       │
                    ┌──▼───────────────────────▼─┐
                    │        Tasks              │
                    ├───────────────────────────┤
                    │ Id (PK)                   │
                    │ Title                     │
                    │ Description               │
                    │ Status                    │
                    │ Priority                  │
                    │ CreatedAt                 │
                    │ DueDate                   │
                    │ CreatedBy (FK)            │
                    │ AssignedTo (FK)           │
                    │ CategoryId (FK)           │
                    └────────┬──────────────────┘
                             │
                             │ CategoryId (FK)
                             │
                    ┌────────▼──────────────┐
                    │   Categories          │
                    ├───────────────────────┤
                    │ Id (PK)               │
                    │ Name                  │
                    └───────────────────────┘

┌─────────────────────────────────────────┐
│      ActivityLogs (Audit Trail)         │
├─────────────────────────────────────────┤
│ Id (PK)                                 │
│ ActivityType                            │
│ Message                                 │
│ Timestamp                               │
│ Icon                                    │
│ UserId (FK) → Users (nullable)          │
│ TaskId (FK) → Tasks (nullable)          │
└─────────────────────────────────────────┘
```

#### 4.1.5 Data Types & Validation

| Field | Data Type | Constraints | Rationale |
|-------|-----------|-------------|-----------|
| **Id** | INT IDENTITY | PK | Auto-incrementing primary key |
| **Title (Task)** | NVARCHAR(200) | NOT NULL | Task title required; 200 chars sufficient |
| **Description** | NVARCHAR(MAX) | NULL | Large text support; optional |
| **Email** | NVARCHAR(100) | UNIQUE, NOT NULL | Unique identifier; normalized format |
| **PasswordHash** | NVARCHAR(255) | NOT NULL | BCrypt hash; fixed length |
| **Status** | NVARCHAR(50) | CHECK constraint | Limited to Pending, InProgress, Completed |
| **Priority** | NVARCHAR(50) | CHECK constraint | Limited to Low, Medium, High |
| **DueDate** | DATETIME | >= CreatedAt | Ensures due date is not before creation |
| **Timestamp** | DATETIME | DEFAULT GETDATE() | Server timestamp for consistency |

### 4.2 Data Dictionary

| Entity | Description | Purpose |
|--------|-------------|---------|
| **Users** | System user accounts | Authentication, authorization, task assignment |
| **Roles** | User role definitions (Admin, User) | RBAC, permission enforcement |
| **Tasks** | Task records | Core business entity for task tracking |
| **Categories** | Task categories (Work, Personal, Study) | Task organization and filtering |
| **ActivityLogs** | Audit trail entries | Compliance, troubleshooting, analytics |

### 4.3 Data Consistency & Integrity

**Referential Integrity**:
- Foreign key constraints enforced at database level
- Cascading deletes NOT used (safer for audit trail)
- Manual cleanup of orphaned records via stored procedures

**Business Rules**:
- Email must be unique (enforced via constraint)
- Status transitions: Pending → InProgress → Completed
- DueDate must be >= CreatedAt (enforced via check constraint)
- Every task must have an assigned user
- Activity logs are append-only (no updates/deletes)

**Data Validation**:
- Application-level validation in DTOs
- Database-level constraints for critical rules
- Both layers ensure consistency

---

## 5. MODULE DESIGN

### 5.1 Backend Modules

#### 5.1.1 Program.cs (Dependency Injection & Configuration)

**Responsibilities**:
- Configure ASP.NET Core pipeline
- Register services in IoC container
- Setup Serilog logging
- Configure middleware
- Configure Entity Framework Core

**Key Configuration**:
```csharp
var builder = WebApplicationBuilder.CreateBuilder(args);

// DbContext
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Services
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<TaskService>();
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<NotificationService>();

// Repositories
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ITaskRepository, TaskRepository>();

// JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => {
        options.TokenValidationParameters = new TokenValidationParameters {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ValidateIssuer = false,
            ValidateAudience = false
        };
    });

// Background Services
builder.Services.AddHostedService<DeadlineCheckService>();

// Logging (Serilog)
builder.Host.UseSerilog((context, config) =>
    config.WriteTo.Console()
          .WriteTo.File("logs/log.txt", rollingInterval: RollingInterval.Day));

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS
builder.Services.AddCors(options =>
    options.AddPolicy("AllowFrontend", policy =>
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyMethod()
              .AllowAnyHeader()));
```

#### 5.1.2 AppDbContext (Entity Framework Configuration)

**Responsibilities**:
- Define DbSets for each entity
- Configure entity relationships (fluent API)
- Specify table and column mappings
- Seed initial data (roles, categories)

**Key Configuration**:
```csharp
public class AppDbContext : DbContext {
    public DbSet<User> Users { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<TaskItem> Tasks { get; set; }
    public DbSet<Category> Categories { get; set; }
    public DbSet<ActivityLog> ActivityLogs { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder) {
        // Define relationships, constraints, seed data
        modelBuilder.Entity<Role>().HasData(
            new Role { Id = 1, Name = "Admin" },
            new Role { Id = 2, Name = "User" }
        );
    }
}
```

### 5.2 Testing Architecture (xUnit)

#### 5.2.1 Unit Test Organization

**Test Project Structure**:
```
TaskManagement.API.Tests/
├── Services/
│   ├── TaskServiceTests.cs
│   ├── UserServiceTests.cs
│   └── AuthServiceTests.cs
├── Controllers/
│   └── TaskControllerTests.cs
└── Fixtures/
    ├── AppDbContextFixture.cs
    └── TestDataBuilder.cs
```

#### 5.2.2 Test Strategy

**Approach**: Arrange-Act-Assert (AAA)

**Isolation**: InMemory EF Core database for data access layer

**Mocking**: Moq for service dependencies

**Coverage**: 17+ comprehensive test cases covering:
- Happy path scenarios
- Error conditions
- Edge cases
- Authorization rules

**Example Test**:
```csharp
[Fact]
public void CreateTask_WithValidInput_ReturnsCreatedTask() {
    // Arrange
    var taskService = new TaskService(mockRepository, mockNotifier);
    var createTaskDto = new CreateTaskDto {
        Title = "Test Task",
        AssignedTo = 1,
        Priority = "High"
    };

    // Act
    var result = taskService.CreateTask(createTaskDto);

    // Assert
    Assert.NotNull(result);
    Assert.Equal("Test Task", result.Title);
    Assert.Equal("High", result.Priority);
}
```

---

## 6. TECHNICAL DESIGN DECISIONS

### 6.1 Authentication & Authorization

**JWT Token-Based Authentication**:
- **Stateless**: No session storage required
- **Scalable**: Supports horizontal scaling
- **Token Payload**: UserId, Email, Role, Expiration
- **Expiration**: 1 hour (configurable)
- **Algorithm**: HS256 (HMAC SHA-256)
- **Secret Key**: Stored in appsettings.json (move to Azure Key Vault in production)

**Role-Based Access Control (RBAC)**:
- **Roles**: Admin, User
- **Enforcement**: Controller-level `[Authorize]` attribute
- **Admin Permissions**: Full system access
- **User Permissions**: Personal task access only

### 6.2 Password Security

- **Algorithm**: BCrypt with salt
- **Salt Rounds**: 10 (configurable)
- **Never Logged**: Password never appears in logs or debug output
- **Hashing Library**: BCrypt.Net-Next NuGet package

### 6.3 Exception Handling Strategy

**Centralized Exception Middleware**:
- Catches all unhandled exceptions
- Logs full details for debugging
- Returns sanitized response to client
- Prevents information disclosure

**Response Format**:
```json
{
  "StatusCode": 500,
  "Message": "An error occurred while processing your request",
  "TraceId": "0HN1GDHR9S91D:00000001"
}
```

### 6.4 Logging Strategy

**Serilog Configuration**:
- **Console Output**: Development/debugging
- **File Output**: Production logging
- **Rolling File**: Daily log rotation
- **Structured Logging**: JSON-compatible format
- **Log Levels**: Information (default), Warning, Error, Fatal

**What NOT to Log**:
- Passwords or password hashes
- JWT tokens or secrets
- Personal Identifiable Information (PII) beyond user ID
- Raw SQL queries with sensitive parameters

### 6.5 Performance Optimization

**Query Optimization**:
- Indexes on frequently filtered columns (AssignedTo, Status, DueDate)
- Eager loading via `.Include()` to prevent N+1 queries
- Pagination for large result sets (default: 20 items per page)

**Caching Strategy**:
- In-memory caching for roles and categories (low-frequency changes)
- Cache invalidation on updates
- No caching for user-specific data (security)

**Connection Pooling**:
- Entity Framework Core built-in pooling
- Max pool size: 128 connections
- Connection timeout: 30 seconds

---

## 7. SECURITY ARCHITECTURE

### 7.1 Security Layers

1. **Transport Security**
   - HTTPS/TLS 1.2+ for all traffic
   - Certificate pinning (optional for mobile apps)

2. **Application Security**
   - JWT authentication with expiration
   - CORS policy enforcement
   - Input validation and sanitization
   - SQL injection prevention (parameterized queries via EF Core)

3. **Authorization Security**
   - Role-based access control (RBAC)
   - Resource-level authorization (task ownership checks)
   - Principle of least privilege

4. **Data Security**
   - Passwords hashed with BCrypt
   - No sensitive data in logs
   - Encrypted database backup (production)

### 7.2 OWASP Top 10 Mitigation

| OWASP Risk | Mitigation Strategy |
|------------|-------------------|
| A01 - Broken Access Control | RBAC, authorization middleware |
| A02 - Cryptographic Failure | HTTPS/TLS, BCrypt hashing |
| A03 - Injection | EF Core parameterized queries |
| A04 - Insecure Design | Security-first architecture |
| A05 - Security Misconfiguration | Secure defaults, environment-based config |
| A06 - Vulnerable Components | NuGet dependency management, automated updates |
| A07 - Authentication Failure | JWT validation, password hashing |
| A08 - Integrity Failures | API versioning, input validation |
| A09 - Logging Failures | Comprehensive audit trail |
| A10 - SSRF | Input validation, network policies |

---

## 8. DEPLOYMENT ARCHITECTURE

### 8.1 Deployment Model

```
┌──────────────────────────────────────────────────────────────┐
│                   Production Environment                     │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌────────────────┐                                           │
│  │   Load Balancer│ (Optional for HA)                         │
│  └────────┬───────┘                                           │
│           │                                                    │
│  ┌────────▼──────────────┬───────────────────┐               │
│  │  API Instance 1       │  API Instance 2   │               │
│  │  (ASP.NET Core 8)     │  (ASP.NET Core 8) │               │
│  └────────┬──────────────┴───────────────────┘               │
│           │                                                    │
│           │ Shared Connection String                         │
│  ┌────────▼──────────────────────────────────┐               │
│  │   SQL Server Database                     │               │
│  │   - Master Database (myDB)                │               │
│  │   - Backup & Recovery Plan                │               │
│  └───────────────────────────────────────────┘               │
│                                                               │
│  ┌───────────────────────────────────────────┐               │
│  │   File Storage (Logs)                     │               │
│  │   - Rolling daily logs                    │               │
│  │   - 30-day retention                      │               │
│  └───────────────────────────────────────────┘               │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### 8.2 Environment Configuration

**Development**:
- LocalDB for database
- Console logging
- Swagger UI enabled
- HTTPS disabled (http://localhost:7155)

**Staging**:
- SQL Server instance
- File logging
- JWT validation enabled
- HTTPS enabled

**Production**:
- SQL Server with backups
- File logging (archived)
- JWT with prod secret
- HTTPS with CA-signed certificate
- Monitoring and alerting enabled

### 8.3 CI/CD Pipeline

**Build & Test**:
```powershell
./sonar-scanner-example.ps1
# 1. Restore NuGet packages
# 2. Build solution
# 3. Run unit tests
# 4. Run SonarQube static analysis
# 5. Publish results
```

**Deployment**:
- Manual or automated via GitHub Actions/Azure Pipelines
- Database migration: `dotnet ef database update`
- Service restart and health check

---

## 9. ERROR HANDLING & LOGGING

### 9.1 Error Handling Flow

```
Request → Validation → Service → Exception → Middleware → Response
                           ↓
                    Catch Exception
                           ↓
                    Log Details
                           ↓
                    Create Error Response
                           ↓
                    Return to Client
```

### 9.2 Logging Examples

**User Registration**:
```
[INFO] User registration attempt: email@example.com
[INFO] Password hashed successfully
[INFO] User created: ID=7, Email=email@example.com, Role=User
[INFO] JWT token generated
[INFO] User registration successful: email@example.com
```

**Task Creation**:
```
[INFO] Task creation request: {Title: "Fix Bug", AssignedTo: 5, Priority: "High"}
[INFO] Task created: ID=42, Title=Fix Bug, AssignedTo=5
[INFO] Notification sent: Task assigned to user 5
[INFO] Activity logged: TaskCreated
```

**Error Scenario**:
```
[ERROR] Invalid task priority: CRITICAL (valid: Low, Medium, High)
[ERROR] StackTrace: at TaskService.ValidatePriority...
[ERROR] RequestId: 0HN1GDHR9S91D:00000001
→ Client receives: { StatusCode: 400, Message: "Invalid priority" }
```

---

## 10. DESIGN TRADE-OFFS

| Decision | Chosen Approach | Alternative | Rationale |
|----------|-----------------|-------------|-----------|
| **Auth Token** | JWT (stateless) | Session cookies | Scalability, API-first design |
| **ORM** | EF Core | Dapper | Built-in, LINQ support, migrations |
| **Frontend State** | React Context | Redux | Simpler for current scope; Redux adds complexity |
| **Notifications** | Console | Message Queue | Synchronous, simpler for POC; can evolve to RabbitMQ/Azure Service Bus |
| **Logging** | File rolling logs | Centralized (ELK) | Simpler deployment; can add ELK stack later |
| **Background Jobs** | IHostedService | Hangfire | Built-in .NET feature; Hangfire adds persistence complexity |

---

## 11. SCALABILITY CONSIDERATIONS

### 11.1 Horizontal Scaling

- **Stateless API**: Multiple instances can run behind load balancer
- **Shared Database**: All instances connect to same SQL Server
- **Session Management**: JWT eliminates session affinity requirements

### 11.2 Vertical Scaling

- **Database**: Upgrade CPU/RAM/Storage
- **API Server**: Increase server resources
- **Connection Pool**: Adjust max connections

### 11.3 Future Optimization

- **Caching Layer**: Redis for distributed caching
- **Message Queue**: RabbitMQ/Azure Service Bus for async notifications
- **Database Sharding**: If data grows significantly
- **CDN**: For frontend static assets

---

## APPENDIX A: Configuration Files

### A.1 appsettings.json

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=myDB;Trusted_Connection=True;"
  },
  "Jwt": {
    "Secret": "your-super-secret-key-min-32-characters",
    "ExpirationMinutes": 60
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information"
    }
  }
}
```

---

## APPENDIX B: Technology Versions

| Technology | Version | Purpose |
|-----------|---------|---------|
| .NET SDK | 8.0+ | Backend runtime |
| Entity Framework Core | 8.0 | ORM |
| SQL Server | 2019+ | Database |
| React | 19 | Frontend framework |
| Vite | 5.0+ | Build tool |
| Node.js | 18+ | Runtime (frontend) |
| xUnit | Latest | Testing |
| Serilog | Latest | Logging |

---

**Document Approval**:
- [ ] Solutions Architect
- [ ] Backend Lead
- [ ] Frontend Lead
- [ ] DevOps Lead

**Change Log**:
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 22, 2026 | System | Initial creation |

---
*End of SDS Document*
