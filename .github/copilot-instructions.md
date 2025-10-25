# AI Coding Assistant Instructions

Be concise in summaries and explanations, sacrifice grammar for consiseness whenever possible.

## Project Overview

This is an Expo React Native app called "PaceToMph" - a pace and speed conversion utility that allows users to convert between:

- Pace to MPH (minutes per mile to miles per hour)
- MPH to Pace (miles per hour to minutes per mile)
- Pace to KM/H (minutes per mile to kilometers per hour)
- KM/H to Pace (kilometers per hour to minutes per mile)

The project uses:

- **Framework**: Expo SDK 54 with Expo Router for file-based routing
- **React Native**: v0.81.5 with React 19.1.0
- **TypeScript**: Strict mode enabled with path aliases (`@/*`)
- **New Architecture**: Expo's new architecture is enabled (`newArchEnabled: true`)
- **Experiments**: Typed routes and React Compiler are enabled

## Project Structure

```
app/           # Main application code (file-based routing)
  _layout.tsx  # Root layout component
  index.tsx    # Home screen
components/    # Reusable UI components (keep modular)
assets/        # Static assets (icons, images)
```

## Key Development Patterns

### Expo Router File-Based Routing

- Use `app/` directory for all screens and layouts
- File names become routes automatically (e.g., `app/about.tsx` → `/about`)
- `_layout.tsx` files define layout hierarchies
- Use typed routes (enabled in experiments) for type-safe navigation

### Component Architecture

- Use `components/` directory for all reusable UI components
- Keep components small and modular - break down complex components into smaller pieces
- Components use functional components with hooks
- Prefer React Context for state management over prop drilling
- Style objects are typically defined inline or using StyleSheet
- Follow React Native's View/Text component hierarchy

### State Management

- Use React Context API for sharing state across components
- Avoid prop drilling by lifting state to appropriate context providers
- Keep conversion logic and state centralized for pace/speed calculations

### Asset Management

- Icons and images live in `assets/images/`
- Adaptive icons are configured for Android with background/foreground/monochrome variants
- Splash screen is configured via plugin with light/dark theme support

## Development Workflow

### Essential Commands

```bash
# Start development server
npx expo start

# Platform-specific development
npm run android    # Android emulator
npm run ios        # iOS simulator
npm run web        # Web development

# Code quality
npm run lint       # ESLint with Expo config
```

### Development Environment

- Uses Expo CLI for development server
- Supports development builds, simulators, and Expo Go
- Web output configured as static build

## Configuration Files

### TypeScript Setup

- Extends `expo/tsconfig.base`
- Strict mode enabled
- Path alias `@/*` maps to project root
- Includes `.expo/types/` for Expo-generated types

### App Configuration (`app.json`)

- Portrait orientation only
- Automatic UI style (light/dark)
- Edge-to-edge enabled on Android
- Custom URL scheme: `pacetomph://`

## Code Style & Conventions

- Use TypeScript with strict typing
- Follow Expo/React Native component patterns
- Leverage Expo's built-in components and APIs over third-party alternatives when possible
- Use the configured path aliases for imports

## When Adding Features

- New screens go in `app/` directory following file-based routing
- New components go in `components/` directory - keep them modular and reusable
- Use React Context for state management instead of prop drilling
- Break down complex components into smaller, focused components
- Use Expo's built-in APIs (haptics, constants, etc.) before external libraries
- Configure icons and splash screens through `app.json` plugins
- Test on multiple platforms (iOS, Android, Web) as this is a universal app

## Core App Functionality

This is a simple conversion utility focused on pace and speed calculations:

- **Primary conversions**: Pace ↔ MPH, Pace ↔ KM/H
- **Input validation**: Handle pace formats (MM:SS) and speed formats (decimal)
- **Real-time conversion**: Update results as user types
- **Simple UI**: Clean, focused interface for conversion tasks
