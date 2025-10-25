# PaceToMph

PaceToMph is a minimal pace and speed conversion utility built with Expo Router. It helps runners jump between minutes-per-mile pace, miles per hour, and kilometers per hour without extra clutter.

## What it does

- Convert pace ↔︎ MPH and pace ↔︎ KM/H in real time while you type
- Remembers the last conversion mode so you return exactly where you left off
- Respects system light/dark mode and iOS Dynamic Type settings for accessible typography

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the development server

   ```bash
   npm start
   ```

3. Press the on-screen key to open the app in Expo Go, an iOS simulator, or an Android emulator.

## Useful commands

```bash
npm start         # Launch Expo dev server
npm run android   # Open Android emulator/dev build
npm run ios       # Open iOS simulator/dev build
npm run web       # Run the web build
npm run lint      # Lint the project
```

The main screen lives in `app/index.tsx`, and layout config sits in `app/_layout.tsx` using Expo Router's file-based navigation.
