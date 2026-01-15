"""
routes/__init__.py - Routes package initialization

Exports all route modules for easy importing in main.py
"""

from . import auth, hr, employee, candidate, notification, payroll, performance, offboarding

__all__ = ["auth", "hr", "employee", "candidate", "notification", "payroll", "performance", "offboarding"]
