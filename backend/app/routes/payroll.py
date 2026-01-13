from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from datetime import datetime
from app.core.dependencies import get_current_user
from app.services.payroll_service import PayrollService
from app.database import get_database
from app.models.payroll import (
    SalaryStructure, SalaryStructureCreate, SalaryStructureUpdate,
    PayrollRecord, PayrollRecordCreate, PayrollRecordUpdate,
    PayrollApproval, PayrollPayment, Payslip, StatutoryCompliance
)

router = APIRouter(prefix="/api/payroll", tags=["Payroll Management"])

async def get_payroll_service(db = Depends(get_database)):
    return PayrollService(db)

# ============ Salary Structure Endpoints ============

@router.post("/salary-structures", response_model=SalaryStructure, status_code=status.HTTP_201_CREATED)
async def create_salary_structure(
    data: SalaryStructureCreate,
    current_user: dict = Depends(get_current_user),
    service: PayrollService = Depends(get_payroll_service)
):
    """Create a new salary structure for an employee (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can create salary structures"
        )
    
    try:
        structure = await service.create_salary_structure(data, str(current_user["_id"]))
        return structure
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/salary-structures", response_model=List[SalaryStructure])
async def get_all_salary_structures(
    skip: int = 0,
    limit: int = 100,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get all salary structures (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can view all salary structures"
        )
    
    structures = await service.get_all_salary_structures(skip, limit)
    return structures

@router.get("/salary-structures/{structure_id}", response_model=SalaryStructure)
async def get_salary_structure(
    structure_id: str,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get a specific salary structure"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can view salary structures"
        )
    
    structure = await service.get_salary_structure(structure_id)
    if not structure:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Salary structure not found")
    
    return structure

@router.get("/employees/{employee_id}/salary-structure", response_model=SalaryStructure)
async def get_employee_active_salary_structure(
    employee_id: str,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get active salary structure for an employee"""
    if current_user.get("role") != "hr" and str(current_user["_id"]) != employee_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    structure = await service.get_active_salary_structure(employee_id)
    if not structure:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No active salary structure found")
    
    return structure

@router.get("/employees/{employee_id}/salary-structures", response_model=List[SalaryStructure])
async def get_employee_salary_structures(
    employee_id: str,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get all salary structures for an employee"""
    if current_user.get("role") != "hr" and str(current_user["_id"]) != employee_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    structures = await service.get_employee_salary_structures(employee_id)
    return structures

@router.put("/salary-structures/{structure_id}", response_model=SalaryStructure)
async def update_salary_structure(
    structure_id: str,
    data: SalaryStructureUpdate,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Update a salary structure (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can update salary structures"
        )
    
    structure = await service.update_salary_structure(structure_id, data)
    if not structure:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Salary structure not found")
    
    return structure

# ============ Payroll Processing Endpoints ============

@router.post("/payroll/generate-bulk", response_model=List[PayrollRecord], status_code=status.HTTP_201_CREATED)
async def generate_bulk_payroll(
    month: int,
    year: int,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Generate payroll for all employees with active salary structures (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can generate payroll"
        )
    
    try:
        payrolls = await service.generate_bulk_payroll(month, year, str(current_user["_id"]))
        return payrolls
    except ValueError as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Payroll generation error: {str(e)}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Unexpected error in payroll generation: {str(e)}", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Internal error: {str(e)}")

@router.post("/payroll", response_model=PayrollRecord, status_code=status.HTTP_201_CREATED)
async def generate_payroll(
    data: PayrollRecordCreate,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Generate payroll for an employee for a specific month (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can generate payroll"
        )
    
    try:
        payroll = await service.generate_payroll(data, str(current_user["_id"]))
        return payroll
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/payroll", response_model=List[PayrollRecord])
async def get_payroll_records(
    month: Optional[int] = None,
    year: Optional[int] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get payroll records with filters (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can view all payroll records"
        )
    
    records = await service.get_payroll_records(month, year, status, skip, limit)
    return records

@router.get("/payroll/{record_id}", response_model=PayrollRecord)
async def get_payroll_record(
    record_id: str,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get a specific payroll record"""
    record = await service.get_payroll_record(record_id)
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")
    
    # Allow HR or the employee themselves
    if current_user.get("role") != "hr" and str(current_user["_id"]) != record.employee_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    return record

@router.get("/employees/{employee_id}/payroll", response_model=List[PayrollRecord])
async def get_employee_payroll_records(
    employee_id: str,
    limit: int = 12,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get payroll records for an employee"""
    if current_user.get("role") != "hr" and str(current_user["_id"]) != employee_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    records = await service.get_employee_payroll_records(employee_id, limit)
    return records

@router.put("/payroll/{record_id}", response_model=PayrollRecord)
async def update_payroll_record(
    record_id: str,
    data: PayrollRecordUpdate,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Update payroll record (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can update payroll records"
        )
    
    record = await service.update_payroll_record(record_id, data)
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")
    
    return record

@router.delete("/payroll/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_payroll_record(
    record_id: str,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Delete payroll record (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can delete payroll records"
        )
    
    # Check if record exists
    record = await service.get_payroll_record(record_id)
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")
    
    # Delete the record
    deleted = await service.delete_payroll_record(record_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to delete payroll record")
    
    return None

@router.post("/payroll/{record_id}/approve", response_model=PayrollRecord)
async def approve_payroll(
    record_id: str,
    approval: PayrollApproval,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Approve or reject payroll (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can approve payroll"
        )
    
    record = await service.approve_payroll(record_id, approval, str(current_user["_id"]))
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")
    
    return record

@router.post("/payroll/{record_id}/payment", response_model=PayrollRecord)
async def process_payment(
    record_id: str,
    payment: PayrollPayment,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Process payment for payroll (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can process payments"
        )
    
    record = await service.process_payment(record_id, payment)
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")
    
    return record

# ============ Payslip Endpoints ============

@router.get("/payslips/{payslip_id}", response_model=Payslip)
async def get_payslip(
    payslip_id: str,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get a specific payslip"""
    payslip = await service.get_payslip(payslip_id)
    if not payslip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payslip not found")
    
    # Allow HR or the employee themselves
    if current_user.get("role") != "hr" and str(current_user["_id"]) != payslip.employee_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    return payslip

@router.get("/my-payslips", response_model=List[Payslip])
async def get_my_payslips(
    limit: int = 12,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user),
    db = Depends(get_database)
):
    """Get payslips for currently logged-in employee"""
    # Get user email from JWT
    user_email = current_user.get("sub")  # Email is stored in 'sub' field
    
    # Find employee by email
    employees_collection = db["employees"]
    employee = await employees_collection.find_one({"email": user_email})
    
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee record not found"
        )
    
    employee_id = str(employee["_id"])
    payslips = await service.get_employee_payslips(employee_id, limit)
    return payslips

@router.get("/employees/{employee_id}/payslips", response_model=List[Payslip])
async def get_employee_payslips(
    employee_id: str,
    limit: int = 12,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get payslips for an employee"""
    if current_user.get("role") != "hr" and str(current_user["_id"]) != employee_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    payslips = await service.get_employee_payslips(employee_id, limit)
    return payslips

# ============ Statutory Compliance Endpoints ============

@router.post("/statutory-compliance", response_model=StatutoryCompliance, status_code=status.HTTP_201_CREATED)
async def generate_statutory_compliance(
    month: int,
    year: int,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Generate statutory compliance report (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can generate statutory compliance"
        )
    
    compliance = await service.generate_statutory_compliance(month, year, str(current_user["_id"]))
    return compliance

@router.get("/statutory-compliance", response_model=List[StatutoryCompliance])
async def get_statutory_compliance(
    month: Optional[int] = None,
    year: Optional[int] = None,
    service: PayrollService = Depends(get_payroll_service),
    current_user: dict = Depends(get_current_user)
):
    """Get statutory compliance records (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can view statutory compliance"
        )
    
    records = await service.get_statutory_compliance(month, year)
    return records
