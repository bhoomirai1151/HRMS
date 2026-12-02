#!/usr/bin/env python3
"""
Test the attendance API endpoints to see how times are processed
"""
import asyncio
import sys
import os
sys.path.append('.')

from app.database import get_database
from app.services.employee_service import EmployeeService
from app.models.employee import AttendanceResponse

async def test_attendance_api():
    # Get database connection
    db_gen = get_database()
    db = await db_gen.__anext__()
    
    # Get the test employee
    employees = db['employees']
    employee = await employees.find_one({'full_name': 'Test Employee'})
    if not employee:
        print('No test employee found')
        return
        
    print(f'Testing with employee: {employee["full_name"]} (ID: {employee["_id"]})')
    
    # Test the service method
    service = EmployeeService(db)
    records, total = await service.get_attendance_records(str(employee['_id']))
    
    print(f'Found {total} attendance records')
    for record in records:
        print('\n--- Raw Database Record ---')
        print(f'Check-in: {record.get("check_in", None)} (Type: {type(record.get("check_in", None))})')
        print(f'Check-out: {record.get("check_out", None)} (Type: {type(record.get("check_out", None))})')
        
        # Test how it's converted to response format
        check_in_formatted = None
        check_out_formatted = None
        
        if record.get("check_in"):
            try:
                if hasattr(record["check_in"], 'isoformat'):
                    check_in_formatted = record["check_in"].isoformat()
                else:
                    check_in_formatted = str(record["check_in"])
            except:
                check_in_formatted = record.get("check_in")
                
        if record.get("check_out"):
            try:
                if hasattr(record["check_out"], 'isoformat'):
                    check_out_formatted = record["check_out"].isoformat()
                else:
                    check_out_formatted = str(record["check_out"])
            except:
                check_out_formatted = record.get("check_out")
        
        print('\n--- API Response Format ---')        
        print(f'Check-in formatted: {check_in_formatted}')
        print(f'Check-out formatted: {check_out_formatted}')
        
        # Test the AttendanceResponse model
        response = AttendanceResponse(
            _id=str(record["_id"]),
            employee_id=str(record["employee_id"]),
            date=str(record.get("date", "")),
            status=record["status"],
            notes=record.get("notes"),
            check_in=check_in_formatted,
            check_out=check_out_formatted,
            recorded_at=record.get("recorded_at")
        )
        
        print('\n--- Pydantic Model Output ---')
        model_dict = response.model_dump(by_alias=True)
        print(f'Check-in in model: {model_dict.get("check_in")}')
        print(f'Check-out in model: {model_dict.get("check_out")}')
        
    await db_gen.aclose()

if __name__ == "__main__":
    asyncio.run(test_attendance_api())