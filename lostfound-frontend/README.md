# Lost & Found Frontend

Frontend for a Lost & Found workflow built with React, Vite, React Router, Tailwind CSS, and Framer Motion.

## Scripts

- `npm run dev` starts the Vite dev server
- `npm run build` creates a production build
- `npm run preview` previews the production build locally
- `npm run lint` runs ESLint

## Current App Structure

```text
src/
  components/    shared UI and route guards
  context/       app-wide auth state
  pages/         route-level screens
  services/      mock auth and item persistence
```

## Current Behavior

- Auth is mock-backed but centralized in `src/services/auth.js`
- Session state is managed through `src/context/AuthContext.jsx`
- The dashboard route is protected with `src/components/ProtectedRoute.jsx`
- Reported items are persisted in `localStorage` through `src/services/items.js`

## Next Backend Integration Step

Replace the mock functions inside `src/services/auth.js` and `src/services/items.js` with real API requests and keep the page components unchanged.
