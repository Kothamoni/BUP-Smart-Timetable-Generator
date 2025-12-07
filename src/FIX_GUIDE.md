# Fix Guide - Faculty Not Found Error

## What Was Wrong?

The error "No faculty found for course CSE101" occurred because:
1. Faculty CSV had IDs like `F001`, `F002`, etc.
2. Courses CSV referenced these IDs
3. But the frontend was **generating random IDs** instead of using the ones from the CSV
4. So `F001` from courses couldn't match `faculty-123456789-0` from the generated list

## What Was Fixed?

✅ **Faculty CSV Upload** now preserves the `id` column from your CSV
✅ **Courses CSV Upload** now handles the backend format with multiple sections and faculty
✅ **Sections CSV Upload** now properly reads all backend column names

## How To Use Your Backend CSVs Now

### Step 1: Upload in This Order

1. **Departments** → `/backend/sample_data/departments.csv`
2. **Sections** → `/backend/sample_data/sections.csv`  
3. **Faculty** → `/backend/sample_data/faculty.csv`
4. **Rooms** → `/backend/sample_data/rooms.csv`
5. **Courses** → `/backend/sample_data/courses.csv`

### Step 2: What Happens Automatically

When you upload the backend `courses.csv`, it will automatically:
- Read courses with multiple sections like `"CSE2022A,CSE2022B"`
- Read multiple faculty like `"F001,F002,F003"`
- **Create separate course entries** for each section
- Assign faculty in round-robin fashion if there are more sections than faculty

For example, this backend CSV row:
```csv
C001,CSE101,Introduction to Programming,CSE,3,Theory,"CSE2022A,CSE2022B","F001,F002,F003"
```

Becomes TWO course entries:
```
Course 1: CSE101 → Section CSE2022A → Faculty F001
Course 2: CSE101 → Section CSE2022B → Faculty F002
```

### Step 3: Generate Timetable

After all CSVs are uploaded:
1. Click "Generate Timetable" button
2. The system will now find faculty correctly
3. No more "No faculty found" errors! ✅

## Checking The Data

After each upload, open the browser console (F12) to see:
```
✅ Uploaded departments: (5) [{...}, {...}]
✅ Uploaded sections: (8) [{...}, {...}]
✅ Uploaded faculty: (10) [{id: 'F001', name: 'Dr. Ahmed Rahman', ...}]
✅ Uploaded courses: (20) [{...}, {...}]
```

Make sure faculty have the correct IDs like `F001`, `F002`, not random ones!

## CSV Format Support

The uploader now supports BOTH formats:

### Backend Format (Your sample_data CSVs)
```csv
id,name,department_id,preferred_days,preferred_times
F001,Dr. Ahmed Rahman,CSE,"Sunday,Monday,Tuesday","08:00-09:30,09:30-11:00"
```

### Frontend Format (Simple)
```csv
id,name,department,preferredDays,preferredTimes
F001,Dr. Ahmed,CSE,Sunday;Monday,08:00-09:30;09:30-11:00
```

Both work! The system automatically detects which format you're using.

## Troubleshooting

### Still getting "No faculty found"?

1. **Check Faculty IDs in Console**
   - After uploading faculty, open console (F12)
   - Look for: `✅ Uploaded faculty: [{id: 'F001', ...}]`
   - IDs should be `F001`, `F002`, NOT `faculty-12345-67`

2. **Check Course Faculty References**
   - After uploading courses, check console
   - Each course should have `facultyId: 'F001'` (matching faculty)

3. **Upload Order Matters**
   - Always upload Faculty BEFORE Courses
   - Otherwise courses will reference faculty that don't exist yet

### Other Errors?

**"No section found"** → Make sure sections CSV is uploaded before courses  
**"No suitable rooms"** → Upload rooms CSV with appropriate capacities  
**"Partial schedule generated"** → Some courses couldn't be scheduled due to conflicts (this is OK, just needs tuning)

## Success Indicators

When everything is correct, you'll see:
```
Starting timetable generation...
Courses: 20
Faculty: 10
Rooms: 15
Sections: 8
Total sessions to schedule: 40
✅ Successfully scheduled: 38 classes
❌ Failed to schedule: 2 classes
```

A few failed schedules is normal - it means constraints are tight. But "No faculty found" should be gone!

## Quick Fix Summary

**Before Fix:**
- Faculty IDs generated randomly: `faculty-1702345678-0`
- Courses reference: `F001`
- Result: No match → Error ❌

**After Fix:**
- Faculty IDs from CSV: `F001`
- Courses reference: `F001`  
- Result: Perfect match → Works ✅

---

**Your backend CSVs should now work perfectly with the frontend!** 🎉
