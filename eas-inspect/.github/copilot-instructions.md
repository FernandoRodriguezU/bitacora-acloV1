<!-- Copilot / AI agent guidance for the bitacora-aclo repo -->
# Repository quick-start for AI coding agents

This file contains concise, actionable guidance an AI assistant needs to be immediately productive in this Expo + Firebase project.

- Project type: Expo (React Native) app using the Expo Router file-based routing system. Entry is `app/` and root layout wraps the app with `AuthProvider` (`app/_layout.tsx`).
- Language: TypeScript (strict). See `tsconfig.json` (path alias `@/*` -> `./*`).

Core architecture & important files
- Routing & pages: `app/` uses file-based routes. Notable route groups:
  - `app/(protected)/` – pages intended for authenticated users (e.g. `registro-bitacora.tsx`).
  - `app/(tabs)/` – tabbed navigation.
  - `app/login.tsx`, `app/register.tsx` – auth entry points.
- Auth state: `src/context/AuthContext.tsx`
  - Root provider is mounted in `app/_layout.tsx` as `AuthProvider`.
  - Exports hook `useAuth()` which returns `{ user, loading, login, register, logout }`.
  - The code augments Firebase `User` with an optional `rol` loaded from Firestore (`usuarios` collection).
- Firebase configuration: `src/config/firebase.js`
  - Exports `auth`, `db`, and `storage` instances. Collections used:
    - `usuarios` (per-user metadata including `rol`)
    - `bitacoras` (log entries created by `registro-bitacora.tsx`)

Concrete patterns and examples (copy when needed)
- Login flow: `app/login.tsx` calls `await login(email, password)` and then `router.replace('/historial-bitacora')` on success.
- Register flow: `app/register.tsx` calls `register(email, password)` and then writes a Firestore doc:
  `setDoc(doc(db, 'usuarios', userCred.user.uid), { email, rol })`.
- Role loading: `AuthContext`'s `onAuthStateChanged` listener reads `getDoc(doc(db, 'usuarios', uid))` and attaches `rol` on the user object.
- Upload + create bitácora: `app/(protected)/registro-bitacora.tsx` uploads images to Storage (`bitacoras/${uid}-${Date.now()}.jpg`) and writes a Firestore doc to `bitacoras`. Timestamps use `Timestamp.now()`.

Developer workflows (commands found in `package.json`)
- Install: `npm install`
- Start (Expo): `npm start` (alias for `expo start`) — can run `npm run android`, `npm run ios`, `npm run web` as usual.
- Reset starter: `npm run reset-project` (moves starter app to `app-example` and creates blank `app/`).
- Lint: `npm run lint`.

Project-specific conventions & gotchas
- Authentication state is global via `AuthProvider`; always use `useAuth()` to get the canonical `user` and `loading` booleans.
- User role is stored separately in Firestore (`usuarios`) and attached at sign-in; do not assume `user.role` exists until AuthProvider has finished loading.
- Navigation uses `expo-router` (`Link` and `router`) and file-based paths (e.g. `router.replace('/historial-bitacora')`). Use file paths, not React Navigation route names.
- Code style: simple inline styles are used widely in `app/*.tsx` pages rather than a centralized style file. Keep changes low-risk for UI edits.
- Language: many UI strings are Spanish. Preserve the language unless asked to internationalize.

Security / privacy note for agents
- Firebase config lives in `src/config/firebase.js` and contains production-looking keys. Do not leak or exfiltrate credentials.

When making changes, prefer these low-risk edits first
1. Small bugfixes or typings in `src/context/AuthContext.tsx` (common touchpoint).
2. Fixes to register/login flows that preserve existing redirect logic (`router.replace(...)`).
3. Storage / Firestore field fixes in `app/(protected)/registro-bitacora.tsx`.

If you need more context or to change higher-risk pieces (routing structure, auth flow, or Firebase rules), ask the repo owner before modifying production credentials or global providers.

Questions for the author to clarify (ask the user)
- Are there any custom Firebase rules, emulators, or a reproducible local dev setup we should know about?
- Any preferred branch, commit message style, or PR checklist for functional changes?

End of file — keep this concise and update as conventions evolve.
