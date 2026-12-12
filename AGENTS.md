# Repository Guidelines

PaceToMph is an Expo React Native utility for pace ↔ speed conversions. Expo Router powers navigation, TypeScript runs in strict mode, and the project targets iOS, Android, and web from a single codebase.

## Project Structure & Module Organization

- `app/`: screen files that map directly to routes; `_layout.tsx` defines shared layout concerns.
- `components/`: modular UI building blocks; favor small functional components composed via hooks.
- `assets/`: icons, splash, and other static resources referenced by Expo configuration.
- Supporting configs (e.g., `app.json`, `tsconfig.json`, `eslint.config.js`) sit at the repo root; respect the existing Expo new architecture setup.

## Build, Test, and Development Commands

- `npm start` / `npx expo start`: boot the Metro dev server with typed routes enabled.
- `npm run android|ios|web`: launch platform-specific bundlers or simulators.
- `npm run lint`: run ESLint with Expo presets and Prettier integration; use before opening a PR.
- When debugging native builds, prefer development builds configured through `eas.json`.

## Coding Style & Naming Conventions

- TypeScript, strict mode, and the `@/*` alias are mandatory; keep imports absolute via the alias.
- Use 2-space indentation, functional React components, and hooks-driven state.
- Keep conversion logic centralized; reusable utilities belong in shared modules under `components/` or a future `lib/`.
- Inline StyleSheet objects are acceptable; group related styles and avoid magic numbers by reusing constants.

## Commit & Pull Request Guidelines

- Follow the existing conventional commit pattern (`feat:`, `fix:`, `ui:`, etc.); keep subject lines under ~60 characters.
- Each PR should describe intent, list user-facing changes, and mention impacted screens; attach screenshots or videos for UI updates.
- Link GitHub issues or Expo discussions when relevant, and confirm `npm run lint` passes before requesting review.

## Configuration & Environment Notes

- `app.json` enforces portrait orientation, custom URL scheme `pacetomph://`, and dual-theme splash assets; modify with care and update platform assets together.
- Expo's new architecture and React Compiler are enabled—avoid dependencies that conflict with them, and test on all platforms after upgrades.

## Check the result

Check both conversion directions after changing the calculation or input controls. A pace of 10 minutes per mile should yield 6 mph and convert back to the original pace. Report the platforms you exercised.
