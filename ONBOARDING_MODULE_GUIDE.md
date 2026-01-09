# Onboarding Module - Complete Guide

## Overview
The Onboarding Module allows HR to manage employees through their entire onboarding journey from offer acceptance to probation completion, while employees can track their progress and complete assigned tasks.

## Features

### HR Portal Access
HR can manage employees through 4 stages:
1. **Pre-Joining** - Candidates who accepted offers
2. **Joining Day** - Employees joining today
3. **Probation** - Employees in probation period
4. **Completed** - Successfully onboarded employees

### Employee Portal Access
Employees can:
- View their current onboarding stage
- Track progress with tasks and documents
- Complete assigned tasks
- Monitor probation status and performance rating

## How to Use

### For HR:

#### 1. Add Pre-Joining Candidate
1. Go to **HR Portal** → **Onboarding** → **Pre-Joining**
2. Click **+ Add Candidate** button
3. Select employee from dropdown
4. Enter joining date
5. Click **Add Candidate**

#### 2. Move Employee to Joining Day
1. In **Pre-Joining** page, find the candidate
2. Click **Move to Joining Day** button
3. Confirm the action
4. Employee is now in Joining Day stage with 10 assigned tasks

#### 3. Manage Joining Day
1. Go to **Onboarding** → **Joining Day**
2. View employees joining today
3. Track their check-in status and task completion
4. Click **Move to Probation** when ready

#### 4. Move to Probation
1. In **Joining Day** page, find the employee
2. Click **Move to Probation** button
3. Confirm to start 3-month probation period
4. Employee gets 8 probation tasks

#### 5. Track Probation
1. Go to **Onboarding** → **Probation Tracking**
2. View all employees on probation
3. Monitor:
   - Performance ratings
   - Days remaining
   - Task completion status
   - Probation status (on_track, needs_attention, at_risk)

### For Employees:

#### View Onboarding Status
1. Go to **Employee Portal** → **My Onboarding**
2. See current stage with visual indicator:
   - 📋 Pre-Joining (Blue)
   - 🎉 Joining Day (Green)
   - ⏱️ Probation (Orange)
   - ✅ Completed (Purple)

#### Complete Tasks
1. View assigned tasks list
2. Click **Mark Complete** on each task
3. Progress updates automatically

#### Track Probation
1. If in probation stage, see:
   - Probation start and end dates
   - Days remaining
   - Current performance rating
   - Probation status

## Onboarding Stages

### Stage 1: Pre-Joining
- **Purpose**: Track candidates between offer acceptance and joining
- **Duration**: Until joining date
- **Key Metrics**: 
  - Document completion (0/5)
  - Days until joining
  - Status: documents_pending, documents_complete, ready_to_join

### Stage 2: Joining Day
- **Purpose**: Manage first day experience
- **Duration**: 1 day
- **Tasks**: 10 tasks including:
  - Welcome orientation
  - Workstation setup
  - Team introductions
  - Policy review
  - System access setup
  - HR paperwork
  - Security badge
  - Department tour
  - Manager 1-on-1
  - Training enrollment

### Stage 3: Probation
- **Purpose**: Monitor performance during probation period
- **Duration**: 3 months (90 days)
- **Tasks**: 8 tasks including:
  - Complete training modules
  - First project completion
  - 30-day review
  - 60-day review
  - 90-day review
  - Team collaboration assessment
  - Skills assessment
  - Goal setting

**Probation Statuses:**
- `on_track` - Meeting expectations
- `needs_attention` - Requires improvement
- `at_risk` - Below expectations
- `extended` - Probation extended
- `confirmed` - Successfully completed

### Stage 4: Completed
- **Purpose**: Onboarding successfully completed
- **Result**: Employee is confirmed and onboarding closes

## Sample Data

Sample onboarding records have been created for testing:
- **Bhoomi Rai** - Pre-Joining (joining in 7 days, documents pending)
- **Divya Yadav** - Joining Today (3/10 tasks completed)
- **Rajat Dixit** - On Probation (30 days in, rating 4.2)
- **Darshni Yadav** - Pre-Joining (joining in 2 days, ready to join)

## API Endpoints

### HR Endpoints:
- `GET /api/hr/onboarding/stats` - Get statistics
- `GET /api/hr/onboarding/pre-joining` - List pre-joining candidates
- `POST /api/hr/onboarding/pre-joining` - Add candidate
- `GET /api/hr/onboarding/joining-today` - List joining today
- `GET /api/hr/onboarding/probation` - List probation employees
- `POST /api/hr/onboarding/move-to-joining` - Move to joining day stage
- `POST /api/hr/onboarding/move-to-probation` - Move to probation stage
- `PUT /api/hr/onboarding/update/{record_id}` - Update record
- `GET /api/hr/employees` - Get all employees (for selection)

### Employee Endpoints:
- `GET /api/employee/onboarding/status` - Get employee's onboarding status
- `POST /api/employee/onboarding/task` - Complete a task

## Database Collection

**Collection Name**: `onboarding`

**Document Structure**:
```json
{
  "employee_id": ObjectId,
  "stage": "pre_joining | joining_day | probation | completed",
  "joining_date": DateTime,
  "status": "documents_pending | ready_to_join | ...",
  
  // Pre-joining fields
  "documents_completed": 0-5,
  "documents_total": 5,
  
  // Joining day fields
  "checked_in": Boolean,
  "check_in_time": DateTime,
  "orientation_completed": Boolean,
  "setup_completed": Boolean,
  
  // Probation fields
  "probation_start_date": DateTime,
  "probation_end_date": DateTime,
  "probation_status": "on_track | needs_attention | at_risk | extended | confirmed",
  "performance_rating": 0.0-5.0,
  
  // Task tracking
  "tasks_completed": Number,
  "tasks_total": Number,
  "tasks": [
    {
      "id": String,
      "title": String,
      "description": String,
      "completed": Boolean
    }
  ],
  
  // Timestamps
  "created_at": DateTime,
  "updated_at": DateTime,
  "completed_at": DateTime
}
```

## Troubleshooting

### Employee can't see onboarding status
- Verify employee has an onboarding record in database
- Check employee_id matches user._id
- Ensure employee is logged in correctly

### Can't move between stages
- Verify employee has completed previous stage tasks
- Check backend endpoints are running
- Verify employee_id is valid ObjectId

### Tasks not updating
- Check POST request to /api/employee/onboarding/task
- Verify task_id matches task in tasks array
- Ensure tasks_completed counter updates

## Testing Workflow

1. **Login as HR** → Add employee to Pre-Joining
2. **Login as Employee** → View Pre-Joining status
3. **Login as HR** → Move employee to Joining Day
4. **Login as Employee** → Complete joining day tasks
5. **Login as HR** → Move to Probation
6. **Login as Employee** → Track probation progress
7. **Monitor**: Performance ratings and completion

## Future Enhancements

Possible additions:
- Automated email notifications at each stage
- Document upload integration
- Manager feedback forms
- Performance review scheduling
- Automated probation completion
- Onboarding analytics dashboard
- Custom task templates
- Bulk onboarding operations
