# Task Management System - Database Schema Documentation

## Database Overview

**Database Name**: `myDB`
**Database System**: SQL Server (2019+) or SQL Server LocalDB
**Connection String**: `Server=(localdb)\MSSQLLocalDB;Database=myDB;Trusted_Connection=True;`

The database follows a normalized relational schema with proper foreign key constraints, check constraints, and indexes for optimal query performance.


## Entity Relationship Diagram (Logical)

```
┌─────────────────┐
│     Roles       │
├─────────────────┤
│ PK Id (int)     │
│    Name         │────────────┐
└─────────────────┘            │
                               │ 1:N Relationship
┌─────────────────────────┐    │
│       Users             │◄───┘
├─────────────────────────┤
│ PK Id (int)             │
│    Name (nvarchar)      │
│    Email (nvarchar)     │ (unique)
│    PasswordHash         │
│ FK RoleId (int)         │
│    CreatedAt (datetime) │
└─────────────────────────┘
    1                1  │ N
    │────────┬──────────┤
    │        │          │
    ▼        ▼          ▼
CreatedBy  AssignedTo  UserId (ActivityLogs)
    │        │          │
    │        │          │
┌──────────────────────────────┐    ┌──────────────────┐
│        Tasks                 │    │  ActivityLogs    │
├──────────────────────────────┤    ├──────────────────┤
│ PK Id (int)                  │    │ PK Id (int)      │
│    Title (nvarchar)          │    │    ActivityType  │
│    Description (nvarchar)    │    │    Message       │
│    Status (nvarchar)         │◄───┤    Timestamp     │
│    Priority (nvarchar)       │    │ FK UserId        │
│    CreatedAt (datetime)      │    │ FK TaskId        │
│    DueDate (datetime)        │    │    Icon          │
│ FK CreatedBy (int)           │    └──────────────────┘
│ FK AssignedTo (int)          │
│ FK CategoryId (int)          │
└──────────────────────────────┘
    1                │
    │                N
    │
┌─────────────────────┐
│   Categories        │
├─────────────────────┤
│ PK Id (int)         │
│    Name (nvarchar)  │ (unique)
└─────────────────────┘
```


## Table Definitions

### 1. Roles Table

**Purpose**: Stores system roles for role-based access control

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| Id | int | PRIMARY KEY, IDENTITY(1,1) | Unique role identifier |
| Name | nvarchar(50) | NOT NULL | Role name (Admin, User) |

**Default Data**:
```sql
INSERT INTO Roles (Name) VALUES ('Admin'), ('User');
```

**Usage**: Reference table for user roles, used in JWT claims and authorization checks

**Indexes**: Primary key (automatically indexed)

---

### 2. Users Table

**Purpose**: Stores system user accounts with authentication data

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| Id | int | PRIMARY KEY, IDENTITY(1,1) | Unique user identifier |
| Name | nvarchar(100) | NULL | User's full name |
| Email | nvarchar(100) | UNIQUE NOT NULL | Login email (must be unique) |
| PasswordHash | nvarchar(255) | NOT NULL | BCrypt hashed password |
| RoleId | int | FOREIGN KEY REFERENCES Roles(Id) | User's role (Admin/User) |
| CreatedAt | datetime | DEFAULT GETDATE() | Account creation timestamp |

**Constraints**:
- Email must be unique (prevents duplicate accounts)
- RoleId must reference valid role
- PasswordHash is required and never null

**Indexes**:
- Primary key on Id
- Unique index on Email (for fast login lookups)
- Foreign key index on RoleId

**Typical Record**:
```json
{
  "Id": 1,
  "Name": "Admin User",
  "Email": "admin@example.com",
  "PasswordHash": "$2b$12$abc123...xyz789",
  "RoleId": 1,
  "CreatedAt": "2024-01-01T00:00:00"
}
```

---

### 3. Categories Table

**Purpose**: Predefined task categories for organization and filtering

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| Id | int | PRIMARY KEY, IDENTITY(1,1) | Unique category identifier |
| Name | nvarchar(100) | UNIQUE NOT NULL | Category name |

**Default Data**:
```sql
INSERT INTO Categories (Name) VALUES ('Work'), ('Personal'), ('Study');
```

**Usage**: Categories help organize tasks; extensible for new categories

**Typical Records**:
```json
[
  { "Id": 1, "Name": "Work" },
  { "Id": 2, "Name": "Personal" },
  { "Id": 3, "Name": "Study" }
]
```

---

### 4. Tasks Table

**Purpose**: Core task records with lifecycle management

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| Id | int | PRIMARY KEY, IDENTITY(1,1) | Unique task identifier |
| Title | nvarchar(200) | NULL | Task title/summary |
| Description | nvarchar(MAX) | NULL | Detailed task description |
| Status | nvarchar(50) | CHECK (Status IN ('Pending', 'InProgress', 'Completed')) | Task status |
| Priority | nvarchar(50) | CHECK (Priority IN ('Low', 'Medium', 'High')) | Task priority level |
| CreatedAt | datetime | DEFAULT GETDATE() | Task creation timestamp |
| DueDate | datetime | NULL, CHECK (DueDate >= CreatedAt) | Task deadline |
| CreatedBy | int | FOREIGN KEY REFERENCES Users(Id) | Admin who created task |
| AssignedTo | int | FOREIGN KEY REFERENCES Users(Id) | User assigned to task |
| CategoryId | int | FOREIGN KEY REFERENCES Categories(Id) | Task category |

**Constraints**:
- Status must be one of: Pending, InProgress, Completed
- Priority must be one of: Low, Medium, High
- DueDate must be >= CreatedAt (no past deadlines)
- CreatedBy and AssignedTo must reference valid users
- CategoryId must reference valid category

**Indexes**:
- Primary key on Id
- `idx_tasks_assignedto` on AssignedTo (optimizes "get tasks for user" queries)
- Foreign key indexes on CreatedBy, AssignedTo, CategoryId

**Typical Record**:
```json
{
  "Id": 1,
  "Title": "Fix Login Bug",
  "Description": "Resolve authentication issue in login module",
  "Status": "Pending",
  "Priority": "High",
  "CreatedAt": "2024-05-20T10:30:00",
  "DueDate": "2024-05-22T23:59:00",
  "CreatedBy": 6,
  "AssignedTo": 7,
  "CategoryId": 1
}
```

**Status Lifecycle**:
```
Pending ──→ InProgress ──→ Completed
 │             │              │
 └─────────────┴──────────────┘
    (admin can update to any state)
```

---

### 5. ActivityLogs Table

**Purpose**: Comprehensive audit trail of all system activities

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| Id | int | PRIMARY KEY, IDENTITY(1,1) | Unique log entry identifier |
| ActivityType | nvarchar(50) | NOT NULL | Type of activity performed |
| Message | nvarchar(MAX) | NOT NULL | Human-readable activity description |
| Timestamp | datetime | DEFAULT GETDATE() | When activity occurred |
| Icon | nvarchar(10) | NULL | Emoji or icon representation |
| UserId | int | FOREIGN KEY REFERENCES Users(Id), NULL | User involved (nullable for system events) |
| TaskId | int | FOREIGN KEY REFERENCES Tasks(Id), NULL | Task involved (nullable for user/system events) |

**Foreign Keys**:
- UserId references Users.Id (nullable)
- TaskId references Tasks.Id (nullable)

**Indexes**:
- Primary key on Id
- Foreign key indexes on UserId, TaskId
- Composite index on (Timestamp, ActivityType) for filtering

**Activity Types Logged**:
| ActivityType | Trigger | Icon | Example Message |
|---|---|---|---|
| TaskAdded | New task created | 📝 | New task added: Fix Login Bug |
| TaskUpdated | Task modified | ✏️ | Task updated: title changed |
| TaskReviewRequested | User marks complete | 🔔 | John Doe requested admin review for task "Fix Login Bug" |
| TaskCompleted | Admin marks complete | ✅ | Task completed: Fix Login Bug |
| TaskDeleted | Task removed | 🗑️ | Task deleted: Fix Login Bug |
| UserRegistered | New account created | 👤 | New user registered: john@example.com |
| UserUpdated | User profile modified | ✏️ | User profile updated |
| UserDeleted | User account removed | 👥 | User deleted: john@example.com |
| DeadlineApproaching | Background check | ⏰ | Task deadline approaching in 2 hours |
| DeadlinePassed | Background check | ⛔ | Task deadline passed |

**Typical Records**:
```json
[
  {
    "Id": 1,
    "ActivityType": "TaskAdded",
    "Message": "New task added: Fix Login Bug",
    "Timestamp": "2024-05-20T10:30:00",
    "Icon": "📝",
    "UserId": 6,
    "TaskId": 1
  },
  {
    "Id": 2,
    "ActivityType": "TaskReviewRequested",
    "Message": "John Doe requested admin review for task \"Fix Login Bug\"",
    "Timestamp": "2024-05-20T14:30:00",
    "Icon": "🔔",
    "UserId": 7,
    "TaskId": 1
  },
  {
    "Id": 3,
    "ActivityType": "UserRegistered",
    "Message": "New user registered: jane@example.com",
    "Timestamp": "2024-05-21T09:00:00",
    "Icon": "👤",
    "UserId": 8,
    "TaskId": null
  }
]
```

**Retention Policy**: Currently no automatic cleanup (consider implementing for large deployments)



## Data Types Used

### String Types
- `nvarchar(50)`: Short strings (Names, Role names)
- `nvarchar(100)`: Medium strings (Email, User names)
- `nvarchar(200)`: Task titles
- `nvarchar(MAX)`: Unlimited text (Descriptions, Messages)

### Numeric Types
- `int`: Integer identifiers (all Id columns, counts)
- Used for identity auto-increment

### Date/Time Types
- `datetime`: All timestamps recorded in database timezone
- Uses GETDATE() for current timestamp
- DueDate can be NULL (optional deadline)


## Constraints & Validations

### Check Constraints

**Tasks.Status**:
```sql
CHECK (Status IN ('Pending', 'InProgress', 'Completed'))
```
Ensures only valid status values are stored.

**Tasks.Priority**:
```sql
CHECK (Priority IN ('Low', 'Medium', 'High'))
```
Ensures only valid priority levels are stored.

**Tasks.DueDate**:
```sql
CHECK (DueDate >= CreatedAt)
```
Ensures due date is not before creation date.

### Foreign Key Constraints

```sql
-- Tasks references Users (CreatedBy)
ALTER TABLE Tasks ADD CONSTRAINT FK_Tasks_CreatedBy 
  FOREIGN KEY (CreatedBy) REFERENCES Users(Id);

-- Tasks references Users (AssignedTo)
ALTER TABLE Tasks ADD CONSTRAINT FK_Tasks_AssignedTo 
  FOREIGN KEY (AssignedTo) REFERENCES Users(Id);

-- Tasks references Categories
ALTER TABLE Tasks ADD CONSTRAINT FK_Tasks_Category 
  FOREIGN KEY (CategoryId) REFERENCES Categories(Id);

-- Users references Roles
ALTER TABLE Users ADD CONSTRAINT FK_Users_Role 
  FOREIGN KEY (RoleId) REFERENCES Roles(Id);

-- ActivityLogs references Users
ALTER TABLE ActivityLogs ADD CONSTRAINT FK_ActivityLogs_User 
  FOREIGN KEY (UserId) REFERENCES Users(Id);

-- ActivityLogs references Tasks
ALTER TABLE ActivityLogs ADD CONSTRAINT FK_ActivityLogs_Task 
  FOREIGN KEY (TaskId) REFERENCES Tasks(Id);
```


## Indexes

### Clustered Indexes (on Primary Keys)
- Users.Id
- Tasks.Id
- Roles.Id
- Categories.Id
- ActivityLogs.Id

### Non-Clustered Indexes

**idx_tasks_assignedto** (Critical for performance)
```sql
CREATE INDEX idx_tasks_assignedto ON Tasks(AssignedTo);
```
**Purpose**: Optimizes "GET /task" for regular users (O(log n) vs O(n))
**Usage**: `SELECT * FROM Tasks WHERE AssignedTo = @userId`

**Foreign Key Indexes** (Automatic)
- On Users.RoleId
- On Tasks.CreatedBy, AssignedTo, CategoryId
- On ActivityLogs.UserId, TaskId

**Potential Additional Indexes** (for optimization):
```sql
-- For filtering by status/priority
CREATE INDEX idx_tasks_status_priority ON Tasks(Status, Priority);

-- For date range queries
CREATE INDEX idx_tasks_duedate ON Tasks(DueDate);

-- For activity log queries
CREATE INDEX idx_activitylogs_timestamp ON ActivityLogs(Timestamp DESC);
CREATE INDEX idx_activitylogs_userid ON ActivityLogs(UserId);
```


## Query Patterns

### Common Queries

**Get all tasks for a user**:
```sql
SELECT * FROM Tasks WHERE AssignedTo = @userId;
-- Uses: idx_tasks_assignedto
```

**Get user with role**:
```sql
SELECT u.*, r.Name AS RoleName FROM Users u
INNER JOIN Roles r ON u.RoleId = r.Id
WHERE u.Id = @userId;
```

**Get pending tasks grouped by priority**:
```sql
SELECT Priority, COUNT(*) AS Count FROM Tasks
WHERE Status = 'Pending'
GROUP BY Priority;
```

**Get activity logs with user names**:
```sql
SELECT a.*, u.Name, t.Title FROM ActivityLogs a
LEFT JOIN Users u ON a.UserId = u.Id
LEFT JOIN Tasks t ON a.TaskId = t.Id
WHERE a.Timestamp >= @fromDate
ORDER BY a.Timestamp DESC;
```

**Get overdue tasks**:
```sql
SELECT * FROM Tasks
WHERE DueDate < GETDATE() AND Status != 'Completed';
```

**Get task statistics by user**:
```sql
SELECT 
  AssignedTo,
  SUM(CASE WHEN Status = 'Pending' THEN 1 ELSE 0 END) AS PendingCount,
  SUM(CASE WHEN Status = 'InProgress' THEN 1 ELSE 0 END) AS InProgressCount,
  SUM(CASE WHEN Status = 'Completed' THEN 1 ELSE 0 END) AS CompletedCount
FROM Tasks
GROUP BY AssignedTo;
```


## Maintenance Operations

### Backup Strategy

**Frequency**: Daily full backup + hourly transaction logs
**Location**: Azure Backup / AWS S3 (or on-premises backup)
**Retention**: 30 days minimum, 1 year recommended

```sql
-- Example backup command
BACKUP DATABASE myDB TO DISK = 'C:\backups\myDB_20240520.bak'
WITH INIT, COMPRESSION;
```

### Statistics & Maintenance

```sql
-- Update index statistics
EXEC sp_updatestats;

-- Rebuild fragmented indexes
ALTER INDEX idx_tasks_assignedto ON Tasks REBUILD;

-- Check database integrity
DBCC CHECKDB (myDB);
```

### Monitoring Queries

**Database Size**:
```sql
SELECT 
  SUM(size) * 8 / 1024 AS SizeMB
FROM sys.master_files
WHERE database_id = DB_ID('myDB');
```

**Table Row Counts**:
```sql
SELECT 
  OBJECT_NAME(p.object_id) AS TableName,
  SUM(p.rows) AS RowCount
FROM sys.partitions p
WHERE p.index_id IN (0, 1) AND p.object_id > 100
GROUP BY p.object_id;
```

**Index Fragmentation**:
```sql
SELECT 
  OBJECT_NAME(ips.object_id) AS TableName,
  i.name AS IndexName,
  ips.avg_fragmentation_in_percent
FROM sys.dm_db_index_physical_stats(DB_ID(), NULL, NULL, NULL, 'LIMITED') ips
INNER JOIN sys.indexes i ON ips.object_id = i.object_id 
  AND ips.index_id = i.index_id
WHERE ips.avg_fragmentation_in_percent > 10 AND ips.page_count > 1000;
```


## Migration Considerations

### Adding New Column
```sql
-- Add new column
ALTER TABLE Tasks ADD EstimatedHours INT DEFAULT 0;

-- Drop constraint and remove column
ALTER TABLE Tasks DROP CONSTRAINT DF_Tasks_EstimatedHours;
ALTER TABLE Tasks DROP COLUMN EstimatedHours;
```

### Adding New Status Option
```sql
-- Update check constraint (recreate)
ALTER TABLE Tasks DROP CONSTRAINT CK_Tasks_Status;
ALTER TABLE Tasks ADD CONSTRAINT CK_Tasks_Status 
  CHECK (Status IN ('Pending', 'InProgress', 'OnHold', 'Completed'));
```

### Creating Audit Table
```sql
-- Soft delete alternative (add IsDeleted flag)
ALTER TABLE Tasks ADD IsDeleted BIT DEFAULT 0;
CREATE INDEX idx_tasks_notdeleted ON Tasks(IsDeleted) 
  WHERE IsDeleted = 0;
```


## Performance Metrics

**Typical Table Sizes** (after 1 year of normal usage):
| Table | Est. Rows | Size |
|-------|-----------|------|
| Users | 100-500 | <1 MB |
| Roles | 2 | <1 KB |
| Categories | 5-20 | <1 KB |
| Tasks | 5,000-50,000 | 5-50 MB |
| ActivityLogs | 50,000-500,000 | 50-500 MB |

**Query Performance Targets**:
- User task retrieval: <100ms
- Create task: <50ms
- Get task stats: <200ms
- Activity log retrieval: <500ms (with pagination)


## Security Best Practices

1. **Encryption at Rest**: Use SQL Server TDE (Transparent Data Encryption)
2. **Encryption in Transit**: Always use HTTPS for database connections
3. **Access Control**: Restrict database access to app service accounts
4. **Audit Trail**: Enable SQL Server audit for sensitive table changes
5. **Sensitive Data**: Mask/redact passwords in logs/reports
6. **Backups**: Encrypt all database backups
