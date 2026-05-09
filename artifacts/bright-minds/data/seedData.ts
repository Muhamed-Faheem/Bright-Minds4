export type UserRole = "student" | "teacher" | "parent" | "admin";

export interface Student {
  id: string;
  name: string;
  username: string;
  password: string;
  role: "student";
  grade: string;
  class: string;
  isIslamic: boolean;
  points: number;
  avatar: string;
  badges: string[];
  rank: number;
  approved: boolean;
}

export interface Teacher {
  id: string;
  name: string;
  username: string;
  password: string;
  role: "teacher";
  subject: string;
  class: string;
  avatar: string;
  approved: boolean;
}

export interface Parent {
  id: string;
  name: string;
  username: string;
  password: string;
  role: "parent";
  childId: string;
  childName: string;
  avatar: string;
}

export interface Admin {
  id: string;
  name: string;
  username: string;
  password: string;
  role: "admin";
  avatar: string;
}

export interface RegistrationRequest {
  id: string;
  name: string;
  username: string;
  password: string;
  role: "student" | "teacher";
  grade?: string;
  class?: string;
  isIslamic?: boolean;
  subject?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export type AppUser = Student | Teacher | Parent | Admin;

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  subject: string;
  title: string;
  questions: QuizQuestion[];
  durationSeconds: number;
  class: string;
  createdBy: string;
  publishedAt: string;
}

export interface Homework {
  id: string;
  title: string;
  subject: string;
  instructions: string;
  dueDate: string;
  class: string;
  createdBy: string;
  createdAt: string;
  submissions: HomeworkSubmission[];
}

export interface HomeworkSubmission {
  studentId: string;
  studentName: string;
  submittedAt: string;
  note: string;
  completed: boolean;
}

export interface TimetableEntry {
  id: string;
  day: string;
  subject: string;
  time: string;
  teacher: string;
  room: string;
  color: string;
}

export interface DailyChallenge {
  id: string;
  type: "puzzle" | "maths" | "riddle" | "word" | "gk";
  title: string;
  content: string;
  answer: string;
  checkAnswer: string;
  hint: string;
  points: number;
}

export interface AILearningCard {
  id: string;
  type: "word" | "science" | "maths" | "reading" | "gk";
  title: string;
  content: string;
  funFact: string;
  emoji: string;
}

export interface WeeklyPlan {
  id: string;
  day: string;
  topic: string;
  objectives: string;
  reminders: string;
  class: string;
  teacherId: string;
}

export const SUBJECTS = ["Mathematics", "Science", "English", "GK", "Islamic Studies", "Art", "Computer", "Physical Education"];

export const SUBJECT_COLORS: Record<string, string> = {
  Mathematics: "#6366F1",
  Science: "#22C55E",
  English: "#0EA5E9",
  GK: "#F59E0B",
  "Islamic Studies": "#10B981",
  "Physical Education": "#EC4899",
  "Art": "#A855F7",
  "Computer": "#F97316",
};

export const AVATAR_OPTIONS = [
  "🧑", "👧", "👦", "🧒", "👩", "👨",
  "👩‍🎓", "👨‍🎓", "🧑‍🎓", "👩‍🏫", "👨‍🏫", "🧑‍🏫",
  "👩‍💻", "👨‍💻", "🧑‍💻", "👩‍🔬", "👨‍🔬", "🧑‍🔬",
  "🐱", "🐶", "🦊", "🐸", "🦁", "🐯",
  "🌟", "⭐", "🌙", "☀️", "🌈", "🎯",
];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const SEED_STUDENTS: Student[] = [
  { id: "s1", name: "Ahmed Hassan", username: "ahmed", password: "password123", role: "student", grade: "4", class: "4S", isIslamic: true, points: 1250, avatar: "🧑", badges: ["Quiz Champion", "Star Learner", "Top Scorer"], rank: 1, approved: true },
  { id: "s2", name: "Sara Ali", username: "sara", password: "password123", role: "student", grade: "4", class: "4S", isIslamic: true, points: 980, avatar: "👧", badges: ["Star Learner", "Homework Hero"], rank: 2, approved: true },
  { id: "s3", name: "Emily Clark", username: "emily", password: "password123", role: "student", grade: "4", class: "4S", isIslamic: false, points: 850, avatar: "🧒", badges: ["Active Learner"], rank: 3, approved: true },
  { id: "s4", name: "Zaid Malik", username: "zaid", password: "password123", role: "student", grade: "4", class: "4S", isIslamic: true, points: 720, avatar: "👦", badges: ["Math Wizard"], rank: 4, approved: true },
  { id: "s5", name: "Priya Patel", username: "priya", password: "password123", role: "student", grade: "4", class: "4S", isIslamic: false, points: 610, avatar: "👧", badges: ["Science Star"], rank: 5, approved: true },
];

export const SEED_TEACHERS: Teacher[] = [
  { id: "t1", name: "Ms. Johnson", username: "teacher", password: "teacher123", role: "teacher", subject: "Mathematics", class: "4S", avatar: "👩‍🏫", approved: true },
  { id: "t2", name: "Mr. Ahmed", username: "mr.ahmed", password: "teacher123", role: "teacher", subject: "Science", class: "4S", avatar: "👨‍🏫", approved: true },
];

export const SEED_PARENTS: Parent[] = [
  { id: "p1", name: "Mr. Hassan (Ahmed's Parent)", username: "parent", password: "parent123", role: "parent", childId: "s1", childName: "Ahmed Hassan", avatar: "👨" },
  { id: "p2", name: "Mrs. Ali (Sara's Parent)", username: "parent2", password: "parent123", role: "parent", childId: "s2", childName: "Sara Ali", avatar: "👩" },
  { id: "p3", name: "Mr. Malik (Zaid's Parent)", username: "parent3", password: "parent123", role: "parent", childId: "s4", childName: "Zaid Malik", avatar: "👨" },
];

export const SEED_ADMINS: Admin[] = [
  { id: "admin1", name: "School Admin", username: "admin", password: "admin123", role: "admin", avatar: "👨‍💼" },
];

export const SEED_QUIZZES: Quiz[] = [
  { id: "q1", subject: "Mathematics", title: "Addition & Subtraction", class: "4S", createdBy: "t1", publishedAt: new Date().toISOString(), durationSeconds: 60, questions: [
    { id: "q1_1", question: "What is 245 + 378?", options: ["613", "623", "633", "643"], correctIndex: 1, explanation: "245 + 378 = 623." },
    { id: "q1_2", question: "What is 500 - 187?", options: ["303", "313", "323", "333"], correctIndex: 1, explanation: "500 - 187 = 313." },
    { id: "q1_3", question: "What is 7 × 8?", options: ["54", "56", "58", "60"], correctIndex: 1, explanation: "7 × 8 = 56." },
    { id: "q1_4", question: "What is 144 ÷ 12?", options: ["10", "11", "12", "13"], correctIndex: 2, explanation: "144 ÷ 12 = 12." },
    { id: "q1_5", question: "Round 4,567 to the nearest hundred.", options: ["4,500", "4,600", "4,570", "4,560"], correctIndex: 1, explanation: "4,567 rounded to nearest hundred is 4,600." },
  ]},
  { id: "q2", subject: "Science", title: "Plants & Animals", class: "4S", createdBy: "t2", publishedAt: new Date().toISOString(), durationSeconds: 60, questions: [
    { id: "q2_1", question: "Which part of the plant makes food using sunlight?", options: ["Root", "Stem", "Leaf", "Flower"], correctIndex: 2, explanation: "Leaves make food through photosynthesis." },
    { id: "q2_2", question: "What do plants release during photosynthesis?", options: ["Carbon dioxide", "Nitrogen", "Oxygen", "Hydrogen"], correctIndex: 2, explanation: "Plants release oxygen during photosynthesis." },
    { id: "q2_3", question: "Which animal is a mammal?", options: ["Shark", "Eagle", "Dolphin", "Frog"], correctIndex: 2, explanation: "Dolphins are mammals." },
    { id: "q2_4", question: "What is the process by which plants make their own food?", options: ["Respiration", "Photosynthesis", "Digestion", "Absorption"], correctIndex: 1, explanation: "Photosynthesis is when plants use sunlight, water, and CO₂ to make glucose." },
    { id: "q2_5", question: "Which of these is a reptile?", options: ["Whale", "Bat", "Salamander", "Lizard"], correctIndex: 3, explanation: "Lizards are reptiles." },
  ]},
  { id: "q3", subject: "English", title: "Grammar & Vocabulary", class: "4S", createdBy: "t1", publishedAt: new Date().toISOString(), durationSeconds: 60, questions: [
    { id: "q3_1", question: "Which word is a noun?", options: ["Quickly", "Beautiful", "Garden", "Run"], correctIndex: 2, explanation: "Garden is a noun - it names a place." },
    { id: "q3_2", question: "What is the plural of 'child'?", options: ["Childs", "Childes", "Children", "Childrens"], correctIndex: 2, explanation: "The plural of child is children." },
    { id: "q3_3", question: "Choose the correct sentence:", options: ["She go to school every day.", "She goes to school every day.", "She going to school every day.", "She gone to school every day."], correctIndex: 1, explanation: "We use 'goes' with he/she/it in simple present tense." },
    { id: "q3_4", question: "What does the word 'enormous' mean?", options: ["Very small", "Very fast", "Very large", "Very loud"], correctIndex: 2, explanation: "Enormous means very large or huge in size." },
    { id: "q3_5", question: "Which sentence uses a simile?", options: ["The dog barked loudly.", "She ran as fast as the wind.", "The flowers bloomed in spring.", "He ate his dinner quickly."], correctIndex: 1, explanation: "A simile compares two things using 'as' or 'like'." },
  ]},
  { id: "q4", subject: "GK", title: "World Around Us", class: "4S", createdBy: "t1", publishedAt: new Date().toISOString(), durationSeconds: 60, questions: [
    { id: "q4_1", question: "Which is the largest planet in our solar system?", options: ["Saturn", "Jupiter", "Earth", "Mars"], correctIndex: 1, explanation: "Jupiter is the largest planet." },
    { id: "q4_2", question: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Rome"], correctIndex: 2, explanation: "Paris is the capital of France." },
    { id: "q4_3", question: "How many continents are there on Earth?", options: ["5", "6", "7", "8"], correctIndex: 2, explanation: "There are 7 continents." },
    { id: "q4_4", question: "Which is the tallest mountain in the world?", options: ["K2", "Mount Everest", "Kangchenjunga", "Lhotse"], correctIndex: 1, explanation: "Mount Everest is the tallest mountain." },
    { id: "q4_5", question: "Which ocean is the largest in the world?", options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"], correctIndex: 3, explanation: "The Pacific Ocean is the largest." },
  ]},
  { id: "q5", subject: "Islamic Studies", title: "Basics of Islam", class: "4S", createdBy: "t1", publishedAt: new Date().toISOString(), durationSeconds: 60, questions: [
    { id: "q5_1", question: "How many pillars of Islam are there?", options: ["3", "4", "5", "6"], correctIndex: 2, explanation: "There are 5 pillars of Islam." },
    { id: "q5_2", question: "What is the holy book of Islam called?", options: ["Bible", "Torah", "Quran", "Psalms"], correctIndex: 2, explanation: "The Quran is the holy book of Islam." },
    { id: "q5_3", question: "How many times do Muslims pray in a day?", options: ["3", "4", "5", "6"], correctIndex: 2, explanation: "Muslims pray 5 times a day." },
    { id: "q5_4", question: "Which month do Muslims fast in?", options: ["Muharram", "Ramadan", "Shawwal", "Dhul Hijjah"], correctIndex: 1, explanation: "Muslims fast during Ramadan." },
    { id: "q5_5", question: "What does 'Assalamu Alaikum' mean?", options: ["Good morning", "Thank you", "Peace be upon you", "Goodbye"], correctIndex: 2, explanation: "Assalamu Alaikum means 'Peace be upon you'." },
  ]},
];

export const SEED_HOMEWORK: Homework[] = [
  { id: "hw1", title: "Multiplication Tables Practice", subject: "Mathematics", instructions: "Practice your 6, 7, and 8 times tables. Write each table 3 times and solve the worksheet on page 45.", dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), class: "4S", createdBy: "t1", createdAt: new Date().toISOString(), submissions: [{ studentId: "s1", studentName: "Ahmed Hassan", submittedAt: new Date().toISOString(), note: "Done!", completed: true }] },
  { id: "hw2", title: "Science: Plant Life Cycle", subject: "Science", instructions: "Draw and label the life cycle of a flowering plant. Include: seed, germination, seedling, adult plant, and flower.", dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), class: "4S", createdBy: "t2", createdAt: new Date().toISOString(), submissions: [] },
  { id: "hw3", title: "English: Write a Story", subject: "English", instructions: "Write a short story (at least 10 sentences) about an adventure in the jungle. Use at least 3 adjectives and 2 similes.", dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), class: "4S", createdBy: "t1", createdAt: new Date().toISOString(), submissions: [] },
  { id: "hw4", title: "GK: Countries & Capitals", subject: "GK", instructions: "Memorize the capitals of 10 Asian countries. Write them in your notebook and make a colorful map.", dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), class: "4S", createdBy: "t1", createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), submissions: [{ studentId: "s1", studentName: "Ahmed Hassan", submittedAt: new Date().toISOString(), note: "Completed all 10!", completed: true }, { studentId: "s2", studentName: "Sara Ali", submittedAt: new Date().toISOString(), note: "Done", completed: true }] },
];

export const SEED_TIMETABLE: TimetableEntry[] = [
  { id: "t1", day: "Monday", subject: "Mathematics", time: "8:00 - 8:45", teacher: "Ms. Johnson", room: "Room 101", color: "#6366F1" },
  { id: "t2", day: "Monday", subject: "English", time: "9:00 - 9:45", teacher: "Mr. Smith", room: "Room 101", color: "#0EA5E9" },
  { id: "t3", day: "Monday", subject: "Science", time: "10:00 - 10:45", teacher: "Mr. Ahmed", room: "Lab 1", color: "#22C55E" },
  { id: "t4", day: "Monday", subject: "GK", time: "11:00 - 11:45", teacher: "Ms. Johnson", room: "Room 101", color: "#F59E0B" },
  { id: "t5", day: "Monday", subject: "Art", time: "12:15 - 1:00", teacher: "Ms. Brown", room: "Art Room", color: "#A855F7" },
  { id: "t6", day: "Tuesday", subject: "Science", time: "8:00 - 8:45", teacher: "Mr. Ahmed", room: "Lab 1", color: "#22C55E" },
  { id: "t7", day: "Tuesday", subject: "Mathematics", time: "9:00 - 9:45", teacher: "Ms. Johnson", room: "Room 101", color: "#6366F1" },
  { id: "t8", day: "Tuesday", subject: "Islamic Studies", time: "10:00 - 10:45", teacher: "Mr. Qureshi", room: "Room 102", color: "#10B981" },
  { id: "t9", day: "Tuesday", subject: "English", time: "11:00 - 11:45", teacher: "Mr. Smith", room: "Room 101", color: "#0EA5E9" },
  { id: "t10", day: "Tuesday", subject: "Computer", time: "12:15 - 1:00", teacher: "Ms. Chen", room: "Lab 2", color: "#F97316" },
  { id: "t11", day: "Wednesday", subject: "Mathematics", time: "8:00 - 8:45", teacher: "Ms. Johnson", room: "Room 101", color: "#6366F1" },
  { id: "t12", day: "Wednesday", subject: "GK", time: "9:00 - 9:45", teacher: "Ms. Johnson", room: "Room 101", color: "#F59E0B" },
  { id: "t13", day: "Wednesday", subject: "English", time: "10:00 - 10:45", teacher: "Mr. Smith", room: "Room 101", color: "#0EA5E9" },
  { id: "t14", day: "Wednesday", subject: "Physical Education", time: "11:00 - 11:45", teacher: "Mr. Davis", room: "Gym", color: "#EC4899" },
  { id: "t15", day: "Wednesday", subject: "Science", time: "12:15 - 1:00", teacher: "Mr. Ahmed", room: "Lab 1", color: "#22C55E" },
  { id: "t16", day: "Thursday", subject: "English", time: "8:00 - 8:45", teacher: "Mr. Smith", room: "Room 101", color: "#0EA5E9" },
  { id: "t17", day: "Thursday", subject: "Islamic Studies", time: "9:00 - 9:45", teacher: "Mr. Qureshi", room: "Room 102", color: "#10B981" },
  { id: "t18", day: "Thursday", subject: "Mathematics", time: "10:00 - 10:45", teacher: "Ms. Johnson", room: "Room 101", color: "#6366F1" },
  { id: "t19", day: "Thursday", subject: "Art", time: "11:00 - 11:45", teacher: "Ms. Brown", room: "Art Room", color: "#A855F7" },
  { id: "t20", day: "Thursday", subject: "GK", time: "12:15 - 1:00", teacher: "Ms. Johnson", room: "Room 101", color: "#F59E0B" },
  { id: "t21", day: "Friday", subject: "Science", time: "8:00 - 8:45", teacher: "Mr. Ahmed", room: "Lab 1", color: "#22C55E" },
  { id: "t22", day: "Friday", subject: "Mathematics", time: "9:00 - 9:45", teacher: "Ms. Johnson", room: "Room 101", color: "#6366F1" },
  { id: "t23", day: "Friday", subject: "English", time: "10:00 - 10:45", teacher: "Mr. Smith", room: "Room 101", color: "#0EA5E9" },
  { id: "t24", day: "Friday", subject: "Computer", time: "11:00 - 11:45", teacher: "Ms. Chen", room: "Lab 2", color: "#F97316" },
];

export const SEED_CHALLENGES: DailyChallenge[] = [
  { id: "c1", type: "maths", title: "Maths Challenge 🔢", content: "I am a number. When you multiply me by 4 and add 6, you get 26. What number am I?", answer: "5", checkAnswer: "5", hint: "Try working backwards: subtract 6 from 26, then divide by 4.", points: 20 },
  { id: "c2", type: "riddle", title: "Riddle Time 🤔", content: "I have hands but cannot clap. I have a face but cannot smile. I tell you something important every day. What am I?", answer: "A clock", checkAnswer: "clock", hint: "Think about something you look at to know the time!", points: 15 },
  { id: "c3", type: "word", title: "Word Challenge 📝", content: "Unscramble this word: ELPTEAHNO\n(Hint: It's the largest land animal!)", answer: "ELEPHANT", checkAnswer: "elephant", hint: "It's grey, has a trunk, and lives in Africa and Asia.", points: 15 },
  { id: "c4", type: "gk", title: "GK Question 🌍", content: "Which country invented paper?\n(A) Egypt  (B) China  (C) India  (D) Greece", answer: "China", checkAnswer: "china", hint: "Think of the Great Wall...", points: 10 },
  { id: "c5", type: "puzzle", title: "Brain Puzzle 🧩", content: "If 2+3 = 10, 4+5 = 36, 6+7 = 78, then what does 8+9 = ?", answer: "136", checkAnswer: "136", hint: "Look at the pattern: multiply the sum by the first number.", points: 25 },
];

export const SEED_AI_LEARNING: AILearningCard[] = [
  { id: "ai1", type: "word", title: "Word of the Day", content: "**Perseverance** (per-se-VEER-ance)\n\nIt means never giving up, even when things get hard.\n\nExample: Ahmed showed great perseverance by practicing maths every day until he understood it.", funFact: "People who show perseverance are more likely to achieve their goals. Even scientists fail hundreds of times before they succeed!", emoji: "📚" },
  { id: "ai2", type: "science", title: "Science Fact", content: "**Did you know? Honey Never Spoils!**\n\nArchaeologists found 3,000-year-old honey in Egyptian tombs and it was still perfectly edible!\n\nHoney stays fresh forever because it has very little water and is naturally acidic.", funFact: "Bees visit about 2 million flowers to make just one pound of honey. That's a lot of flying!", emoji: "🔬" },
  { id: "ai3", type: "maths", title: "Maths Trick", content: "**Multiplying by 9 — Finger Trick!**\n\nHold out both hands. To multiply 9 × 4:\n1. Hold down your 4th finger\n2. Count fingers to the LEFT (3)\n3. Count fingers to the RIGHT (6)\n4. Answer = 36!", funFact: "The digits in any multiple of 9 always add up to 9! Try it: 18 → 1+8=9, 27 → 2+7=9!", emoji: "🔢" },
  { id: "ai4", type: "reading", title: "Mini Reading", content: "**The Clever Crow**\n\nA thirsty crow found a jar with a little water at the bottom. The crow's beak couldn't reach the water. Instead of giving up, the crow dropped pebbles into the jar one by one. Slowly, the water rose up until the crow could drink!\n\nWhat do you think this story teaches us?", funFact: "Crows are one of the smartest birds in the world. They can solve puzzles, use tools, and even recognize human faces!", emoji: "📖" },
  { id: "ai5", type: "gk", title: "Amazing GK", content: "**The Human Body — Amazing Facts!**\n\n• Your heart beats about 100,000 times every day\n• You have 206 bones in your body\n• Your brain uses 20% of all the energy your body produces\n• You blink about 15-20 times per minute!", funFact: "The smallest bone in your body is in your ear — it's called the stirrup and is only 3mm long. That's smaller than a grain of rice!", emoji: "🧠" },
];
