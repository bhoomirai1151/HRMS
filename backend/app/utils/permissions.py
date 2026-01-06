"""
permissions.py - Permission Checking Utilities

Helper functions for role-based permission checking.
"""


def has_role(user: dict, required_role: str) -> bool:
    """
    Check if user has specific role.
    
    Args:
        user: User object
        required_role: Required role
        
    Returns:
        bool: True if user has required role
    """
    return user.get("role") == required_role


def has_any_role(user: dict, roles: list) -> bool:
    """
    Check if user has any of the specified roles.
    
    Args:
        user: User object
        roles: List of acceptable roles
        
    Returns:
        bool: True if user has any of the roles
    """
    return user.get("role") in roles


def is_hr(user: dict) -> bool:
    """Check if user is HR."""
    return has_role(user, "hr")


def is_employee(user: dict) -> bool:
    """Check if user is employee."""
    return has_role(user, "employee")


def is_candidate(user: dict) -> bool:
    """Check if user is candidate."""
    return has_role(user, "candidate")


def can_access_employee_data(user: dict, employee_id: str) -> bool:
    """
    Check if user can access employee data.
    HR can access all, employees can only access their own.
    
    Args:
        user: User object
        employee_id: Employee ID to access
        
    Returns:
        bool: True if user can access the data
    """
    if is_hr(user):
        return True
    if is_employee(user) and user.get("_id") == employee_id:
        return True
    return False
