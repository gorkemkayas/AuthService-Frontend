<img width="1865" height="993" alt="image" src="https://github.com/user-attachments/assets/2cea33b0-cdf5-4d05-94e1-82fc60190cb7" />
<img width="1873" height="986" alt="image" src="https://github.com/user-attachments/assets/b8634bb6-5708-49e3-a0ec-d6830533f359" />
<img width="1871" height="989" alt="image" src="https://github.com/user-attachments/assets/16fc3b6a-46e8-4093-a1e2-2e83305b590e" />
<img width="1876" height="983" alt="image" src="https://github.com/user-attachments/assets/04f6840a-fb1d-420f-8bd9-80664c9102b7" />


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
