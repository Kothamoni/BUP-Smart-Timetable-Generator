# BUP Smart Timetable - AI Backend

AI-driven timetable generation system using **Genetic Algorithm** for optimal, conflict-free scheduling.

## Features

✅ **Genetic Algorithm Optimization**
- Population-based search for optimal schedules
- Evolutionary approach with crossover and mutation
- Multi-objective fitness function

✅ **Hard Constraints** (Strictly Enforced)
- No section conflicts (same section, same time)
- No faculty conflicts (same faculty, same time)
- No room conflicts (same room, same time)
- Room capacity validation
- Course type matching (Theory/Lab → Lecture/Lab rooms)

✅ **Soft Constraints** (Optimized)
- Minimize gaps in section schedules
- Maximize faculty preference matching (days/times)
- Optimize room utilization
- Balanced workload distribution

✅ **CSV Data Management**
- Bulk upload for all entities
- Department code-based linking
- Comprehensive validation
- Error reporting

## Technology Stack

- **FastAPI** - Modern Python web framework
- **DEAP** - Genetic Algorithm library
- **Pandas** - CSV parsing and data manipulation
- **Pydantic** - Data validation

## Installation

### 1. Prerequisites
```bash
Python 3.8 or higher
pip (Python package manager)
```

### 2. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 3. Run the Server
```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: `http://localhost:8000`

## API Endpoints

### Upload Data
```
POST /upload/departments - Upload departments CSV
POST /upload/sections    - Upload sections CSV
POST /upload/faculty     - Upload faculty CSV
POST /upload/rooms       - Upload rooms CSV
POST /upload/courses     - Upload courses CSV
```

### Data Management
```
GET  /data/status        - Get upload status
GET  /data/all           - Get all uploaded data
POST /validate           - Validate data integrity
DELETE /data/clear       - Clear all data
```

### Timetable Generation
```
POST /generate?population_size=100&generations=200
```

Parameters:
- `population_size` (default: 100) - GA population size
- `generations` (default: 200) - Number of evolution cycles

### Health Check
```
GET  /                   - Basic health check
GET  /health             - Detailed health check
```

## CSV File Formats

### 1. departments.csv
```csv
id,name
CSE,Computer Science and Engineering
EEE,Electrical and Electronic Engineering
```

### 2. sections.csv
```csv
id,department_id,batch,section,num_students
CSE2022A,CSE,2022,A,45
CSE2022B,CSE,2022,B,42
```

### 3. faculty.csv
```csv
id,name,department_id,preferred_days,preferred_times
F001,Dr. Ahmed Rahman,CSE,"Sunday,Monday","08:00-09:30,09:30-11:00"
F002,Prof. Sarah Khan,CSE,"Monday,Wednesday","09:30-11:00"
```

**Note:** Preferred days and times are optional (can be empty)

### 4. rooms.csv
```csv
id,name,capacity,room_type
R101,Room 101,50,Lecture
LAB1,Computer Lab 1,30,Lab
```

### 5. courses.csv
```csv
id,code,name,department_id,credit_hours,course_type,sections,faculty_ids
C001,CSE101,Programming,CSE,3,Theory,"CSE2022A,CSE2022B","F001,F002"
C002,CSE102,Programming Lab,CSE,1,Lab,"CSE2022A","F001"
```

**Note:** Multiple sections and faculty are comma-separated in quotes

## Sample Data

Sample CSV files are provided in the `/backend/sample_data/` directory for testing.

## Genetic Algorithm Configuration

### Default Settings
- **Population Size:** 100 individuals
- **Generations:** 200 iterations
- **Crossover Probability:** 0.7
- **Mutation Probability:** 0.2
- **Selection:** Tournament (size 3)

### Fitness Function

**Score Calculation:**
```
Base Score = 1000

Hard Constraints:
- Each conflict: -100 points

Soft Constraints:
- Each gap in schedule: -10 points
- Each preference match: +5 points
- Room underutilization: -2 points per 10%
```

### Time Slots

**Days:** Sunday to Thursday (5 days)

**Time Slots:**
- 08:00-09:30
- 09:30-11:00
- 11:00-12:30
- 12:30-14:00
- 14:00-15:30
- 15:30-17:00

Total: **30 time slots per week**

## How It Works

1. **Initialization**
   - Parse CSV files
   - Validate data integrity
   - Generate all possible course assignments

2. **Population Creation**
   - Create 100 random timetables
   - Each timetable assigns all courses to valid timeslots

3. **Evolution Loop** (200 generations)
   - Evaluate fitness of each timetable
   - Select best individuals (tournament selection)
   - Create offspring (crossover)
   - Apply random mutations
   - Replace population with new generation

4. **Output**
   - Return best timetable found
   - Include fitness score and conflict count

## API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Timetable generated successfully",
  "timetable": {
    "schedule": [
      {
        "course_id": "C001",
        "course_code": "CSE101",
        "course_name": "Programming",
        "section_id": "CSE2022A",
        "faculty_id": "F001",
        "faculty_name": "Dr. Ahmed Rahman",
        "room_id": "R101",
        "room_name": "Room 101",
        "day": "Sunday",
        "time": "08:00-09:30"
      }
    ],
    "fitness_score": 847.5,
    "conflicts": 0
  },
  "stats": {
    "total_classes": 24,
    "fitness_score": 847.5,
    "conflicts": 0
  }
}
```

## Deployment

### Option 1: Render
1. Create new Web Service
2. Connect GitHub repository
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Option 2: Railway
1. Create new project
2. Deploy from GitHub
3. Auto-detects Python and installs dependencies

### Option 3: Fly.io
1. Install flyctl
2. Run `fly launch`
3. Deploy with `fly deploy`

## Environment Variables

No environment variables required for basic operation. For production:

```bash
CORS_ORIGINS=https://your-frontend.com
API_KEY=your-secret-key  # Optional for authentication
```

## Performance Tuning

### For Faster Generation (Less Optimal)
```
population_size=50
generations=100
```

### For Better Quality (Slower)
```
population_size=200
generations=500
```

### Recommended for Production
```
population_size=100
generations=200
```

Typical generation time: **5-15 seconds** depending on data size

## Troubleshooting

### "No valid assignments found"
- Check that rooms have sufficient capacity
- Verify course types match room types (Lab courses need Lab rooms)
- Ensure faculty are assigned to courses

### "Data validation failed"
- Check that all department IDs match between files
- Verify section IDs exist in sections.csv
- Ensure faculty IDs exist in faculty.csv

### "High conflict count"
- Increase population_size or generations
- Check if there are enough rooms/timeslots
- Verify data doesn't have impossible constraints

## License

MIT License - Free for educational use

## Support

For issues or questions, check the API documentation at `/docs` (FastAPI auto-generated)

---

**Built with ❤️ for BUP Final Year Project**
