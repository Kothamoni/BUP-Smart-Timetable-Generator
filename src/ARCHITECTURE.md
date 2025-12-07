# BUP Smart Timetable - System Architecture

## 🏗️ Complete System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  User Interface Components                                │  │
│  │  • CSV Upload Forms                                       │  │
│  │  • Data Management Dashboard                              │  │
│  │  • Timetable Display (Table View)                         │  │
│  │  • Generate Button                                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                     │
│                            │ HTTP/REST API                       │
│                            ▼                                     │
└─────────────────────────────────────────────────────────────────┘
                             │
                             │
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (FastAPI/Python)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  API Layer (main.py)                                      │  │
│  │  • /upload/* endpoints (CSV processing)                   │  │
│  │  • /generate endpoint (timetable creation)                │  │
│  │  • /validate endpoint (data validation)                   │  │
│  │  • /data/* endpoints (data management)                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                     │
│                            ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  CSV Parser (csv_parser.py)                               │  │
│  │  • Parse CSV files using pandas                           │  │
│  │  • Validate data format                                   │  │
│  │  • Check referential integrity                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                     │
│                            ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Data Models (models.py)                                  │  │
│  │  • Department, Section, Faculty, Room, Course             │  │
│  │  • Pydantic validation                                    │  │
│  │  • Type safety                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                     │
│                            ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  🤖 AI SCHEDULER (scheduler.py)                           │  │
│  │                                                            │  │
│  │  ┌──────────────────────────────────────────────────┐    │  │
│  │  │  Genetic Algorithm Engine (DEAP)                 │    │  │
│  │  │                                                   │    │  │
│  │  │  1. INITIALIZATION                                │    │  │
│  │  │     • Create 100 random timetables                │    │  │
│  │  │     • Each assigns courses to timeslots           │    │  │
│  │  │                                                   │    │  │
│  │  │  2. FITNESS EVALUATION                            │    │  │
│  │  │     • Check hard constraints (conflicts)          │    │  │
│  │  │     • Optimize soft constraints (gaps, prefs)     │    │  │
│  │  │     • Calculate score                             │    │  │
│  │  │                                                   │    │  │
│  │  │  3. SELECTION                                     │    │  │
│  │  │     • Tournament selection (pick best 3)          │    │  │
│  │  │                                                   │    │  │
│  │  │  4. CROSSOVER                                     │    │  │
│  │  │     • Combine timetables                          │    │  │
│  │  │     • 70% probability                             │    │  │
│  │  │                                                   │    │  │
│  │  │  5. MUTATION                                      │    │  │
│  │  │     • Random changes                              │    │  │
│  │  │     • 20% probability                             │    │  │
│  │  │                                                   │    │  │
│  │  │  6. REPEAT (200 generations)                      │    │  │
│  │  │     • Each iteration improves quality             │    │  │
│  │  │                                                   │    │  │
│  │  │  7. OUTPUT BEST SOLUTION                          │    │  │
│  │  │     • Optimized timetable                         │    │  │
│  │  │     • Minimal conflicts                           │    │  │
│  │  └──────────────────────────────────────────────────┘    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                     │
│                            ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Output: JSON Timetable                                   │  │
│  │  • List of scheduled classes                              │  │
│  │  • Fitness score                                          │  │
│  │  • Conflict count                                         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                             │
                             │ JSON Response
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Display Results)                    │
│  • Timetable table (Days × Time Slots)                          │
│  • Course details, Faculty, Room                                 │
│  • Statistics (fitness, conflicts)                               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow

```
CSV Files → API Upload → Parser → Validation → Storage
                                                   │
                                                   ▼
                                          Generate Request
                                                   │
                                                   ▼
                                          AI Scheduler
                                                   │
                                         ┌────────┴────────┐
                                         │                 │
                                    Hard Rules      Soft Optimization
                                         │                 │
                                    (Must Pass)      (Maximize)
                                         │                 │
                                         └────────┬────────┘
                                                  │
                                                  ▼
                                          Best Timetable
                                                  │
                                                  ▼
                                            JSON Response
                                                  │
                                                  ▼
                                          Frontend Display
```

---

## 🧬 Genetic Algorithm Detailed Flow

```
START
  │
  ▼
┌─────────────────────────────┐
│  INITIALIZATION              │
│  • Generate 100 random       │
│    timetables                │
│  • Each is a complete        │
│    course schedule           │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│  FOR each generation        │ ◄──────────┐
│  (200 times)                │            │
└──────────┬──────────────────┘            │
           │                               │
           ▼                               │
┌─────────────────────────────┐            │
│  EVALUATE FITNESS            │            │
│  For each timetable:         │            │
│                              │            │
│  Score = 1000                │            │
│  - Conflicts × 100           │            │
│  - Gaps × 10                 │            │
│  + Preferences × 5           │            │
└──────────┬──────────────────┘            │
           │                               │
           ▼                               │
┌─────────────────────────────┐            │
│  SELECTION                   │            │
│  • Pick best individuals     │            │
│  • Tournament (size 3)       │            │
│  • Better fitness = higher   │            │
│    chance of selection       │            │
└──────────┬──────────────────┘            │
           │                               │
           ▼                               │
┌─────────────────────────────┐            │
│  CROSSOVER (70%)             │            │
│  • Take 2 parent timetables  │            │
│  • Swap parts to create      │            │
│    2 offspring               │            │
│  • Inherits good features    │            │
└──────────┬──────────────────┘            │
           │                               │
           ▼                               │
┌─────────────────────────────┐            │
│  MUTATION (20%)              │            │
│  • Randomly change some      │            │
│    course assignments        │            │
│  • Explores new solutions    │            │
└──────────┬──────────────────┘            │
           │                               │
           ▼                               │
┌─────────────────────────────┐            │
│  REPLACEMENT                 │            │
│  • New generation replaces   │            │
│    old population            │            │
│  • Keep best solutions       │            │
└──────────┬──────────────────┘            │
           │                               │
           └───────────────────────────────┘
           │
           ▼
┌─────────────────────────────┐
│  SELECT BEST INDIVIDUAL      │
│  • Highest fitness score     │
│  • Minimal conflicts         │
│  • Optimized for soft        │
│    constraints               │
└──────────┬──────────────────┘
           │
           ▼
        OUTPUT
```

---

## 🎯 Constraint Hierarchy

```
┌─────────────────────────────────────────────────────┐
│              HARD CONSTRAINTS                        │
│              (MUST be satisfied)                     │
│                                                      │
│  1. Section Conflict    ❌ CSE2022A can't have      │
│                            2 classes at same time   │
│                                                      │
│  2. Faculty Conflict    ❌ Dr. Ahmed can't teach    │
│                            2 classes at same time   │
│                                                      │
│  3. Room Conflict       ❌ Room 101 can't host      │
│                            2 classes at same time   │
│                                                      │
│  4. Room Capacity       ❌ 50 students can't fit    │
│                            in 40-seat room          │
│                                                      │
│  5. Room Type Match     ❌ Lab course needs Lab     │
│                            room (not Lecture)       │
│                                                      │
│  Penalty: -100 points each violation                │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│              SOFT CONSTRAINTS                        │
│              (Optimized by AI)                       │
│                                                      │
│  1. Minimize Gaps       🎯 Prefer consecutive       │
│                            classes (no gaps)        │
│     Penalty: -10 per gap                            │
│                                                      │
│  2. Faculty Preferences 🎯 Match preferred days     │
│                            and times                │
│     Bonus: +5 per match                             │
│                                                      │
│  3. Room Utilization    🎯 Use rooms efficiently    │
│                            (not too large)          │
│     Penalty: -2 per 10% underutilization            │
│                                                      │
│  4. Workload Balance    🎯 Distribute evenly        │
│                            across days              │
│     (Implicit in gap minimization)                  │
└─────────────────────────────────────────────────────┘
```

---

## 💾 Data Models

```
Department
├── id: str              (e.g., "CSE")
└── name: str            (e.g., "Computer Science")

Section
├── id: str              (e.g., "CSE2022A")
├── department_id: str   (e.g., "CSE")
├── batch: str           (e.g., "2022")
├── section: str         (e.g., "A")
└── num_students: int    (e.g., 45)

Faculty
├── id: str              (e.g., "F001")
├── name: str            (e.g., "Dr. Ahmed")
├── department_id: str   (e.g., "CSE")
├── preferred_days: []   (e.g., ["Sunday", "Monday"])
└── preferred_times: []  (e.g., ["08:00-09:30"])

Room
├── id: str              (e.g., "R101")
├── name: str            (e.g., "Room 101")
├── capacity: int        (e.g., 50)
└── room_type: str       (e.g., "Lecture" or "Lab")

Course
├── id: str              (e.g., "C001")
├── code: str            (e.g., "CSE101")
├── name: str            (e.g., "Programming")
├── department_id: str   (e.g., "CSE")
├── credit_hours: int    (e.g., 3)
├── course_type: str     (e.g., "Theory" or "Lab")
├── sections: []         (e.g., ["CSE2022A", "CSE2022B"])
└── faculty_ids: []      (e.g., ["F001", "F002"])

ScheduledClass (Output)
├── course_id: str
├── course_code: str
├── course_name: str
├── section_id: str
├── faculty_id: str
├── faculty_name: str
├── room_id: str
├── room_name: str
├── day: str             (Sunday-Thursday)
└── time: str            (e.g., "08:00-09:30")

Timetable (Final Output)
├── schedule: [ScheduledClass]
├── fitness_score: float
└── conflicts: int
```

---

## 🔄 API Request/Response Flow

```
┌──────────────┐
│   Frontend   │
└──────┬───────┘
       │
       │ POST /upload/departments
       │ Content-Type: multipart/form-data
       │ Body: departments.csv
       ▼
┌──────────────┐
│   Backend    │
└──────┬───────┘
       │
       │ 1. Parse CSV with pandas
       │ 2. Validate format
       │ 3. Create Department objects
       │ 4. Store in memory
       ▼
┌──────────────┐
│   Response   │
│   {          │
│     success, │
│     message, │
│     count,   │
│     data[]   │
│   }          │
└──────────────┘

... (repeat for sections, faculty, rooms, courses) ...

┌──────────────┐
│   Frontend   │
└──────┬───────┘
       │
       │ POST /generate
       │ ?population_size=100
       │ &generations=200
       ▼
┌──────────────┐
│   Backend    │
└──────┬───────┘
       │
       │ 1. Validate all data uploaded
       │ 2. Check referential integrity
       │ 3. Initialize GA
       │ 4. Run evolution (200 generations)
       │ 5. Select best timetable
       │ 6. Format as JSON
       ▼
┌──────────────┐
│   Response   │
│   {          │
│     success, │
│     message, │
│     timetable: {│
│       schedule[],│
│       fitness,   │
│       conflicts  │
│     },          │
│     stats{}     │
│   }          │
└──────────────┘
```

---

## 🛠️ Technology Stack

```
Frontend
├── React               (UI framework)
├── TypeScript          (Type safety)
├── Tailwind CSS        (Styling)
└── Fetch API           (HTTP requests)

Backend
├── FastAPI             (Web framework)
├── Uvicorn             (ASGI server)
├── Pydantic            (Data validation)
└── Python 3.11+        (Language)

AI Engine
├── DEAP                (Genetic Algorithm)
├── NumPy               (Numerical operations)
└── Custom Logic        (Constraint handling)

Data Processing
├── Pandas              (CSV parsing)
└── Python I/O          (File handling)

Deployment
├── Docker              (Containerization)
├── Render/Railway      (Cloud hosting)
└── Vercel              (Frontend hosting)
```

---

## 📈 Performance Characteristics

```
Time Complexity
├── CSV Parsing:        O(n) - linear in file size
├── Data Validation:    O(n²) - pairwise checks
└── GA Generation:      O(p × g × f)
    ├── p = population size (100)
    ├── g = generations (200)
    └── f = fitness evaluation (O(n²))

Space Complexity
├── Data Storage:       O(n) - all entities in memory
├── Population:         O(p × c)
    ├── p = population size
    └── c = courses × sections × 2 (avg classes)
└── Best Solution:      O(c) - final timetable

Optimization Targets
├── Zero conflicts:     Priority #1 (hard constraints)
├── Minimal gaps:       Priority #2 (soft constraints)
├── Faculty prefs:      Priority #3 (soft constraints)
└── Fast generation:    < 20 seconds for typical dataset
```

---

## 🔐 Security Considerations

```
Input Validation
├── CSV format validation
├── Data type checking (Pydantic)
├── File size limits (prevent DoS)
└── Sanitize inputs

API Security
├── CORS configuration (specific origins)
├── Rate limiting (prevent abuse)
├── Input validation (all endpoints)
└── Error handling (no sensitive data in errors)

Data Privacy
├── No PII collection
├── In-memory storage (no persistence by default)
├── No authentication (can add if needed)
└── Clear data endpoint (/data/clear)
```

---

## 🎯 System Requirements

```
Development
├── Python 3.8+
├── pip
├── 2 GB RAM (minimum)
└── 1 GB disk space

Production
├── Python 3.11+
├── 512 MB RAM (minimum)
├── 1 GB disk space
└── Linux/Windows/macOS

Recommended
├── Python 3.11+
├── 2 GB RAM
├── 2 CPU cores
└── SSD storage
```

---

## 📊 Scalability

```
Current Capacity
├── Departments:    Unlimited
├── Sections:       100+ (practical limit)
├── Faculty:        100+ (practical limit)
├── Rooms:          100+ (practical limit)
└── Courses:        200+ (practical limit)

Generation Time vs Dataset
├── 20 courses:     ~5 seconds
├── 50 courses:     ~10 seconds
├── 100 courses:    ~20 seconds
└── 200 courses:    ~60 seconds

Optimization for Large Scale
├── Increase population to 200
├── Increase generations to 500
├── Use parallel evaluation (DEAP supports)
└── Consider GPU acceleration (advanced)
```

---

This architecture ensures a **scalable, maintainable, and efficient** AI-driven timetable system perfect for your Final Year Project!
