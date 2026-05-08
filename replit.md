# Bright Minds School App

A colorful, gamified mobile school app for Grade 4 students (Class 4A) with a Student Portal and Teacher Portal.

## Run & Operate

- Expo app runs via the `artifacts/bright-minds: expo` workflow
- Preview in the Replit mobile preview pane, or scan QR code with Expo Go

## Stack

- Expo (React Native) + Expo Router (file-based navigation)
- AsyncStorage for all data persistence (no backend required)
- @expo/vector-icons (Ionicons), expo-haptics, expo-blur
- pnpm workspaces, TypeScript

## Where things live

- `artifacts/bright-minds/data/seedData.ts` — all seed data, types, constants
- `artifacts/bright-minds/contexts/AuthContext.tsx` — auth state & login logic
- `artifacts/bright-minds/contexts/DataContext.tsx` — app data (quizzes, homework, timetable, etc.)
- `artifacts/bright-minds/app/login.tsx` — login screen (student + teacher)
- `artifacts/bright-minds/app/student/` — all student portal screens
- `artifacts/bright-minds/app/teacher/` — all teacher portal screens
- `artifacts/bright-minds/constants/colors.ts` — design tokens (light palette)

## Navigation

- `/` → checks auth → redirects to `/login`, `/student`, or `/teacher`
- `/login` → dual-role login screen
- `/student` → student tab layout (Home, Quizzes, Homework, Stars, Explore)
- `/student/quiz/[subject]` — live quiz screen with timer
- `/teacher` → teacher tab layout (Dashboard, Homework, Quizzes, Planner, Timetable)

## Demo Credentials

**Students:**
- ahmed / password123 (Islamic student, rank 1)
- sara / password123 (Islamic student, rank 2)
- emily / password123 (non-Islamic, rank 3)

**Teacher:**
- teacher / teacher123

## Features

- Student Portal: Dashboard, Quizzes (5 subjects, Islamic Studies gated), Homework submission, Leaderboard, Daily Challenges, AI Learning Cards, Timetable
- Teacher Portal: Dashboard with stats, Create/manage homework, Create/publish quizzes, Weekly planner, Edit timetable
- Points system: +50/correct quiz answer, +30/homework submission, +pts for challenges
- Islamic Studies quizzes only shown to students with isIslamic: true
- All data persisted via AsyncStorage

## Architecture decisions

- No backend DB — AsyncStorage only for simplicity and offline use
- Route groups: `(tabs)` just redirects, actual portals are `student/` and `teacher/` path segments with their own Tab layouts
- Seed data in TypeScript constants (no DB migrations needed)
- AuthContext wraps the entire app in `_layout.tsx`
- Colors accessed via `useColors()` hook, always theme-aware

## User preferences

_Populate as you build._

## Gotchas

- `(tabs)` group exists from scaffold — repurposed as a simple redirect wrapper
- Quiz route uses quiz ID (not subject name) as the URL param: `/student/quiz/[subject]` where `subject` = quiz.id
- Teacher portal shows all homework for class 4A regardless of which teacher created it
