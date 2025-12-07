# Quick Start Guide - BUP Smart Timetable Backend

Get your AI-powered timetable system running in **5 minutes**!

## 🚀 Quick Setup

### 1. Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Start the Server
```bash
python main.py
```

**✅ Server running at:** http://localhost:8000

---

## 📤 Upload Sample Data

### Option A: Using the Web Interface
1. Open http://localhost:8000/docs
2. Use the interactive Swagger UI to upload CSV files
3. Start with files in `/backend/sample_data/`

### Option B: Using Test Script
```bash
python test_api.py
```

This automatically:
- Tests all endpoints
- Uploads sample data
- Generates a test timetable
- Shows results

---

## 🎯 API Workflow

### Step 1: Upload CSV Files (in order)
```bash
POST /upload/departments  →  departments.csv
POST /upload/sections     →  sections.csv
POST /upload/faculty      →  faculty.csv
POST /upload/rooms        →  rooms.csv
POST /upload/courses      →  courses.csv
```

### Step 2: Validate Data
```bash
POST /validate
```

### Step 3: Generate Timetable
```bash
POST /generate?population_size=100&generations=200
```

**⏱️ Takes 10-20 seconds**

### Step 4: Get Results
Response includes:
- Complete schedule (JSON)
- Fitness score
- Conflict count
- All course assignments

---

## 📝 CSV Format Examples

### departments.csv
```csv
id,name
CSE,Computer Science and Engineering
EEE,Electrical and Electronic Engineering
```

### sections.csv
```csv
id,department_id,batch,section,num_students
CSE2022A,CSE,2022,A,45
```

### faculty.csv
```csv
id,name,department_id,preferred_days,preferred_times
F001,Dr. Ahmed,CSE,"Sunday,Monday","08:00-09:30"
```

### rooms.csv
```csv
id,name,capacity,room_type
R101,Room 101,50,Lecture
LAB1,Lab 1,30,Lab
```

### courses.csv
```csv
id,code,name,department_id,credit_hours,course_type,sections,faculty_ids
C001,CSE101,Programming,CSE,3,Theory,"CSE2022A,CSE2022B","F001,F002"
```

---

## 🧬 How the AI Works

### Genetic Algorithm Process

1. **Population Creation** (100 random timetables)
   ```
   Each timetable = Complete course schedule
   Chromosome = [Class1, Class2, Class3, ...]
   Gene = {course, section, faculty, room, day, time}
   ```

2. **Fitness Evaluation**
   ```
   Score = 1000
   - Conflicts × 100  (hard constraint)
   - Gaps × 10        (soft constraint)
   + Preferences × 5  (soft constraint)
   ```

3. **Evolution** (200 generations)
   ```
   Selection  → Pick best timetables
   Crossover  → Combine schedules
   Mutation   → Random changes
   Repeat     → Improve over time
   ```

4. **Best Solution**
   ```
   Output: Optimized timetable with minimal conflicts
   ```

---

## 🎨 Understanding Results

### Sample Response
```json
{
  "success": true,
  "timetable": {
    "schedule": [
      {
        "course_code": "CSE101",
        "course_name": "Programming",
        "section_id": "CSE2022A",
        "faculty_name": "Dr. Ahmed Rahman",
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

### What the Numbers Mean

**Fitness Score:**
- **900-1000:** Excellent (no conflicts, optimized)
- **700-900:** Good (no conflicts, some gaps)
- **500-700:** Acceptable (minor issues)
- **<500:** Poor (conflicts present)

**Conflicts:**
- **0:** Perfect! ✅
- **1-3:** Good (minor overlaps)
- **>3:** Needs adjustment

---

## ⚙️ Configuration

### Adjust AI Parameters

**For Speed (Less Optimal)**
```
POST /generate?population_size=50&generations=100
⏱️ ~5 seconds
```

**Balanced (Recommended)**
```
POST /generate?population_size=100&generations=200
⏱️ ~10-15 seconds
```

**For Quality (Slower)**
```
POST /generate?population_size=200&generations=300
⏱️ ~30-45 seconds
```

---

## 🔍 Testing & Debugging

### Check Server Health
```bash
curl http://localhost:8000/health
```

### Check Upload Status
```bash
curl http://localhost:8000/data/status
```

### View All Data
```bash
curl http://localhost:8000/data/all
```

### Clear All Data
```bash
curl -X DELETE http://localhost:8000/data/clear
```

---

## 🐛 Common Issues

### "No valid assignments found"
**Problem:** Not enough rooms or impossible constraints

**Solution:**
- Add more rooms in rooms.csv
- Check room capacities match section sizes
- Verify course types match room types

### "High conflict count"
**Problem:** GA couldn't find perfect solution

**Solution:**
- Increase `generations` parameter
- Increase `population_size`
- Check if dataset has impossible constraints
- Reduce number of courses per section

### "Validation failed"
**Problem:** Data integrity issues

**Solution:**
- Check all department IDs match
- Verify section IDs exist
- Ensure faculty IDs exist
- Look at error messages for specific issues

---

## 📊 Sample Data Included

The `/sample_data/` folder contains:
- 5 Departments (CSE, EEE, CE, BBA, ENG)
- 8 Sections across departments
- 10 Faculty members with preferences
- 11 Rooms (7 Lecture + 4 Labs)
- 10 Courses (Theory + Lab)

**Perfect for testing!**

---

## 🌐 Frontend Integration

### Connect to Your React App

```typescript
const API_URL = 'http://localhost:8000';

// Upload CSV
const uploadCSV = async (file: File, endpoint: string) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    body: formData
  });
  
  return response.json();
};

// Generate Timetable
const generateTimetable = async () => {
  const response = await fetch(
    `${API_URL}/generate?population_size=100&generations=200`,
    { method: 'POST' }
  );
  
  return response.json();
};
```

---

## 📚 Next Steps

1. **Test with sample data** → `python test_api.py`
2. **Create your own CSV files** → Use templates in `sample_data/`
3. **Integrate with frontend** → Connect React app to API
4. **Deploy to production** → See `DEPLOYMENT.md`
5. **Optimize parameters** → Tune GA for your data size

---

## 🎓 For Your Final Year Project

### What Makes This AI-Driven?

✅ **Genetic Algorithm** (AI technique for optimization)
✅ **Population-based search** (explores solution space)
✅ **Fitness function** (multi-objective optimization)
✅ **Evolutionary operators** (crossover, mutation, selection)
✅ **Adaptive learning** (improves over generations)

### Key Features to Highlight

- **Automatic optimization** (no manual scheduling)
- **Conflict resolution** (hard constraints enforced)
- **Preference matching** (soft constraints optimized)
- **Scalable** (works with any university size)
- **Fast** (10-20 seconds for typical dataset)

---

## 💡 Tips

- **Start small:** Test with 5-10 courses first
- **Validate early:** Always run `/validate` before generating
- **Monitor fitness:** >800 is good, >900 is excellent
- **Adjust parameters:** Bigger datasets need more generations
- **Save results:** Download timetable JSON for backup

---

## 📞 Get Help

- **API Docs:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health
- **Test Suite:** `python test_api.py`
- **Full Guide:** See `README.md`
- **Deployment:** See `DEPLOYMENT.md`

---

**🎉 You're ready to go! Run `python main.py` and start generating timetables!**
