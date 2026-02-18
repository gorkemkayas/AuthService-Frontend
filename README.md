# Multi-Tenant Admin Management System - Frontend

A modern React-based administration panel for managing multi-tenant systems with admin authentication, tenant management, and user role administration.

## 🚀 Features

- **Admin Authentication** - Separate admin login with system-level security (`/System/login` endpoint)
- **Multi-Tenant Support** - Manage multiple tenants and their respective users
- **Role-Based Access Control** - Admin and role-based permission system
- **User Management** - Create, edit, and manage users per tenant
- **Tenant Management** - Create and manage tenants
- **Automatic Token Refresh** - Built-in JWT token refresh mechanism
- **Error Handling** - Comprehensive error handling with user-friendly messages
- **Dark Mode Support** - Full dark mode support with TailwindCSS
- **Protected Routes** - Route protection based on authentication status

## 🛠️ Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **TailwindCSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Zustand** - Lightweight state management (auth store)
- **React Query** - Server state management
- **Axios** - HTTP client with interceptors
- **React Hook Form** - Form state management
- **Zod** - Schema validation
- **React Hot Toast** - Toast notifications
- **Date-fns** - Date utilities

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running (see Environment Variables)

## ⚙️ Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment files (if not exists):
```bash
cp .env.development .env.local
cp .env.production .env.production.local
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🔐 Environment Variables

Create `.env.development` and `.env.production` files:

```env
VITE_API_BASE_URL=https://localhost:7192/api/v1
```

## 📁 Project Structure

```
src/
├── api/                    # HTTP client configuration
│   └── axios.ts           # Axios instance with interceptors
├── components/
│   ├── common/            # Reusable UI components
│   ├── layout/            # Layout components
│   └── modals/            # Feature-specific modals
├── pages/                 # Page components
├── services/              # API service functions
│   ├── authService.ts     # Authentication API calls
│   ├── tenantsService.ts  # Tenant management
│   ├── usersService.ts    # User management
│   └── rolesService.ts    # Role management
├── stores/                # Zustand state management
├── types/                 # TypeScript type definitions
└── utils/                 # Utility functions
```

## 🔄 API Endpoints

### Authentication
- `POST /System/login` - Admin login (validates admin user)
- `POST /Auth/logout` - User logout
- `POST /Auth/logout/all` - Logout from all devices

### Tenants
- `GET /Tenants` - Get all tenants
- `POST /Tenants` - Create new tenant
- `PUT /Tenants/{id}` - Update tenant
- `DELETE /Tenants/{id}` - Delete tenant

### Users
- `GET /Tenants/{tenantId}/users` - Get users for a tenant
- `POST /Tenants/{tenantId}/users` - Create user in tenant
- `DELETE /Tenants/{tenantId}/users/{id}` - Delete user

### Roles
- `GET /Users/{userId}/roles` - Get user's roles
- `POST /Users/{userId}/roles` - Assign roles to user

## 🚀 Available Scripts

```bash
npm run dev       # Development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Lint code
```

## 🔐 Authentication Flow

1. User enters credentials on login page
2. Request sent to `/System/login` endpoint
3. Backend validates user is admin
4. Access and refresh tokens returned
5. Tokens stored in localStorage
6. User redirected to dashboard
7. Axios interceptor adds Bearer token to all requests
8. On 401 response, refresh token automatically fetches new access token
9. Queued requests resume after token refresh

## 🛡️ Security Features

- **JWT Token Management** - Access & refresh token mechanism
- **Automatic Token Refresh** - Seamless token refresh on expiry
- **Role-Based Access Control** - Protected routes based on user roles
- **Protected Routes** - Auth verification before accessing pages
- **CORS Configuration** - Proper cross-origin request handling
- **Token Interceptor** - Automatic Bearer token injection

## 📝 License

[Add your license here]

## 👥 Contributing

[Add contribution guidelines here]
