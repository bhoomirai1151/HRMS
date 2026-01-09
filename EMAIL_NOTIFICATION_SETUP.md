# Email Notification Setup Guide

## Quick Start

The candidate portal email notification system is ready to use! Follow these steps:

### 1. Update Environment Variables (Optional)

Add to `backend/.env`:

```env
# Email Configuration (Optional - System works without this)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=noreply@hrms.com
COMPANY_NAME=HRMS Company
```

**Important**: If you don't configure SMTP, the system will log emails to console instead. This is perfect for development and testing!

### 2. Start Backend Server

```bash
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 3. Start Frontend Server

```bash
cd frontend
npm run dev
```

### 4. Test the Features

#### A. Test Candidate Profile
1. Login as candidate at `http://localhost:5173/candidate/login`
2. Click "Profile" in navigation
3. Click "Edit Profile" button
4. Add skills: Python, React, JavaScript
5. Fill in phone, location, experience
6. Add resume URL
7. Click "Save Changes"
8. Verify success message and profile completeness

#### B. Test Application Status Tracking
1. Go to "My Applications"
2. You should see any existing applications
3. Click filter tabs to filter by status
4. View progress bars for active applications

#### C. Test Email Notifications

**From HR Portal:**
1. Login as HR user
2. Navigate to candidates/applications section
3. Find a test application
4. Update status with this request:

```bash
# Example: Update to Shortlisted
curl -X PUT http://localhost:8000/api/hr/applications/{application_id}/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_HR_TOKEN" \
  -d '{
    "status": "shortlisted",
    "feedback": "Excellent technical skills! Moving forward to interview."
  }'
```

5. Check console logs (if SMTP not configured) or candidate's email
6. Email should contain:
   - Status update with colored badge
   - Job title and position
   - HR feedback
   - Professional HTML design

**Interview Schedule Email:**
```bash
curl -X PUT http://localhost:8000/api/hr/applications/{application_id}/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_HR_TOKEN" \
  -d '{
    "status": "interview",
    "feedback": "Great profile! Looking forward to meeting you.",
    "interview_details": {
      "date": "January 15, 2026",
      "time": "2:00 PM EST",
      "location": "https://zoom.us/j/meeting-link or Office Room 301",
      "interviewer": "Jane Smith, Technical Lead"
    }
  }'
```

This sends TWO emails:
1. Status change email (interview status)
2. Interview schedule email with details

#### D. Verify in Candidate Portal
1. Return to candidate portal
2. Navigate to "My Applications"
3. Verify status updated to "SHORTLISTED" or "INTERVIEW"
4. Check progress bar advanced
5. See HR feedback displayed in card

---

## Email Template Preview

### Status Change Email (HTML)

```
┌────────────────────────────────────────┐
│                                        │
│         [COMPANY LOGO/NAME]            │
│      Application Status Update         │
│                                        │
├────────────────────────────────────────┤
│                                        │
│  Dear John Doe,                        │
│                                        │
│  Great news! Your application has      │
│  been shortlisted. Our team will       │
│  contact you soon for next steps.      │
│                                        │
│  Position: Senior Software Engineer    │
│  Status: ⭐ SHORTLISTED                │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │  Feedback from HR:               │ │
│  │  Excellent technical skills!     │ │
│  │  Moving forward to interview.    │ │
│  └──────────────────────────────────┘ │
│                                        │
│  You can track your application        │
│  status by logging into your           │
│  candidate portal.                     │
│                                        │
│  Best regards,                         │
│  HRMS Company Recruitment Team         │
│                                        │
├────────────────────────────────────────┤
│  This is an automated email.           │
│  © 2026 HRMS Company                   │
└────────────────────────────────────────┘
```

### Interview Schedule Email (HTML)

```
┌────────────────────────────────────────┐
│                                        │
│         [COMPANY LOGO/NAME]            │
│        Interview Scheduled             │
│                                        │
├────────────────────────────────────────┤
│                                        │
│  Dear John Doe,                        │
│                                        │
│  Congratulations! We are pleased to    │
│  invite you for an interview for the   │
│  position of Senior Software Engineer. │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │  Date: January 15, 2026          │ │
│  │  Time: 2:00 PM EST               │ │
│  │  Location: Office Room 301       │ │
│  │  Interviewer: Jane Smith         │ │
│  └──────────────────────────────────┘ │
│                                        │
│  Please confirm your availability by   │
│  replying to this email or through     │
│  your candidate portal.                │
│                                        │
│  We look forward to meeting you!       │
│                                        │
│  Best regards,                         │
│  HRMS Company Recruitment Team         │
│                                        │
├────────────────────────────────────────┤
│  © 2026 HRMS Company                   │
└────────────────────────────────────────┘
```

---

## Gmail SMTP Setup (If Using Gmail)

### Step 1: Enable 2-Step Verification
1. Go to myaccount.google.com
2. Security → 2-Step Verification
3. Follow setup instructions

### Step 2: Generate App Password
1. Still in Security settings
2. Search for "App passwords"
3. Select "Mail" and your device
4. Click "Generate"
5. Copy the 16-character password

### Step 3: Update .env
```env
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=xxxx xxxx xxxx xxxx  # The generated app password
FROM_EMAIL=your-email@gmail.com
COMPANY_NAME=Your Company Name
```

### Step 4: Test
```bash
# Restart backend server
cd backend
python -m uvicorn app.main:app --reload

# Update an application status
# Check candidate's email inbox
```

---

## Development Mode (No SMTP)

If you don't configure SMTP credentials, the system automatically logs emails to console:

```bash
# Console output example:
INFO: [EMAIL SIMULATION] To: candidate@example.com
INFO: [EMAIL SIMULATION] Subject: Application Status Update - Software Engineer
INFO: [EMAIL SIMULATION] Body: <!DOCTYPE html><html>...
```

This is perfect for:
- Local development
- Testing workflows
- Debugging email content
- CI/CD environments

---

## Testing Checklist

- [ ] Backend server running
- [ ] Frontend server running
- [ ] Candidate can login
- [ ] Profile page loads
- [ ] Can edit profile and save
- [ ] Skills can be added/removed
- [ ] Applications page shows applications
- [ ] Filter tabs work correctly
- [ ] Stats cards show correct counts
- [ ] Progress bars display for active apps
- [ ] HR can update application status
- [ ] Email sent (or logged) on status change
- [ ] Email contains correct information
- [ ] Email has professional HTML design
- [ ] Interview email works with details
- [ ] Status update reflects in candidate portal
- [ ] HR feedback displays in application card

---

## Troubleshooting

### Issue: "SMTP Authentication Failed"
**Solution**: 
- Check SMTP_USERNAME and SMTP_PASSWORD in .env
- Ensure using App Password (not regular password)
- Verify 2-Step Verification enabled for Gmail

### Issue: Email not received
**Solution**:
- Check spam/junk folder
- Verify candidate email in database
- Check backend console for email logs
- Verify SMTP_SERVER and SMTP_PORT correct

### Issue: Console shows "Connection refused"
**Solution**:
- SMTP_SERVER might be wrong
- Port 587 might be blocked
- Try port 465 with SSL instead
- Or remove SMTP config to use logging mode

### Issue: Email looks broken
**Solution**:
- Most email clients support HTML
- Plain text version automatically included
- Check email in different client
- Gmail/Outlook should render correctly

---

## API Examples

### Update Application Status (Basic)
```bash
curl -X PUT http://localhost:8000/api/hr/applications/APPLICATION_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "status": "reviewing",
    "feedback": "Your application is being reviewed by our technical team."
  }'
```

### Update to Interview (With Details)
```bash
curl -X PUT http://localhost:8000/api/hr/applications/APPLICATION_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "status": "interview",
    "feedback": "We are impressed with your background!",
    "interview_details": {
      "date": "January 15, 2026",
      "time": "2:00 PM",
      "location": "Video call: https://zoom.us/j/123456789",
      "interviewer": "Sarah Johnson"
    }
  }'
```

### Reject Application
```bash
curl -X PUT http://localhost:8000/api/hr/applications/APPLICATION_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "status": "rejected",
    "feedback": "Thank you for your interest. While your qualifications are strong, we have decided to move forward with candidates whose experience more closely aligns with our current needs. We encourage you to apply for future positions."
  }'
```

### Offer Position
```bash
curl -X PUT http://localhost:8000/api/hr/applications/APPLICATION_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "status": "offered",
    "feedback": "Congratulations! We are pleased to offer you the position. Our HR team will send you the formal offer letter within 24 hours. Please review and let us know if you have any questions."
  }'
```

---

## Summary

✅ **Candidate Profile** - Complete with skills, experience, resume
✅ **Application Tracking** - Status badges, progress bars, filters
✅ **Email Notifications** - Beautiful HTML emails for all status changes
✅ **Interview Scheduling** - Separate email with meeting details
✅ **HR Feedback** - Display messages from recruiters
✅ **No SMTP Required** - Works with console logging for development

The system is fully integrated and ready to use!
