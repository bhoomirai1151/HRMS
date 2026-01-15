"""
offboarding.py - Exit & Offboarding Routes

Endpoints for resignation, final settlement, and experience letter management.
"""

import logging
from fastapi import APIRouter, Depends, HTTPException, status
from app.database import get_database
from app.core.dependencies import get_current_hr, get_current_employee
from app.models.offboarding import (
    ResignationRequest,
    ResignationResponse,
    FinalSettlement,
    FinalSettlementResponse,
    ExperienceLetter,
    ExperienceLetterResponse,
    OffboardingSummary
)
from app.services.offboarding_service import OffboardingService
from app.utils.response import success_response
from bson import ObjectId

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/offboarding", tags=["Exit & Offboarding"])


# ==================== RESIGNATION ENDPOINTS ====================

@router.post("/resignation/submit", response_model=dict)
async def submit_resignation(
    resignation_data: ResignationRequest,
    db=Depends(get_database),
    current_employee=Depends(get_current_employee)
):
    """
    Submit employee resignation.
    
    Args:
        resignation_data: Resignation details
        db: Database instance
        current_employee: Current employee info
        
    Returns:
        dict: Created resignation record
    """
    try:
        service = OffboardingService(db)
        
        resignation_dict = resignation_data.model_dump()
        resignation_dict["employee_id"] = current_employee.get("_id", current_employee.get("id"))
        
        resignation = await service.submit_resignation(resignation_dict)
        
        return success_response(
            message="Resignation submitted successfully",
            data={
                "id": str(resignation["_id"]),
                "status": resignation["status"]
            }
        )
    except Exception as e:
        logger.error(f"Error submitting resignation: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/resignation/my-resignations", response_model=dict)
async def get_my_resignations(
    db=Depends(get_database),
    current_employee=Depends(get_current_employee)
):
    """
    Get current employee's resignations.
    
    Args:
        db: Database instance
        current_employee: Current employee info
        
    Returns:
        dict: List of resignations
    """
    try:
        employee_id = current_employee.get("_id", current_employee.get("id"))
        resignations_collection = db["resignations"]
        
        resignations = []
        async for resignation in resignations_collection.find({"employee_id": employee_id}):
            resignation["_id"] = str(resignation["_id"])
            resignations.append(resignation)
        
        return success_response(
            message="Resignations retrieved successfully",
            data=resignations
        )
    except Exception as e:
        logger.error(f"Error fetching resignations: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/resignations/all", response_model=dict)
async def get_all_resignations(
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Get all employee resignations (HR only).
    
    Args:
        db: Database instance
        current_hr: Current HR user (authentication check)
        
    Returns:
        dict: List of all resignations
    """
    try:
        resignations_collection = db["resignations"]
        
        resignations = []
        async for resignation in resignations_collection.find({}):
            resignation["_id"] = str(resignation["_id"])
            resignations.append(resignation)
        
        return success_response(
            message="All resignations retrieved successfully",
            data=resignations
        )
    except Exception as e:
        logger.error(f"Error fetching all resignations: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/resignation/{resignation_id}", response_model=dict)
async def get_resignation(
    resignation_id: str,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Get resignation details.
    
    Args:
        resignation_id: Resignation ID
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Resignation details
    """
    try:
        resignation = await db["resignations"].find_one({"_id": ObjectId(resignation_id)})
        
        if not resignation:
            raise HTTPException(status_code=404, detail="Resignation not found")
        
        resignation["_id"] = str(resignation["_id"])
        return success_response(
            message="Resignation retrieved successfully",
            data=resignation
        )
    except Exception as e:
        logger.error(f"Error fetching resignation: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/resignation/{resignation_id}/accept", response_model=dict)
async def accept_resignation(
    resignation_id: str,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Accept employee resignation.
    
    Args:
        resignation_id: Resignation ID
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Updated resignation
    """
    try:
        service = OffboardingService(db)
        hr_id = current_hr.get("_id", current_hr.get("id"))
        
        resignation = await service.accept_resignation(resignation_id, str(hr_id))
        resignation["_id"] = str(resignation["_id"])
        
        return success_response(
            data=resignation,
            message="Resignation accepted successfully"
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Error accepting resignation: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/resignation/{resignation_id}/reject", response_model=dict)
async def reject_resignation(
    resignation_id: str,
    reason: str,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Reject employee resignation.
    
    Args:
        resignation_id: Resignation ID
        reason: Rejection reason
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Updated resignation
    """
    try:
        service = OffboardingService(db)
        hr_id = current_hr.get("_id", current_hr.get("id"))
        
        resignation = await service.reject_resignation(resignation_id, str(hr_id), reason)
        resignation["_id"] = str(resignation["_id"])
        
        return success_response(
            data=resignation,
            message="Resignation rejected successfully"
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Error rejecting resignation: {e}")
        raise HTTPException(status_code=400, detail=str(e))


# ==================== FINAL SETTLEMENT ENDPOINTS ====================

@router.post("/settlement/calculate/{resignation_id}", response_model=dict)
async def calculate_settlement(
    resignation_id: str,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Calculate final settlement for resignation.
    
    Args:
        resignation_id: Resignation ID
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Settlement breakdown
    """
    try:
        service = OffboardingService(db)
        
        # Get resignation to find employee_id
        resignation = await db["resignations"].find_one({"_id": ObjectId(resignation_id)})
        if not resignation:
            raise HTTPException(status_code=404, detail="Resignation not found")
        
        employee_id = resignation["employee_id"]
        breakdown = await service.calculate_final_settlement(employee_id, resignation_id)
        
        return success_response(
            message="Settlement breakdown calculated successfully",
            data=breakdown
        )
    except Exception as e:
        logger.error(f"Error calculating settlement: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/settlement/create", response_model=dict)
async def create_settlement(
    settlement_data: FinalSettlement,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Create final settlement record.
    
    Args:
        settlement_data: Settlement details
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Created settlement record
    """
    try:
        service = OffboardingService(db)
        
        settlement_dict = settlement_data.model_dump()
        settlement = await service.create_final_settlement(settlement_dict)
        
        return success_response(
            data={
                "id": str(settlement["_id"]),
                "status": settlement["status"],
                "net_amount": settlement["net_amount"],
                "message": "Final settlement created successfully"
            }
        )
    except Exception as e:
        logger.error(f"Error creating settlement: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/settlement/{settlement_id}/approve", response_model=dict)
async def approve_settlement(
    settlement_id: str,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Approve final settlement.
    
    Args:
        settlement_id: Settlement ID
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Updated settlement
    """
    try:
        service = OffboardingService(db)
        hr_id = current_hr.get("_id", current_hr.get("id"))
        
        settlement = await service.approve_settlement(settlement_id, str(hr_id))
        settlement["_id"] = str(settlement["_id"])
        
        return success_response(
            data=settlement,
            message="Settlement approved successfully"
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Error approving settlement: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/settlement/{settlement_id}/mark-paid", response_model=dict)
async def mark_settlement_paid(
    settlement_id: str,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Mark settlement as paid.
    
    Args:
        settlement_id: Settlement ID
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Updated settlement
    """
    try:
        service = OffboardingService(db)
        
        settlement = await service.mark_settlement_paid(settlement_id)
        settlement["_id"] = str(settlement["_id"])
        
        return success_response(
            data=settlement,
            message="Settlement marked as paid successfully"
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Error marking settlement as paid: {e}")
        raise HTTPException(status_code=400, detail=str(e))


# ==================== EXPERIENCE LETTER ENDPOINTS ====================

@router.post("/experience-letter/generate", response_model=dict)
async def generate_experience_letter(
    letter_data: ExperienceLetter,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Generate experience letter.
    
    Args:
        letter_data: Experience letter details
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Created experience letter
    """
    try:
        service = OffboardingService(db)
        hr_id = current_hr.get("_id", current_hr.get("id"))
        
        letter_dict = letter_data.model_dump()
        letter = await service.generate_experience_letter(letter_dict, str(hr_id))
        
        return success_response(
            data={
                "id": str(letter["_id"]),
                "employee_id": letter["employee_id"],
                "message": "Experience letter generated successfully"
            }
        )
    except Exception as e:
        logger.error(f"Error generating experience letter: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/experience-letter/{letter_id}", response_model=dict)
async def get_experience_letter(
    letter_id: str,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Get experience letter details.
    
    Args:
        letter_id: Letter ID
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Experience letter details
    """
    try:
        letter = await db["experience_letters"].find_one({"_id": ObjectId(letter_id)})
        
        if not letter:
            raise HTTPException(status_code=404, detail="Experience letter not found")
        
        letter["_id"] = str(letter["_id"])
        return success_response(
            message="Experience letter retrieved successfully",
            data=letter
        )
    except Exception as e:
        logger.error(f"Error fetching experience letter: {e}")
        raise HTTPException(status_code=400, detail=str(e))


# ==================== OFFBOARDING CHECKLIST ENDPOINTS ====================

@router.get("/checklist/{employee_id}", response_model=dict)
async def get_offboarding_checklist(
    employee_id: str,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Get offboarding checklist for employee.
    
    Args:
        employee_id: Employee ID
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Offboarding checklist
    """
    try:
        # Get latest resignation
        resignation = await db["resignations"].find_one(
            {"employee_id": employee_id},
            sort=[("submitted_at", -1)]
        )
        
        if not resignation:
            raise HTTPException(status_code=404, detail="No resignation found")
        
        checklist = await db["offboarding_checklists"].find_one(
            {"resignation_id": str(resignation["_id"])}
        )
        
        if not checklist:
            raise HTTPException(status_code=404, detail="Checklist not found")
        
        checklist["_id"] = str(checklist["_id"])
        checklist["resignation_id"] = str(checklist["resignation_id"])
        return success_response(
            message="Checklist retrieved successfully",
            data=checklist
        )
    except Exception as e:
        logger.error(f"Error fetching checklist: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/checklist/{checklist_id}/update-task", response_model=dict)
async def update_checklist_task(
    checklist_id: str,
    task_id: str,
    completed: bool,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Update checklist task status.
    
    Args:
        checklist_id: Checklist ID
        task_id: Task ID
        completed: Task completion status
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Updated checklist
    """
    try:
        service = OffboardingService(db)
        
        checklist = await service.update_checklist_task(checklist_id, task_id, completed)
        checklist["_id"] = str(checklist["_id"])
        checklist["resignation_id"] = str(checklist["resignation_id"])
        
        return success_response(
            data=checklist,
            message="Checklist task updated successfully"
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating checklist task: {e}")
        raise HTTPException(status_code=400, detail=str(e))


# ==================== OFFBOARDING SUMMARY ====================

@router.get("/summary/{employee_id}", response_model=dict)
async def get_offboarding_summary(
    employee_id: str,
    db=Depends(get_database),
    current_hr=Depends(get_current_hr)
):
    """
    Get complete offboarding summary for employee.
    
    Args:
        employee_id: Employee ID
        db: Database instance
        current_hr: Current HR user
        
    Returns:
        dict: Offboarding summary
    """
    try:
        service = OffboardingService(db)
        
        summary = await service.get_offboarding_summary(employee_id)
        
        # Convert ObjectIds to strings
        if summary.get("resignation"):
            summary["resignation"]["_id"] = str(summary["resignation"]["_id"])
        if summary.get("final_settlement"):
            summary["final_settlement"]["_id"] = str(summary["final_settlement"]["_id"])
        if summary.get("experience_letter"):
            summary["experience_letter"]["_id"] = str(summary["experience_letter"]["_id"])
        if summary.get("checklist"):
            summary["checklist"]["_id"] = str(summary["checklist"]["_id"])
        
        return success_response(
            message="Offboarding summary retrieved successfully",
            data=summary
        )
    except Exception as e:
        logger.error(f"Error fetching offboarding summary: {e}")
        raise HTTPException(status_code=400, detail=str(e))
