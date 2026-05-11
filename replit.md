# Abdul Ahad's School App

A colorful, gamified mobile school app for Grade 4 Class 4S with four portals: Student, Teacher, Parent, and Admin.

## Run & Operate

- Expo app runs via the `artifacts/bright-minds: expo` workflow
- Preview in the Replit mobile preview pane, or scan QR code with Expo Go

## Stack

- Expo (React Native) + Expo Router (file-based navigation)
- AsyncStorage for all data persistence (no backend required)
- @expo/vector-icons (Ionicons), expo-haptics, expo-blur
- pnpm workspaces, TypeScript

## Where things live

- `artifacts/bright-minds/data/seedData.ts` — all seed data, types, constants (Admin, RegistrationRequest, AVATAR_OPTIONS, checkAnswer on challenges, all 4S refs, SEED_ADMINS)
- `artifacts/bright-minds/contexts/AuthContext.tsx` — auth state & login logic (supports 4 roles, updateAvatar, updateProfile, checks AsyncStorage for approved users)
- `artifacts/bright-minds/contexts/DataContext.tsx` — app data (quizzes, homework, timetable, students, teachers, registrations CRUD, leaderboard from dynamic students)
- `artifacts/bright-minds/app/login.tsx` — login screen (4-role toggle: Student/Teacher/Parent/Admin + Register link)
- `artifacts/bright-minds/app/register.tsx` — public registration form (creates pending RegistrationRequest)
- `artifacts/bright-minds/app/student/` — all student portal screens
- `artifacts/bright-minds/app/teacher/` — all teacher portal screens (Dashboard, Students, Homework, Quizzes, Timetable)
- `artifacts/bright-minds/app/admin/` — admin portal (Dashboard, Students, Teachers, Registrations)
- `artifacts/bright-minds/app/parent/` — parent portal screens
- `artifacts/bright-minds/constants/colors.ts` — design tokens (light palette)

## Navigation

- `/` → checks auth → redirects to `/login`, `/student`, `/teacher`, `/parent`, or `/admin`
- `/login` → 4-role login screen
- `/register` → public registration form
- `/student` → student tab layout (Home, Quizzes, Homework, Stars, Explore)
- `/student/quiz/[subject]` — live quiz screen with timer
- `/teacher` → teacher tab layout (Dashboard, Students, Homework, Quizzes, Timetable)
- `/admin` → admin tab layout (Dashboard, Students, Teachers, Registrations)

## Demo Credentials

**Students:**
- abdul / password123 (Islamic student, rank 1 — Abdul Ahad)
- sara / password123 (Islamic student, rank 2)
- emily / password123 (non-Islamic, rank 3)
- zaid / password123 (Islamic student, rank 4)
- priya / password123 (non-Islamic, rank 5)

**Teachers:**
- teacher / teacher123
- mr.ahmed / teacher123

**Parent:**
- parent / parent123

**Admin:**
- admin / admin123

## Features

### Student Portal
- Dashboard with avatar picker (tap avatar to change emoji), stats, badges, timetable preview, AI learning card
- Quizzes: 5 subjects, Islamic Studies gated by isIslamic flag
- Homework: submit with optional note, KeyboardAvoidingView fixed, +30 pts on submit
- Daily Challenges: 3 fresh challenges every day auto-rotated from a bank of 35 questions; type answer, "Check Answer", "Show Hint"; +XP on correct; completed ones persist until midnight then reset; "🏆 All done!" banner when all 3 finished
- Leaderboard: ranked list with medals
- Timetable view

### Teacher Portal
- Dashboard: clickable stat cards → navigate to relevant screens; Recent Submissions with Review modal; Top Students with detail modal
- Students tab: search/filter, add/edit/remove students, avatar picker, Islamic toggle
- Homework: date picker (day/month/year +/- buttons + quick shortcuts), subject chips, delete, submissions viewer
- Quizzes: create multi-question quiz with options/correct answer, publish/delete, view all questions
- Timetable: add/edit/delete entries per day

### Admin Portal
- Dashboard: stats grid, pending registration alerts, quick actions, recent registrations list
- Students: full CRUD (add/edit/remove), class/Islamic filter
- Teachers: full CRUD (add/edit/remove), subject assignment
- Registrations: approve (creates account in AsyncStorage) / reject pending requests with filter tabs

### Registration Flow
- Public form at `/register` (accessible from login screen)
- Choose role (Student/Teacher), fill name/username/password
- Student: pick class, Islamic toggle; Teacher: pick subject
- Submits as "pending" RegistrationRequest
- Admin reviews in Registrations tab → Approve → account created in @bm_students/@bm_teachers
- Approved users can then log in

## Architecture decisions

- No backend DB — AsyncStorage only for simplicity and offline use
- Dynamic students/teachers stored in @bm_students / @bm_teachers AsyncStorage keys
- Registrations stored in @bm_registrations; approval flow creates actual user records
- AuthContext checks seed arrays first, then AsyncStorage for dynamic users on login
- DataContext leaderboard computed from dynamic `students` state (sorted by points)
- AVATAR_OPTIONS: 30 emoji options for profile photo customization
- DailyChallenge has `checkAnswer: string` field for text-input validation (case-insensitive includes match)
- checkAnswer validates: student's input trimmed lowercase must include or match the checkAnswer key word
- Route groups: `(tabs)` just redirects to the correct portal based on role
- Teacher tab layout: Dashboard, Students, Homework, Quizzes, Timetable (5 tabs; Planner hidden via href:null)

## User preferences

- App is named "Abdul Ahad's School App"
- Class is 4S (not 4A)
- Colors: primary=#6366F1, green=#22C55E, accent=#F59E0B, purple=#A855F7, sky=#0EA5E9, destructive=#EF4444
- Admin portal accent color: red (#EF4444)

## Gotchas

- `(tabs)` group exists from scaffold — repurposed as a simple redirect wrapper
- Quiz route uses quiz ID (not subject name) as the URL param
- Teacher portal shows all homework/quizzes for class 4S regardless of which teacher created them
- Admin approval writes both to DataContext state AND persists to AsyncStorage; AuthContext reads from AsyncStorage for login
- Student/teacher timetable is view-only for students (push navigation from home screen), editable for teachers
