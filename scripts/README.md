# Scripts Documentation

## Root Scripts (/scripts/)

- **`add_demo_attendance.py`** - Adds sample attendance records for testing
- **`add_onboarding_test_data.py`** - Creates onboarding test data
- **`check_db_structure.py`** - Validates database structure and collections  
- **`debug_attendance_errors.py`** - Debugging tool for attendance issues

## Backend Scripts (/backend/scripts/)

### Setup & Installation
- **`setup_demo_users.py`** - Creates demo user accounts with sample data
- **`seed_mock_data.py`** - Populates database with realistic test data
- **`setup_complete.py`** - Final setup verification script
- **`setup_payroll_data.py`** - Initializes payroll system data

### Database Management
- **`migrate_salary_structures.py`** - Database migration for salary structures
- **`create_employee_logins.py`** - Creates login credentials for employees
- **`create_structures.py`** - Creates default salary and organizational structures
- **`check_database.py`** - Database health check and validation

### Maintenance & Utilities
- **`fix_salary_structures.py`** - Repairs salary structure inconsistencies
- **`clean_payroll.py`** - Cleans up payroll data
- **`list_users.py`** - Lists all users in the system

## Usage

Run scripts from the appropriate directory:

```bash
# Root scripts
python scripts/check_db_structure.py

# Backend scripts  
cd backend
python scripts/setup_demo_users.py
```