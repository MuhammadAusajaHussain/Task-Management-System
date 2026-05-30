# Task Management System - Frontend Architecture & Implementation

## Frontend Overview

The frontend is a modern **React 19 Single Page Application (SPA)** built with **Vite** as the build tool and bundler. It provides a responsive, user-friendly interface for the Task Management System with role-based UI components and real-time state management.

### Technology Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| Framework | React | 19.2.5 | UI library with latest hooks |
| Build Tool | Vite | 8.0.10 | Fast development server & production build |
| Styling | Tailwind CSS | 4.2.4 | Utility-first CSS framework |
| Routing | React Router | 7.15.0 | Client-side routing & navigation |
| HTTP Client | Axios | 1.16.0 | API communication |
| Notifications | React Hot Toast | 2.6.0 | Toast notifications |
| Token Handling | jwt-decode | 4.0.0 | JWT token parsing |
| Fonts | Google Fonts | - | Inter, Outfit typefaces |


## Project Structure

```
taskmanagement-frontend/
│
├── src/
│   ├── pages/                          # Page-level components (route pages)
│   │   ├── auth/
│   │   │   ├── Login.jsx               # User login page
│   │   │   └── Register.jsx            # User registration page
│   │   │
│   │   ├── dashboard/
│   │   │   └── Dashboard.jsx           # Main dashboard with statistics
│   │   │
│   │   ├── tasks/
│   │   │   ├── Tasks.jsx               # Task list with filters
│   │   │   ├── CreateTask.jsx          # Create new task form
│   │   │   └── EditTask.jsx            # Edit existing task form
│   │   │
│   │   ├── users/                      # Admin only
│   │   │   ├── Users.jsx               # User management list
│   │   │   ├── CreateUser.jsx          # Create user form
│   │   │   └── EditUser.jsx            # Edit user form
│   │   │
│   │   └── profile/
│   │       └── Profile.jsx             # User profile management
│   │
│   ├── components/                     # Reusable UI components
│   │   └── layout/
│   │       ├── Navbar.jsx              # Top navigation bar
│   │       ├── Sidebar.jsx             # Left sidebar navigation
│   │       └── DashboardLayout.jsx     # Layout wrapper for authenticated pages
│   │
│   ├── context/                        # React Context for state management
│   │   └── AuthContext.jsx             # Global authentication context
│   │
│   ├── routes/                         # Route protection wrappers
│   │   ├── ProtectedRoute.jsx          # Wrapper for authenticated routes
│   │   └── AdminRoute.jsx              # Wrapper for admin-only routes
│   │
│   ├── api/                            # Axios API service modules
│   │   ├── axios.js                    # Axios instance with interceptors
│   │   ├── authApi.js                  # Auth endpoint wrapper
│   │   ├── taskApi.js                  # Task endpoint wrapper
│   │   ├── userApi.js                  # User endpoint wrapper
│   │   ├── activityApi.js              # Activity log endpoint wrapper
│   │   ├── categoryApi.js              # Category endpoint wrapper
│   │   └── roleApi.js                  # Role endpoint wrapper
│   │
│   ├── utils/                          # Helper functions
│   │   ├── auth.js                     # JWT parsing, token validation
│   │   └── [other helpers]
│   │
│   ├── assets/                         # Static assets
│   │   └── [images, icons]
│   │
│   ├── App.jsx                         # Main app component with routing
│   ├── main.jsx                        # React entry point
│   └── index.css                       # Global styles + Tailwind
│
├── package.json                        # Dependencies & scripts
├── package-lock.json                   # Locked dependency versions
├── vite.config.js                      # Vite configuration
├── index.html                          # HTML template
├── eslint.config.js                    # ESLint configuration
└── .gitignore                          # Git ignore patterns
```


## Component Architecture

### Pages

#### Authentication Pages

**Login.jsx**
- **Purpose**: User login interface
- **Features**:
  - Email and password input fields
  - Form validation
  - Login error handling
  - Link to registration page
  - Redirects to dashboard on success
- **State**: Local form state
- **API Call**: POST /auth/login
- **Navigation**: Uses useNavigate hook

**Register.jsx**
- **Purpose**: User registration interface
- **Features**:
  - Name, email, password input fields
  - Password confirmation
  - Email validation
  - Registration success notification
  - Link to login page
- **State**: Local form state
- **API Call**: POST /auth/register
- **Navigation**: Redirects to login on success

#### Dashboard Page

**Dashboard.jsx**
- **Purpose**: Main dashboard with task statistics
- **Features**:
  - Task count cards (Pending, InProgress, Completed)
  - Role-based statistics:
    - Admin: System-wide statistics
    - User: Personal task statistics
  - Recent activity feed (from ActivityLogs)
  - Quick action buttons
- **State**: 
  - Task statistics (fetched)
  - Activity logs (fetched)
- **API Calls**: 
  - GET /task/stats
  - GET /activity (admin only)
- **Components Used**: DashboardLayout, Navbar, Sidebar

#### Task Management Pages

**Tasks.jsx**
- **Purpose**: View and manage tasks
- **Features**:
  - Task list display with:
    - Title, description, status, priority
    - Due date indicator
    - Assigned user/creator
    - Category label
  - Filters:
    - By status (Pending, InProgress, Completed)
    - By priority (Low, Medium, High)
    - By category
  - Action buttons:
    - Edit task (if creator)
    - Mark complete (if assigned)
    - Delete task (if creator or admin)
  - Create new task button
  - Search/sort functionality
- **State**: Task list, filters applied
- **API Calls**: GET /task, DELETE /task/{id}, POST /task/complete/{id}
- **Navigation**: Link to CreateTask and EditTask pages

**CreateTask.jsx**
- **Purpose**: Form for creating new task (admin only)
- **Features**:
  - Title, description input
  - Status, priority selection
  - Due date picker
  - Category selection
  - User assignment (dropdown)
  - Submit & cancel buttons
  - Form validation
  - Error/success notifications
- **State**: Form data, submission state
- **API Call**: POST /task
- **Navigation**: Redirects to Tasks page on success

**EditTask.jsx**
- **Purpose**: Form for editing existing task
- **Features**:
  - Pre-filled form with current task data
  - Same fields as CreateTask
  - Submit & cancel buttons
  - Form validation
  - Error/success notifications
  - Restricted editing (permissions checked)
- **State**: Form data, task ID, submission state
- **API Calls**: GET /task/{id}, PUT /task/{id}
- **Navigation**: Redirects to Tasks page on success
- **Route Parameter**: Task ID from URL

#### User Management Pages (Admin Only)

**Users.jsx**
- **Purpose**: View and manage system users
- **Features**:
  - User list with columns:
    - Name, email, role
    - Account creation date
  - Action buttons:
    - Edit user (admin only)
    - Delete user (admin only)
  - Create new user button
  - Search by name/email
- **Authorization**: Wrapped in AdminRoute
- **State**: User list, search query
- **API Calls**: GET /user, DELETE /user/{id}

**CreateUser.jsx**
- **Purpose**: Form for creating new user (admin only)
- **Features**:
  - Name, email, password input
  - Role selection dropdown
  - Password strength indicator
  - Submit & cancel buttons
  - Form validation
- **Authorization**: Wrapped in AdminRoute
- **State**: Form data, submission state
- **API Call**: POST /user
- **Navigation**: Redirects to Users page on success

**EditUser.jsx**
- **Purpose**: Form for editing user (admin only)
- **Features**:
  - Pre-filled form with user data
  - Editable fields: Name, email, role
  - Optional password change
  - Submit & cancel buttons
  - Form validation
- **Authorization**: Wrapped in AdminRoute
- **State**: Form data, user ID, submission state
- **API Calls**: GET /user/{id}, PUT /user/{id}
- **Navigation**: Redirects to Users page on success
- **Route Parameter**: User ID from URL

#### Profile Page

**Profile.jsx**
- **Purpose**: User profile management
- **Features**:
  - View profile information:
    - Name, email, role, account creation date
  - Edit profile:
    - Change name
    - Change email
    - Change password
  - Submit & cancel buttons
  - Form validation
  - Success/error notifications
- **State**: Profile data, edit mode, submission state
- **API Calls**: GET /user/profile, PUT /user/profile
- **Authorization**: Protected route (all authenticated users)

---

### Layout Components

**DashboardLayout.jsx**
- **Purpose**: Wrapper layout for authenticated pages
- **Features**:
  - Navbar at top
  - Sidebar on left
  - Main content area
  - Footer (optional)
- **Props**: children (page content)
- **Usage**: Wraps all authenticated pages

**Navbar.jsx**
- **Purpose**: Top navigation bar
- **Features**:
  - Logo/app title
  - Search bar (optional)
  - User menu:
    - Profile link
    - Logout button
  - Responsive hamburger menu (mobile)
- **State**: Menu open/close state
- **Context**: useAuth (current user info)

**Sidebar.jsx**
- **Purpose**: Left navigation sidebar
- **Features**:
  - Navigation links:
    - Dashboard
    - Tasks
    - Profile
    - Users (admin only)
    - Activity Logs (admin only)
  - User role display
  - Collapsible on mobile
  - Active link highlighting
- **State**: Sidebar expanded/collapsed
- **Context**: useAuth (determine visible links by role)
- **Navigation**: Uses react-router Link


## State Management

### Authentication Context

**AuthContext.jsx**
```jsx
// Provides global authentication state
const AuthContext = createContext();

// Provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // Methods
  const login = (token) => {
    localStorage.setItem("token", token);
    const loggedInUser = getUser();
    if (loggedInUser) {
      setUser({ ...loggedInUser, token });
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook for consuming context
export const useAuth = () => useContext(AuthContext);
```

**Features**:
- Global user state (id, name, email, role, token)
- Token storage in localStorage
- Login/logout methods
- Automatic user restoration on page load

**Usage**:
```jsx
// In any component
const { user, login, logout } = useAuth();
```


## API Integration

### Axios Configuration

**api/axios.js**
```javascript
// Base axios instance with JWT interceptor
import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:7xxx/api',
  timeout: 10000,
});

// Add JWT token to all requests
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle token expiration
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
```

### API Service Modules

**api/authApi.js**
```javascript
export const authService = {
  register: (name, email, password) =>
    axiosInstance.post('/auth/register', { name, email, password }),
  login: (email, password) =>
    axiosInstance.post('/auth/login', { email, password }),
};
```

**api/taskApi.js**
```javascript
export const taskService = {
  getAll: () => axiosInstance.get('/task'),
  getById: (id) => axiosInstance.get(`/task/${id}`),
  create: (taskData) => axiosInstance.post('/task', taskData),
  update: (id, taskData) => axiosInstance.put(`/task/${id}`, taskData),
  delete: (id) => axiosInstance.delete(`/task/${id}`),
  complete: (id) => axiosInstance.post(`/task/complete/${id}`),
  getStats: () => axiosInstance.get('/task/stats'),
};
```

**api/userApi.js**
```javascript
export const userService = {
  getAll: () => axiosInstance.get('/user'),
  getProfile: () => axiosInstance.get('/user/profile'),
  updateProfile: (userData) => axiosInstance.put('/user/profile', userData),
  create: (userData) => axiosInstance.post('/user', userData),
  update: (id, userData) => axiosInstance.put(`/user/${id}`, userData),
  delete: (id) => axiosInstance.delete(`/user/${id}`),
};
```

Similar patterns for `activityApi.js`, `categoryApi.js`, `roleApi.js`.


## Routing

### App.jsx (Route Definitions)

```jsx
import { Routes, Route, Navigate } from 'react-router-dom';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Protected pages
import Dashboard from './pages/dashboard/Dashboard';
import Tasks from './pages/tasks/Tasks';
import CreateTask from './pages/tasks/CreateTask';
import EditTask from './pages/tasks/EditTask';

// Admin pages
import Users from './pages/users/Users';
import CreateUser from './pages/users/CreateUser';
import EditUser from './pages/users/EditUser';

// Profile
import Profile from './pages/profile/Profile';

// Route protection
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes (authenticated users) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tasks"
        element={
          <ProtectedRoute>
            <Tasks />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tasks/create"
        element={
          <ProtectedRoute>
            <CreateTask />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tasks/:id/edit"
        element={
          <ProtectedRoute>
            <EditTask />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Admin routes */}
      <Route
        path="/users"
        element={
          <AdminRoute>
            <Users />
          </AdminRoute>
        }
      />
      <Route
        path="/users/create"
        element={
          <AdminRoute>
            <CreateUser />
          </AdminRoute>
        }
      />
      <Route
        path="/users/:id/edit"
        element={
          <AdminRoute>
            <EditUser />
          </AdminRoute>
        }
      />
    </Routes>
  );
}
```

### Route Protection

**routes/ProtectedRoute.jsx**
```jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
```

**routes/AdminRoute.jsx**
```jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'Admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
```


## Styling Strategy

### Tailwind CSS Configuration

- **Utility-first approach**: Uses Tailwind classes for all styling
- **Responsive design**: Mobile-first with breakpoints (sm, md, lg, xl)
- **Custom fonts**: Inter (body), Outfit (headings) from Google Fonts
- **Color scheme**: Customizable through tailwind.config.js

### Common Styling Patterns

**Buttons**:
```jsx
<button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
  Click me
</button>
```

**Cards**:
```jsx
<div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
  Content
</div>
```

**Forms**:
```jsx
<input
  type="text"
  className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
  placeholder="Enter text"
/>
```

**Responsive Layout**:
```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Cards */}
</div>
```


## Error Handling

### Error Boundary (if implemented)

```jsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <div>Something went wrong!</div>;
    }
    return this.props.children;
  }
}
```

### API Error Handling

```jsx
try {
  const response = await taskService.create(taskData);
  toast.success('Task created successfully');
} catch (error) {
  if (error.response?.status === 400) {
    toast.error(error.response.data.message || 'Invalid input');
  } else {
    toast.error('Failed to create task');
  }
}
```

### Toast Notifications

```jsx
import toast from 'react-hot-toast';

// Success
toast.success('Operation completed');

// Error
toast.error('Something went wrong');

// Loading
const id = toast.loading('Processing...');
// Later: toast.success('Done', { id });
```


## Performance Optimizations

### Code Splitting
- Routes split using React lazy (optional for future optimization)
- Each page component lazy-loaded

### Memoization
- Use React.memo for components that don't need re-renders
- useCallback for event handlers

### Async Loading
- List pagination to reduce initial load
- Lazy load activity logs


## Build & Deployment

### Development
```bash
npm install
npm run dev
```
Starts Vite dev server at http://localhost:5173

### Production Build
```bash
npm run build
```
Creates optimized build in `dist/` folder

### Preview Built App
```bash
npm run preview
```

### Linting
```bash
npm run lint
```
Runs ESLint to check code quality


## Environment Variables

**Environment file**: `.env` or `.env.local`

```env
VITE_API_URL=http://localhost:7xxx/api
VITE_APP_NAME=Task Management System
```


## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)


## Accessibility Considerations

1. **Semantic HTML**: Use proper HTML elements
2. **ARIA Labels**: Add aria-label to icon buttons
3. **Keyboard Navigation**: All interactive elements keyboard accessible
4. **Color Contrast**: Tailwind ensures adequate contrast ratios
5. **Form Labels**: All inputs have associated labels


## Future Enhancement Opportunities

1. **Dark Mode**: Add theme switcher
2. **Internationalization (i18n)**: Multi-language support
3. **Real-time Updates**: WebSocket integration for live task updates
4. **File Upload**: Drag-and-drop file attachments
5. **Advanced Filtering**: More granular search and filter options
6. **Export to PDF**: Generate task reports
7. **Mobile App**: React Native version
8. **Progressive Web App**: Offline support
