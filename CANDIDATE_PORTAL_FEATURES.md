# Candidate Portal - Complete Feature Guide

## Overview
The Candidate Portal has been enhanced with comprehensive features including Profile Management, Application Status Tracking, and Email Notifications for all application updates.

## Features Implemented

### 1. **Candidate Profile Management**
Full profile CRUD operations with skill management and resume linking.

#### Backend Components
- **Model**: `backend/app/models/candidate.py`
  - `CandidateProfileRequest` - Profile update schema
  - `CandidateProfileResponse` - Profile data response
  
- **Service**: `backend/app/services/candidate_service.py`
  - `get_profile(candidate_id)` - Retrieve profile
  - `update_profile(candidate_id, profile_data)` - Update profile

- **Routes**: `backend/app/routes/candidate.py`
  - `GET /api/candidate/profile` - Get profile
  - `PUT /api/candidate/profile` - Update profile

#### Frontend Components
- **Page**: `frontend/src/portals/candidate/pages/CandidateProfilePage.jsx`
  - View/Edit mode toggle
  - Skills management (add/remove)
  - Resume URL with external link
  - Profile completeness indicator
  - Form validation

#### Profile Fields
- Email (read-only)
- Full Name (required)
- Phone Number
- Location
- Years of Experience
- Skills (multi-value)
- Resume URL

---

### 2. **Application Status Tracking**
Real-time tracking of job applications with progress visualization.

#### Backend Components
- **Routes**: `backend/app/routes/hr.py`
  - `PUT /api/hr/applications/{application_id}/status` - Update application status
  - Automatically sends email notification on status change

#### Frontend Components
- **Page**: `frontend/src/portals/candidate/pages/CandidateApplicationsPage.jsx`
  - Application list with filters
  - Status badges with icons
  - Progress bar visualization
  - Application statistics dashboard
  - Feedback display from HR

#### Application Statuses
1. **Pending** (⏳) - Application submitted, awaiting review
2. **Reviewing** (📋) - Under review by HR team
3. **Shortlisted** (⭐) - Candidate shortlisted
4. **Interview** (🎯) - Interview scheduled
5. **Offered** (🎉) - Job offer extended
6. **Rejected** (❌) - Application not successful
7. **Withdrawn** (↩️) - Withdrawn by candidate

#### Status Tracking Features
- **Progress Bar**: Visual 5-step progress indicator
- **Filter Tabs**: Filter by status (All, Pending, Reviewing, etc.)
- **Stats Dashboard**: Quick overview cards showing counts
- **Timeline**: Applied date and last updated date
- **Match Score**: AI-generated compatibility score (if available)
- **HR Feedback**: Display feedback messages from recruiters

---

### 3. **Email Notifications**
Automated email notifications for all application status changes.

#### Backend Components
- **Service**: `backend/app/services/email_service.py`
  - `EmailService` class with SMTP configuration
  - Beautiful HTML email templates
  - Plain text fallback for compatibility

#### Email Types

##### A. Application Status Change Email
Sent automatically when HR updates application status.

**Triggers**:
- Status changes from HR portal
- Endpoint: `PUT /api/hr/applications/{id}/status`

**Email Contains**:
- Status update with colored badge
- Position details
- HR feedback (if provided)
- Link to candidate portal

**Status-Specific Messages**:
```python
{
  'pending': 'Application received and under review',
  'reviewing': 'Application being reviewed by hiring team',
  'shortlisted': 'Congratulations! You\'ve been shortlisted',
  'interview': 'Interview invitation - details to follow',
  'offered': 'Job offer extended',
  'rejected': 'Application not successful at this time',
  'withdrawn': 'Application withdrawn as requested'
}
```

##### B. Interview Schedule Email
Sent when interview status is set with details.

**Email Contains**:
- Interview date and time
- Location/Meeting link
- Interviewer name (optional)
- Confirmation request

**Usage**:
```json
PUT /api/hr/applications/{id}/status
{
  "status": "interview",
  "feedback": "Great profile!",
  "interview_details": {
    "date": "2026-01-15",
    "time": "2:00 PM",
    "location": "Office Building A, Room 301",
    "interviewer": "John Smith"
  }
}
```

##### C. Document Request Email
Send document requests to candidates.

**Email Contains**:
- List of required documents
- Upload instructions
- Link to candidate portal

**Usage**:
```python
await email_service.send_document_request_email(
    candidate_email="candidate@email.com",
    candidate_name="John Doe",
    job_title="Software Engineer",
    documents_needed=[
        "Updated Resume",
        "Cover Letter",
        "Portfolio Link",
        "References (2)"
    ]
)
```

#### Email Configuration
Add to `backend/.env`:
```env
# Email Configuration (Optional - logs emails if not configured)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=noreply@hrms.com
COMPANY_NAME=HRMS Company
```

**Note**: If SMTP credentials are not configured, emails will be logged to console instead of sent (useful for development).

#### Frontend Indicator
- **Component**: `frontend/src/portals/candidate/components/CandidateEmailBadge.jsx`
- Email icon in header
- Tooltip explaining email notifications
- Visual indicator for new updates

---

## API Endpoints Summary

### Candidate Profile Endpoints
```
GET  /api/candidate/profile?candidate_id={id}
PUT  /api/candidate/profile?candidate_id={id}
```

### Application Tracking Endpoints
```
GET  /api/candidate/applications?candidate_id={id}
GET  /api/candidate/applications/{application_id}
```

### HR Application Management
```
PUT  /api/hr/applications/{application_id}/status
Body: {
  "status": "shortlisted",
  "feedback": "Great experience match!",
  "interview_details": { ... }  // Optional for interview status
}
```

---

## Frontend Routes

### Candidate Portal Routes
```
/candidate/jobs              - Browse available jobs
/candidate/applications      - Track application status
/candidate/dashboard         - Dashboard with recent applications
/candidate/profile           - View/Edit profile
/candidate/jobs/{id}         - Job details
/candidate/apply/{id}        - Apply for job
```

---

## User Flows

### Flow 1: Profile Setup
1. Candidate logs in → Navigates to "Profile"
2. Clicks "Edit Profile" button
3. Fills in:
   - Full name, phone, location
   - Years of experience
   - Skills (add multiple)
   - Resume URL
4. Clicks "Save Changes"
5. Profile completeness indicator updates

### Flow 2: Job Application
1. Candidate browses "Available Jobs"
2. Clicks on job → Views details
3. Clicks "Apply Now"
4. Fills application form
5. Submits application
6. Receives confirmation email (status: pending)

### Flow 3: Application Tracking
1. Candidate navigates to "My Applications"
2. Views application cards with:
   - Current status badge
   - Progress bar (if in progress)
   - Applied date
   - HR feedback (if any)
3. Filters by status using tabs
4. Clicks "View Job Details" for more info

### Flow 4: Status Update Notification
1. HR updates application status from HR portal
2. System automatically:
   - Updates database
   - Sends email to candidate
   - Email includes status, feedback, next steps
3. Candidate receives email notification
4. Candidate logs in to view details in portal
5. Updated status visible in "My Applications"

---

## Email Template Features

### Design Elements
- **Responsive HTML** - Works on all devices
- **Brand Colors** - Indigo (#4F46E5) primary color
- **Status Badges** - Color-coded by status
- **Professional Layout** - Clean, corporate design
- **Plain Text Fallback** - For email clients that don't support HTML

### Email Structure
```
┌─────────────────────────────────┐
│     [Company Logo/Header]       │
│   Application Status Update     │
├─────────────────────────────────┤
│                                 │
│  Dear [Candidate Name],         │
│                                 │
│  [Status-specific message]      │
│                                 │
│  Position: [Job Title]          │
│  Status: [BADGE]                │
│                                 │
│  ┌─────────────────────────┐   │
│  │ Feedback: [HR Message]  │   │
│  └─────────────────────────┘   │
│                                 │
│  [Call to Action Button]        │
│                                 │
│  Best regards,                  │
│  HR Team                        │
│                                 │
├─────────────────────────────────┤
│  Footer - Auto-generated        │
│  © 2026 Company Name            │
└─────────────────────────────────┘
```

---

## Testing Guide

### Test 1: Profile Management
```bash
# Backend
1. Start backend: cd backend && python -m uvicorn app.main:app --reload
2. Test GET profile: curl http://localhost:8000/api/candidate/profile?candidate_id={id}
3. Test PUT profile: curl -X PUT http://localhost:8000/api/candidate/profile?candidate_id={id} \
   -H "Content-Type: application/json" \
   -d '{"full_name": "John Doe", "skills": ["Python", "React"]}'

# Frontend
1. Start frontend: cd frontend && npm run dev
2. Login as candidate
3. Navigate to Profile page
4. Click "Edit Profile"
5. Add skills, update fields
6. Click "Save Changes"
7. Verify success message
8. Check profile completeness percentage
```

### Test 2: Application Status Tracking
```bash
# Create test application first
1. Login as candidate
2. Browse jobs and apply to one
3. Navigate to "My Applications"
4. Verify application appears with "PENDING" status
5. Check progress bar shows "Step 1 of 5"

# Update status from HR side
1. Login as HR user
2. Navigate to candidates/applications
3. Find the application
4. Update status to "shortlisted"
5. Add feedback message

# Verify candidate view
1. Return to candidate portal
2. Refresh "My Applications"
3. Verify status changed to "SHORTLISTED"
4. Check progress bar updated to "Step 3 of 5"
5. Verify feedback appears in card
```

### Test 3: Email Notifications
```bash
# Configure email (optional)
1. Add SMTP credentials to backend/.env
2. Or leave empty to log emails to console

# Test status change email
1. As HR: Update application status with feedback
2. Check console logs for email output (if no SMTP)
3. Or check candidate's email inbox
4. Verify email contains:
   - Correct status
   - Job title
   - Feedback message
   - Colored status badge

# Test interview schedule email
1. As HR: Update status to "interview"
2. Include interview_details in request:
   {
     "status": "interview",
     "interview_details": {
       "date": "2026-01-15",
       "time": "2:00 PM",
       "location": "Video call link",
       "interviewer": "Jane Smith"
     }
   }
3. Verify candidate receives interview schedule email
4. Check email contains all interview details
```

### Test 4: Filter and Stats
```bash
1. Create multiple applications with different statuses
2. Navigate to "My Applications"
3. Check stats cards show correct counts
4. Click each filter tab:
   - All (shows all)
   - Pending (shows only pending)
   - Reviewing (shows only reviewing)
   - Shortlisted (shows only shortlisted)
   - etc.
5. Verify counts in tab buttons match stats cards
```

---

## Integration Points

### With Employee Portal
- Candidates can be converted to employees after hiring
- Onboarding process starts after "offered" status
- Profile data carries over to employee records

### With HR Portal
- HR can view all candidate profiles
- HR updates trigger email notifications
- Application status management from HR dashboard
- Interview scheduling capabilities

### With Authentication System
- JWT token-based authentication
- Role-based access (candidate role)
- Secure API endpoints
- Protected routes in frontend

---

## Security Considerations

1. **Authentication**: All candidate endpoints require valid JWT token
2. **Authorization**: Candidates can only access their own data
3. **Email Security**: SMTP credentials stored in .env (not in code)
4. **Input Validation**: Pydantic models validate all inputs
5. **XSS Prevention**: React escapes user content automatically
6. **CORS**: Configured to allow only trusted origins

---

## Performance Optimizations

1. **Pagination**: Applications list uses cursor-based pagination
2. **Lazy Loading**: Profile data loaded only when page accessed
3. **Caching**: Auth tokens cached in localStorage
4. **Optimistic UI**: Form updates show immediately
5. **Error Boundaries**: Graceful error handling in components

---

## Troubleshooting

### Profile Not Loading
**Issue**: Profile page shows loading spinner indefinitely
**Solution**: 
- Check browser console for errors
- Verify JWT token in localStorage
- Ensure candidate_id in URL matches user._id
- Check backend logs for 500 errors

### Email Not Sending
**Issue**: Status change doesn't trigger email
**Solution**:
- If SMTP not configured: Check console logs (email is logged)
- If SMTP configured: Verify credentials in .env
- Check HR endpoint response for errors
- Verify candidate has valid email in database

### Application Status Not Updating
**Issue**: Status update from HR doesn't reflect in candidate view
**Solution**:
- Refresh candidate applications page
- Check HR request payload is correct
- Verify application_id is valid
- Check MongoDB for status field update

### Skills Not Saving
**Issue**: Added skills disappear after save
**Solution**:
- Check network tab for PUT request
- Verify skills array format: ["skill1", "skill2"]
- Check backend validation errors
- Ensure skills field in model

---

## Future Enhancements

### Planned Features
1. **Real-time Notifications**: WebSocket for instant updates
2. **Document Upload**: Direct file upload for resume/certificates
3. **Video Interviews**: Integrated video call system
4. **Chat System**: Direct messaging with HR
5. **Application Analytics**: Detailed stats and insights
6. **Calendar Integration**: Interview scheduling with calendar sync
7. **Push Notifications**: Mobile app notifications
8. **Application Withdrawal**: Candidate can withdraw applications

### API Improvements
1. **GraphQL Support**: More flexible data fetching
2. **Webhooks**: Notify external systems of status changes
3. **Bulk Operations**: Update multiple applications at once
4. **Advanced Filtering**: Filter by date range, department, etc.
5. **Export Data**: Download application history as PDF/CSV

---

## Database Schema

### Candidates Collection (in users)
```json
{
  "_id": "ObjectId",
  "email": "candidate@example.com",
  "full_name": "John Doe",
  "role": "candidate",
  "phone": "+1234567890",
  "location": "New York, USA",
  "skills": ["Python", "React", "Node.js"],
  "resume_url": "https://example.com/resume.pdf",
  "experience_years": 5,
  "created_at": "2026-01-08T00:00:00Z"
}
```

### Applications Collection (job_applications)
```json
{
  "_id": "ObjectId",
  "candidate_id": "ObjectId(user_id)",
  "job_id": "ObjectId(job_posting_id)",
  "resume_url": "https://...",
  "cover_letter": "Text content",
  "status": "shortlisted",
  "feedback": "Great experience!",
  "score": 0.85,
  "applied_at": "2026-01-08T10:00:00Z",
  "reviewed_at": "2026-01-08T15:00:00Z"
}
```

---

## Configuration

### Required Environment Variables
```env
# Database
MONGODB_URL=mongodb+srv://...

# JWT
JWT_SECRET_KEY=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret

# Email (Optional)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=noreply@hrms.com
COMPANY_NAME=Your Company Name
```

### Gmail App Password Setup
For Gmail SMTP:
1. Go to Google Account settings
2. Security → 2-Step Verification
3. App Passwords → Generate new
4. Use generated password in SMTP_PASSWORD

---

## Support

### Common Questions

**Q: How do I reset my profile?**
A: Contact HR to reset profile data, or use the Edit Profile page to update fields.

**Q: Why haven't I received an email?**
A: Check spam folder. If SMTP not configured, emails are logged but not sent.

**Q: Can I apply to multiple jobs?**
A: Yes! You can apply to as many jobs as you'd like. Track them all in "My Applications".

**Q: How long does review take?**
A: Review times vary by position. You'll receive email updates at each stage.

**Q: Can I edit my application after submitting?**
A: Currently no, but you can contact HR to update your application materials.

---

## Changelog

### Version 1.0.0 (2026-01-08)
**Added**:
- ✅ Candidate profile management (view/edit)
- ✅ Skills management (add/remove)
- ✅ Application status tracking page
- ✅ Email notifications for status changes
- ✅ Interview schedule emails
- ✅ Document request emails
- ✅ Progress visualization
- ✅ Filter and stats dashboard
- ✅ HR feedback display
- ✅ Email badge indicator
- ✅ Profile completeness indicator

**Backend**:
- ✅ Email service with HTML templates
- ✅ Profile CRUD endpoints
- ✅ Application status update with notifications
- ✅ Email configuration support

**Frontend**:
- ✅ Profile page with edit mode
- ✅ Applications tracking page
- ✅ Email badge component
- ✅ Updated navigation
- ✅ Enhanced candidate service

---

**For technical support or feature requests, contact the development team.**
