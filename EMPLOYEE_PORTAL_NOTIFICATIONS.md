# Employee Portal Enhancement - Notifications & Leave Management

## Overview
Enhanced Employee Portal with Role-Based Access, Real-time Notifications, and comprehensive Leave Management tracking.

## New Features

### 1. Role-Based Access Control
- **Employee Role**: Restricted access to employee-specific features
- **Secure Authentication**: JWT-based authentication with role verification
- **Protected Routes**: Automatic redirection for unauthorized access

### 2. Notification System

#### Notification Bell (Real-time Updates)
- **Location**: Employee Portal Header (top-right)
- **Features**:
  - Real-time notification badge with unread count
  - Dropdown preview of recent notifications
  - Auto-refresh every 30 seconds
  - Click to mark as read
  - Direct navigation to related pages

#### Notification Types:
- **Leave Status** 🗓️ - Updates on leave request approvals/rejections
- **Announcements** 📢 - Company-wide announcements
- **Reminders** ⏰ - Task and deadline reminders
- **Alerts** ⚠️ - Important system alerts

#### Priority Levels:
- **Urgent** (Red) - Requires immediate attention
- **High** (Orange) - Important updates
- **Normal** (Blue) - Standard notifications
- **Low** (Gray) - Informational updates

#### Full Notifications Page
- **Route**: `/employee/notifications`
- **Features**:
  - Filter by: All / Unread / Read
  - Mark individual notifications as read
  - Mark all as read
  - Time-based sorting (newest first)
  - Click to navigate to related content
  - Visual priority indicators

### 3. Enhanced Leave Management

#### Leave Request Tracking
- **Real-time Status Updates**: Pending → Approved/Rejected
- **Visual Status Indicators**:
  - 🟡 **Pending** (Yellow) - Awaiting approval
  - 🟢 **Approved** (Green) - Leave approved
  - 🔴 **Rejected** (Red) - Leave rejected

#### Leave Balance Display
- **Sick Leave**: 10 days total
- **Casual Leave**: 8 days total
- **Earned Leave**: 20 days total
- **Real-time Calculation**: Updates based on approved leaves

#### Leave History
- Complete history with filters
- Date ranges and duration display
- Reason tracking
- Approval status tracking

### 4. Automatic Notifications on Leave Status Change
When HR approves/rejects a leave request:
- **Automatic Notification** sent to employee
- **Notification Details**:
  - Leave type
  - Date range
  - New status (Approved/Rejected)
  - Priority: High for rejections, Normal for approvals
  - Direct link to leave management page

## Technical Implementation

### Backend Components

#### New Files:
1. **`app/models/notification.py`** - Notification data models
2. **`app/services/notification_service.py`** - Notification business logic
3. **`app/routes/notification.py`** - Notification API endpoints

#### API Endpoints:

**Notification Endpoints:**
```
GET    /api/notifications/              - Get user notifications
GET    /api/notifications/count         - Get unread count
POST   /api/notifications/mark-read/:id - Mark notification as read
POST   /api/notifications/mark-all-read - Mark all as read
```

**Enhanced HR Endpoint:**
```
PUT    /api/hr/leave-requests/:id/status - Now sends notifications
```

#### Database Collection:
**Collection Name**: `notifications`

**Document Structure**:
```json
{
  "_id": ObjectId,
  "user_id": ObjectId,
  "type": "leave_status|announcement|reminder|alert",
  "title": String,
  "message": String,
  "link": String (optional),
  "priority": "low|normal|high|urgent",
  "read": Boolean,
  "created_at": DateTime,
  "read_at": DateTime (optional)
}
```

### Frontend Components

#### New Files:
1. **`services/notificationService.js`** - Notification API service
2. **`components/NotificationBell.jsx`** - Notification bell component
3. **`pages/EmployeeNotificationsPage.jsx`** - Full notifications page

#### Updated Files:
1. **`components/EmployeeHeader.jsx`** - Added notification bell
2. **`routes/EmployeeRoutes.jsx`** - Added notifications route
3. **`main.py`** - Registered notification routes
4. **`routes/hr.py`** - Enhanced leave approval with notifications

## Usage Guide

### For Employees:

#### Viewing Notifications:
1. Check notification bell in header (top-right)
2. Red badge shows unread count
3. Click bell to see dropdown preview
4. Click notification to mark as read and navigate
5. Visit `/employee/notifications` for full history

#### Tracking Leave Requests:
1. Go to **Leaves** page
2. View leave balances at top
3. Submit leave request via form
4. Check **Leave History** table for status
5. Receive notifications when HR updates status

#### Notification Management:
- **Mark as Read**: Click individual notification
- **Mark All Read**: Click "Mark all as read" button
- **Filter Notifications**: Use All/Unread/Read tabs
- **Auto-Navigation**: Click notification to go to related page

### For HR:

#### Approving/Rejecting Leave:
1. Go to **HR Portal** → **Leave Requests**
2. Find leave request
3. Click **Approve** or **Reject**
4. **Automatic Notification** sent to employee
5. Employee receives real-time update

#### Notification Details Sent:
- **Approved Leave**:
  - Title: "Leave Request Approved"
  - Message: "Your [type] leave from [start] to [end] has been approved!"
  - Priority: Normal
  - Link: /employee/leaves

- **Rejected Leave**:
  - Title: "Leave Request Rejected"
  - Message: "Your [type] leave from [start] to [end] has been rejected."
  - Priority: High
  - Link: /employee/leaves

## Testing the Features

### Test Scenario 1: Leave Request Flow
1. **Employee**: Login → Go to Leaves → Submit leave request
2. **Employee**: Check notification bell (should show pending notification)
3. **HR**: Login → Go to Leave Requests → Approve/Reject
4. **Employee**: See notification badge update
5. **Employee**: Click notification bell → See status update
6. **Employee**: Click notification → Navigate to leaves page
7. **Employee**: Verify status in leave history table

### Test Scenario 2: Notification Management
1. **Employee**: Login → Check notification bell
2. **Employee**: Click bell → See unread notifications
3. **Employee**: Click individual notification → Marked as read
4. **Employee**: Go to Notifications page
5. **Employee**: Filter by Unread/Read
6. **Employee**: Click "Mark all as read"
7. **Employee**: Verify badge count updated

### Test Scenario 3: Real-time Updates
1. **Employee**: Login → Stay on dashboard
2. **HR**: Approve employee's leave request
3. **Employee**: Wait 30 seconds (auto-refresh)
4. **Employee**: See notification badge update automatically
5. **Employee**: Click bell → See new notification

## Configuration

### Notification Polling Interval:
Default: **30 seconds**
Location: `NotificationBell.jsx` line 20
```javascript
const interval = setInterval(fetchUnreadCount, 30000)
```

### Notification Display Limit:
Default: **50 most recent**
Location: `notification_service.py` line 48
```python
cursor = collection.find(query).sort("created_at", -1).limit(50)
```

### Priority Colors:
- Urgent: Red (#DC2626)
- High: Orange (#EA580C)
- Normal: Blue (#2563EB)
- Low: Gray (#6B7280)

## Security Features

1. **JWT Authentication**: All notification endpoints require valid token
2. **User Isolation**: Users can only see their own notifications
3. **Role-Based Access**: Employee role verified for portal access
4. **Secure API Calls**: Authorization headers on all requests

## Performance Optimizations

1. **Pagination**: Notifications limited to 50 per page
2. **Indexed Queries**: MongoDB indexes on user_id and created_at
3. **Auto-Refresh**: Intelligent polling only when needed
4. **Click-Outside**: Dropdown closes when clicking elsewhere
5. **Lazy Loading**: Notifications loaded only when dropdown opens

## Future Enhancements

Possible additions:
- WebSocket support for real-time push notifications
- Email notifications for critical updates
- SMS notifications for urgent alerts
- Notification preferences/settings
- Notification categories and filtering
- Push notifications (PWA)
- Notification sound alerts
- Desktop notifications (browser API)
- Notification history analytics
- Bulk notification management

## Troubleshooting

### Notification not showing:
- Verify backend is running (port 8000)
- Check browser console for errors
- Verify user is logged in
- Check notification badge for count
- Refresh page to force update

### Notification not marked as read:
- Check network tab for API call
- Verify notification ID is correct
- Check backend logs for errors
- Try clicking again after refresh

### Leave notification not received:
- Verify HR approved/rejected the leave
- Check backend logs for notification creation
- Wait for auto-refresh (30 seconds)
- Manually refresh notifications page
- Check "All" tab in notifications

## API Response Examples

### Get Notifications:
```json
{
  "success": true,
  "message": "Notifications retrieved successfully",
  "data": {
    "notifications": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "user_id": "507f191e810c19729de860ea",
        "type": "leave_status",
        "title": "Leave Request Approved",
        "message": "Your sick leave from 2026-01-10 to 2026-01-12 has been approved!",
        "link": "/employee/leaves",
        "priority": "normal",
        "read": false,
        "created_at": "2026-01-08T10:30:00Z"
      }
    ]
  }
}
```

### Unread Count:
```json
{
  "success": true,
  "message": "Unread count retrieved successfully",
  "data": {
    "unread_count": 3
  }
}
```

## Conclusion

The enhanced Employee Portal now provides a complete notification system with real-time updates for leave management, ensuring employees stay informed about their leave request status and other important updates. The system is scalable, secure, and provides an excellent user experience with visual indicators and automatic updates.
