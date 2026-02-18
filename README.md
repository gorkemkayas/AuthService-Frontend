# AuthService Admin Panel

React + TypeScript admin panel for managing tenants and users.

## Tech Stack
- React 18 + TypeScript + Vite
- TailwindCSS
- Zustand (auth state)
- React Query (server state)
- Axios (token + refresh interceptor)

## Requirements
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
