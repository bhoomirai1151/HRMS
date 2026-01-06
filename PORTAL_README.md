# Lumina HRMS - Multi-Portal System

## Overview
Lumina HRMS is a comprehensive Human Resource Management System with three separate portals designed for different user roles: HR Administrators, Employees, and Job Candidates.

## Project Structure

```
src/
├── portals/
│   ├── hr/                    # HR Admin Portal
│   │   ├── pages/            # HR specific pages
│   │   │   ├── HRDashboardPage.jsx
│   │   │   ├── HREmployeesPage.jsx
│   │   │   ├── HREmployeeProfilePage.jsx
│   │   │   ├── HRAttendancePage.jsx
│   │   │   └── HRLeaveManagementPage.jsx
│   │   └── components/        # HR specific components
│   │
│   ├── employee/              # Employee Portal
│   │   ├── pages/            # Employee specific pages
│   │   │   ├── EmployeeLoginPage.jsx
│   │   │   └── EmployeeDashboardPage.jsx
│   │   └── components/        # Employee specific components
│   │
│   └── candidate/             # Candidate Portal
│       ├── pages/            # Candidate specific pages
│       │   ├── CandidateLoginPage.jsx
│       │   └── CandidateDashboardPage.jsx
│       └── components/        # Candidate specific components
│
├── components/               # Shared components (used across all portals)
├── pages/                    # Original pages (being migrated to portals)
├── utils/
│   └── auth.js              # Authentication utilities and credentials
├── App.jsx                  # Main app router (handles portal routing)
└── main.jsx
```

## Portal Credentials

### 1. HR Admin Portal 🏢
- **Email:** `hr@luminahrms.com`
- **Password:** `HR@123456`
- **Purpose:** 
  - Manage all employees
  - View and manage attendance
  - Handle leave requests and approvals
  - Generate reports
  - Manage employee profiles

### 2. Employee Portal 👥
- **Email:** `employee@luminahrms.com`
- **Password:** `Employee@123456`
- **Purpose:**
  - View personal attendance records
  - Request leave
  - View leave balance
  - Access personal profile
  - Check announcements

### 3. Candidate Portal 🎓
- **Email:** `candidate@luminahrms.com`
- **Password:** `Candidate@123456`
- **Purpose:**
  - Track job applications
  - View interview schedules
  - Upload documents
  - Check application status
  - Receive interview notifications

## Key Features

### Authentication System
- Email-based login (not employee ID)
- Secure password validation
- Session management with localStorage
- Automatic portal detection based on email
- Logout functionality

### HR Portal Features ✨
- **Dashboard:** Overview of key metrics
- **Employee Management:** View, edit, and manage employee information
- **Attendance:** Track and manage employee attendance
- **Leave Management:** Approve/reject leave requests, view policies
- **Reports:** Generate various HR reports

### Employee Portal Features ✨
- **Dashboard:** Personal information and quick stats
- **Attendance:** View personal attendance records
- **Leave Management:** Request and track leave
- **Profile:** View and update personal information

### Candidate Portal Features ✨
- **Dashboard:** Track all job applications
- **Applications:** View application status and details
- **Interviews:** Schedule and attend interviews
- **Documents:** Upload required documents
- **Notifications:** Receive updates on application status

## How to Use

1. **Start the Application:**
   ```bash
   npm run dev
   ```

2. **Access the Login Page:**
   - The login page displays demo credentials for all three portals
   - Enter the email and password for the desired portal

3. **Select Portal:**
   - HR Admin: Use HR credentials to access admin features
   - Employee: Use Employee credentials to access employee portal
   - Candidate: Use Candidate credentials to access candidate portal

4. **Logout:**
   - Click the "Logout" button to return to the login page
   - Session is cleared from localStorage

## Technical Stack

- **Frontend Framework:** React 18+
- **Styling:** Tailwind CSS
- **State Management:** React Hooks (useState, useEffect)
- **Storage:** localStorage for session management
- **Build Tool:** Vite

## Authentication Flow

1. User enters email and password
2. System validates credentials against stored data in `auth.js`
3. On successful login:
   - Portal type is identified from email
   - Session data is saved to localStorage
   - User is redirected to appropriate portal dashboard
4. On logout:
   - Session is cleared from localStorage
   - User is redirected to login page

## Future Enhancements

- [ ] Backend API integration for user authentication
- [ ] Real database for employee and candidate data
- [ ] Email notifications and alerts
- [ ] Advanced reporting and analytics
- [ ] Performance management features
- [ ] Payroll management
- [ ] Document management system
- [ ] Multi-language support
- [ ] Mobile app development

## File Locations

- **Authentication Config:** [src/utils/auth.js](src/utils/auth.js)
- **Main App Router:** [src/App.jsx](src/App.jsx)
- **HR Portal Pages:** `src/portals/hr/pages/`
- **Employee Portal Pages:** `src/portals/employee/pages/`
- **Candidate Portal Pages:** `src/portals/candidate/pages/`

## Security Notes

⚠️ **Demo Credentials:**
- These credentials are for demo purposes only
- Do not use in production
- Implement proper backend authentication for production

## Support

For issues or questions, please contact the development team.

---

**Created:** January 2025  
**Version:** 1.0.0
