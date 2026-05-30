# Task Management System - API Documentation

## API Overview

The Task Management System exposes a RESTful API built on ASP.NET Core 8.0. All endpoints (except auth) require JWT authentication via the `Authorization: Bearer <token>` header.

### Base URL
```
https://localhost:7XXX/api
```
(Exact port displayed when running `dotnet run`)

### Authentication Header
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Response Format
All responses are JSON with standard HTTP status codes:
- **200 OK**: Successful GET/POST/PUT
- **201 Created**: Resource created
- **400 Bad Request**: Invalid input
- **401 Unauthorized**: Missing/invalid token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource doesn't exist
- **500 Internal Server Error**: Server error


## Authentication Endpoints

### 1. Register User
**Endpoint**: `POST /auth/register`
**Authentication**: None
**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```
**Response** (201 Created):
```json
{
  "message": "User registered successfully",
  "userId": 1,
  "email": "john@example.com"
}
```
**Description**: Creates a new user account with "User" role. Email must be unique.

---

### 2. Login
**Endpoint**: `POST /auth/login`
**Authentication**: None
**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```
**Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1laWRlbnRpZmllciI6IjEiLCJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9yb2xlIjoiVXNlciIsImV4cCI6MTcxNjMwMTIzNH0.abc..."
}
```
**Description**: Authenticates user and returns JWT token. Token contains userId and role in claims.

**Token Payload Example**:
```json
{
  "NameIdentifier": "1",           // userId
  "Role": "Admin|User",
  "exp": 1716301234
}
```


## Task Endpoints

### 3. Get All Tasks (or User Tasks)
**Endpoint**: `GET /task`
**Authentication**: Required
**Query Parameters**: None
**Response** (200 OK):
```json
[
  {
    "id": 1,
    "title": "Fix Login Bug",
    "description": "Resolve authentication issue in login module",
    "status": "Pending",
    "priority": "High",
    "createdAt": "2024-05-20T10:30:00",
    "dueDate": "2024-05-22T23:59:00",
    "createdBy": 6,
    "createdByUser": {
      "id": 6,
      "name": "Admin User",
      "role": {
        "id": 1,
        "name": "Admin"
      }
    },
    "assignedTo": 7,
    "assignedToUser": {
      "id": 7,
      "name": "John Doe",
      "role": {
        "id": 2,
        "name": "User"
      }
    },
    "categoryId": 1,
    "category": {
      "id": 1,
      "name": "Work"
    }
  }
]
```
**Description**: 
- **Admin**: Returns all tasks in the system
- **User**: Returns only tasks assigned to the user

---

### 4. Get Single Task
**Endpoint**: `GET /task/{id}`
**Authentication**: Required
**Path Parameters**:
- `id` (int): Task ID
**Response** (200 OK):
```json
{
  "id": 1,
  "title": "Fix Login Bug",
  "description": "Resolve authentication issue in login module",
  "status": "Pending",
  "priority": "High",
  "createdAt": "2024-05-20T10:30:00",
  "dueDate": "2024-05-22T23:59:00",
  "createdBy": 6,
  "createdByUser": {...},
  "assignedTo": 7,
  "assignedToUser": {...},
  "categoryId": 1,
  "category": {...}
}
```
**Error Response** (404 Not Found):
```json
{
  "error": "Task not found"
}
```
**Description**: Retrieves a specific task. Admin can view any task; users can only view assigned tasks.

---

### 5. Create Task
**Endpoint**: `POST /task`
**Authentication**: Required (Admin only)
**Authorization**: `[Authorize(Roles = "Admin")]`
**Request Body**:
```json
{
  "title": "Fix Login Bug",
  "description": "Resolve authentication issue in login module",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2024-05-22T23:59:00",
  "assignedTo": 7,
  "categoryId": 1
}
```
**Response** (201 Created):
```json
{
  "id": 1,
  "title": "Fix Login Bug",
  "description": "Resolve authentication issue in login module",
  "status": "Pending",
  "priority": "High",
  "createdAt": "2024-05-20T10:30:00",
  "dueDate": "2024-05-22T23:59:00",
  "createdBy": 6,
  "assignedTo": 7,
  "categoryId": 1
}
```
**Error Response** (400 Bad Request):
```json
{
  "errors": {
    "title": ["The Title field is required"],
    "assignedTo": ["Invalid user ID"]
  }
}
```
**Side Effects**:
- Creates activity log entry "TaskAdded"
- Sets `createdBy` to current authenticated user
- `createdAt` set to current timestamp

---

### 6. Update Task
**Endpoint**: `PUT /task/{id}`
**Authentication**: Required
**Path Parameters**:
- `id` (int): Task ID
**Authorization**: 
- Admin: Can update any task
- User: Can only update tasks they created
**Request Body**:
```json
{
  "title": "Fix Login Bug - Updated",
  "description": "Updated description",
  "status": "InProgress",
  "priority": "Medium",
  "dueDate": "2024-05-25T23:59:00",
  "assignedTo": 8,
  "categoryId": 2
}
```
**Response** (200 OK):
```json
{
  "message": "Task updated successfully"
}
```
**Error Response** (403 Forbidden):
```json
{
  "error": "You don't have permission to update this task"
}
```
**Notes**:
- Only admin can change `assignedTo`
- Other users can update `status`, `priority`, `description`, etc.
- Changes validate task exists and user has permission

---

### 7. Delete Task
**Endpoint**: `DELETE /task/{id}`
**Authentication**: Required
**Path Parameters**:
- `id` (int): Task ID
**Authorization**: 
- Admin: Can delete any task
- User: Can only delete tasks they created
**Response** (200 OK):
```json
{
  "message": "Task deleted successfully"
}
```
**Error Response** (403 Forbidden):
```json
{
  "error": "You don't have permission to delete this task"
}
```
**Side Effects**:
- All associated activity logs have `taskId` set to null (orphaned logs retained)
- Task permanently removed from database
- Activity log entry NOT created for deletion (by design)

---

### 8. Complete Task (Request Review)
**Endpoint**: `POST /task/complete/{id}`
**Authentication**: Required (User)
**Path Parameters**:
- `id` (int): Task ID
**Authorization**: Task must be assigned to authenticated user
**Request Body**: Empty (or `{}`)
**Response** (200 OK):
```json
{
  "message": "Task completion request submitted successfully"
}
```
**Error Response** (404 Not Found):
```json
{
  "error": "Task not assigned to you or doesn't exist"
}
```
**Side Effects**:
- Sends notification to task creator (admin)
- Creates activity log entry "TaskReviewRequested" with icon 🔔
- Does NOT change task status (only admin can do that)

---

### 9. Get Task Statistics
**Endpoint**: `GET /task/stats`
**Authentication**: Required
**Response** (200 OK):
```json
{
  "pending": 5,
  "inProgress": 3,
  "completed": 12
}
```
**Description**:
- **Admin**: Returns statistics for all tasks
- **User**: Returns statistics for only their assigned tasks


## User Endpoints

### 10. Get All Users
**Endpoint**: `GET /user`
**Authentication**: Required (Admin only)
**Authorization**: `[Authorize(Roles = "Admin")]`
**Response** (200 OK):
```json
[
  {
    "id": 1,
    "name": "Admin User",
    "email": "admin@example.com",
    "role": {
      "id": 1,
      "name": "Admin"
    },
    "createdAt": "2024-01-01T00:00:00"
  },
  {
    "id": 2,
    "name": "John Doe",
    "email": "john@example.com",
    "role": {
      "id": 2,
      "name": "User"
    },
    "createdAt": "2024-05-20T10:30:00"
  }
]
```
**Description**: Returns all system users with their roles.

---

### 11. Get Current User Profile
**Endpoint**: `GET /user/profile`
**Authentication**: Required
**Response** (200 OK):
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": {
    "id": 2,
    "name": "User"
  },
  "createdAt": "2024-05-20T10:30:00"
}
```
**Description**: Returns authenticated user's profile information.

---

### 12. Update Current User Profile
**Endpoint**: `PUT /user/profile`
**Authentication**: Required
**Request Body**:
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "NewSecurePassword123!"
}
```
**Response** (200 OK):
```json
{
  "message": "Profile updated successfully"
}
```
**Error Response** (400 Bad Request):
```json
{
  "error": "Email already in use"
}
```
**Side Effects**:
- Updates user name, email, and/or password (all optional)
- Password hashed with BCrypt before storage
- Creates activity log entry for profile update

---

### 13. Create User (Admin)
**Endpoint**: `POST /user`
**Authentication**: Required (Admin only)
**Authorization**: `[Authorize(Roles = "Admin")]`
**Request Body**:
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "InitialPassword123!",
  "roleId": 2
}
```
**Response** (201 Created):
```json
{
  "id": 3,
  "name": "Jane Smith",
  "email": "jane@example.com",
  "role": {
    "id": 2,
    "name": "User"
  },
  "createdAt": "2024-05-21T10:30:00"
}
```
**Description**: Admin endpoint to create new user with specified role.

---

### 14. Update User (Admin)
**Endpoint**: `PUT /user/{id}`
**Authentication**: Required (Admin only)
**Authorization**: `[Authorize(Roles = "Admin")]`
**Path Parameters**:
- `id` (int): User ID to update
**Request Body**:
```json
{
  "name": "Jane Smith Updated",
  "email": "jane.updated@example.com",
  "roleId": 1
}
```
**Response** (200 OK):
```json
{
  "message": "User updated successfully"
}
```
**Description**: Admin can change user name, email, and role.

---

### 15. Delete User (Admin)
**Endpoint**: `DELETE /user/{id}`
**Authentication**: Required (Admin only)
**Authorization**: `[Authorize(Roles = "Admin")]`
**Path Parameters**:
- `id` (int): User ID to delete
**Response** (200 OK):
```json
{
  "message": "User deleted successfully"
}
```
**Error Response** (404 Not Found):
```json
{
  "error": "User not found"
}
```
**Side Effects**:
- User removed from system
- Associated activity logs have `userId` set to null
- Tasks created by user are orphaned (createdBy no longer valid)

---

## Category Endpoints

### 16. Get All Categories
**Endpoint**: `GET /category`
**Authentication**: Required
**Response** (200 OK):
```json
[
  {
    "id": 1,
    "name": "Work"
  },
  {
    "id": 2,
    "name": "Personal"
  },
  {
    "id": 3,
    "name": "Study"
  }
]
```
**Description**: Returns all task categories.

---

## Role Endpoints

### 17. Get All Roles
**Endpoint**: `GET /role`
**Authentication**: Required
**Response** (200 OK):
```json
[
  {
    "id": 1,
    "name": "Admin"
  },
  {
    "id": 2,
    "name": "User"
  }
]
```
**Description**: Returns all available system roles.


## Activity Log Endpoints

### 18. Get All Activity Logs
**Endpoint**: `GET /activity`
**Authentication**: Required (Admin only)
**Authorization**: `[Authorize(Roles = "Admin")]`
**Query Parameters**:
- `pageNumber` (optional, int): Page number (default: 1)
- `pageSize` (optional, int): Items per page (default: 50)

**Response** (200 OK):
```json
[
  {
    "id": 1,
    "activityType": "TaskAdded",
    "message": "New task added: Fix Login Bug",
    "timestamp": "2024-05-20T10:30:00",
    "icon": "📝",
    "userId": 6,
    "taskId": 1
  },
  {
    "id": 2,
    "activityType": "TaskReviewRequested",
    "message": "John Doe requested admin review for task \"Fix Login Bug\"",
    "timestamp": "2024-05-20T14:30:00",
    "icon": "🔔",
    "userId": 7,
    "taskId": 1
  },
  {
    "id": 3,
    "activityType": "UserRegistered",
    "message": "New user registered: jane@example.com",
    "timestamp": "2024-05-21T09:00:00",
    "icon": "👤",
    "userId": 8,
    "taskId": null
  }
]
```
**Description**: Admin-only endpoint to view comprehensive system activity logs.

---

### 19. Get Activity Logs for Specific Task
**Endpoint**: `GET /activity/task/{taskId}`
**Authentication**: Required
**Path Parameters**:
- `taskId` (int): Task ID to get logs for
**Response** (200 OK):
```json
[
  {
    "id": 1,
    "activityType": "TaskAdded",
    "message": "New task added: Fix Login Bug",
    "timestamp": "2024-05-20T10:30:00",
    "icon": "📝",
    "userId": 6,
    "taskId": 1
  },
  {
    "id": 2,
    "activityType": "TaskReviewRequested",
    "message": "John Doe requested admin review for task \"Fix Login Bug\"",
    "timestamp": "2024-05-20T14:30:00",
    "icon": "🔔",
    "userId": 7,
    "taskId": 1
  }
]
```
**Description**: Gets all activity logs related to a specific task.


## Common Error Responses

### 1. 401 Unauthorized
```json
{
  "error": "Invalid token or token expired",
  "code": "INVALID_TOKEN"
}
```
### 2. 403 Forbidden
```json
{
  "error": "You don't have permission to perform this action",
  "code": "INSUFFICIENT_PERMISSIONS"
}
```
### 3. 422 Unprocessable Entity (Validation Error)
```json
{
  "errors": {
    "fieldName": ["Error message"],
    "email": ["Email is required", "Email format is invalid"]
  }
}
```
### 4. 500 Internal Server Error
```json
{
  "error": "An unexpected error occurred",
  "requestId": "0HM5KFQN7K8GO:00000001",
  "timestamp": "2024-05-20T10:30:00"
}
```


## Rate Limiting & Throttling

Currently, no rate limiting is implemented. For production:
- Implement API key/JWT expiration
- Add throttling per user/IP
- Set appropriate timeout limits


## CORS Configuration

Frontend running on `http://localhost:5173` has full access to API. For production:
- Restrict to specific frontend domain
- Remove `AllowAnyOrigin()`
- Specify exact allowed methods and headers


## Pagination

Endpoints returning large datasets (Activity Logs, Users, Tasks) support pagination:
- `pageNumber`: 1-based page index
- `pageSize`: Items per page (default 50, max 100)

Example: `GET /activity?pageNumber=2&pageSize=25`


## Sorting & Filtering

- Task list can be filtered by status, priority, category, assignee
- Activity logs can be filtered by date range and activity type
- User list can be filtered by role

(Note: Frontend may need to implement sorting/filtering logic via multiple requests)


## Swagger Documentation

Full interactive API documentation available at:
```
https://localhost:7XXX/swagger
```

Try out endpoints directly from Swagger UI with JWT token management.
