from fastapi import APIRouter, Depends, HTTPException, status as http_status
from typing import List, Optional
from app.core.dependencies import get_current_user
from app.services.performance_service import PerformanceService
from app.database import get_database
from app.models.performance import (
    Goal, GoalCreate, GoalUpdate,
    Appraisal, AppraisalCreate, AppraisalUpdate,
    ManagerReview, ManagerReviewCreate, ManagerReviewUpdate
)

router = APIRouter(prefix="/api/performance", tags=["Performance Management"])

async def get_performance_service(db = Depends(get_database)):
    return PerformanceService(db)

# ============ Goal Endpoints ============

@router.post("/goals", response_model=Goal, status_code=http_status.HTTP_201_CREATED)
async def create_goal(
    data: GoalCreate,
    current_user: dict = Depends(get_current_user),
    service: PerformanceService = Depends(get_performance_service)
):
    """Create a new goal (HR or employee for self-goals)"""
    try:
        print(f"=== CREATE GOAL DEBUG ===")
        print(f"Data received: {data.dict()}")
        print(f"Current user: {current_user}")
        
        user_id = str(current_user.get("_id", ""))
        
        # HR can create goals for anyone
        if current_user.get("role") == "hr":
            goal = await service.create_goal(data, user_id)
            return goal
        
        # Employees can only create goals for themselves
        if current_user.get("role") == "employee":
            if user_id != data.employee_id:
                raise HTTPException(
                    status_code=http_status.HTTP_403_FORBIDDEN,
                    detail="Employees can only create goals for themselves"
                )
            
            goal = await service.create_goal(data, user_id)
            return goal
        
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    except ValueError as e:
        print(f"ValueError: {str(e)}")
        raise HTTPException(status_code=http_status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        print(f"Exception in create_goal: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=http_status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/goals", response_model=List[Goal])
async def get_all_goals(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Get all goals (HR only)"""
    print(f"=== GET ALL GOALS DEBUG ===")
    print(f"Status param: {status}")
    print(f"Priority param: {priority}")
    print(f"Current user: {current_user}")
    
    try:
        if current_user.get("role") != "hr":
            raise HTTPException(
                status_code=http_status.HTTP_403_FORBIDDEN,
                detail="Only HR can view all goals"
            )
        
        goals = await service.get_all_goals(status, priority, skip, limit)
        print(f"Retrieved {len(goals)} goals")
        return goals
    except HTTPException:
        raise
    except Exception as e:
        print(f"Exception in get_all_goals: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=http_status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/goals/{goal_id}", response_model=Goal)
async def get_goal(
    goal_id: str,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Get a specific goal"""
    goal = await service.get_goal(goal_id)
    if not goal:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Goal not found")
    
    return goal

@router.get("/employees/{employee_id}/goals", response_model=List[Goal])
async def get_employee_goals(
    employee_id: str,
    limit: int = 50,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Get goals for an employee"""
    print(f"=== GET EMPLOYEE GOALS DEBUG ===")
    print(f"Employee ID: {employee_id}")
    print(f"Current user: {current_user}")
    
    try:
        user_id = str(current_user.get("_id", ""))
        
        if current_user.get("role") != "hr" and user_id != employee_id:
            raise HTTPException(
                status_code=http_status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. User ID: {user_id}, Employee ID: {employee_id}, Role: {current_user.get('role')}"
            )
        
        goals = await service.get_employee_goals(employee_id, limit)
        print(f"Retrieved {len(goals)} goals for employee {employee_id}")
        return goals
    except HTTPException:
        raise
    except Exception as e:
        print(f"Exception in get_employee_goals: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=http_status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.put("/goals/{goal_id}", response_model=Goal)
async def update_goal(
    goal_id: str,
    data: GoalUpdate,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Update goal (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Only HR can update goals"
        )
    
    goal = await service.update_goal(goal_id, data)
    if not goal:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Goal not found")
    
    return goal

@router.delete("/goals/{goal_id}", status_code=http_status.HTTP_204_NO_CONTENT)
async def delete_goal(
    goal_id: str,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Delete goal (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Only HR can delete goals"
        )
    
    deleted = await service.delete_goal(goal_id)
    if not deleted:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Goal not found")
    
    return None

# ============ Appraisal Endpoints ============

@router.post("/appraisals", response_model=Appraisal, status_code=http_status.HTTP_201_CREATED)
async def create_appraisal(
    data: AppraisalCreate,
    current_user: dict = Depends(get_current_user),
    service: PerformanceService = Depends(get_performance_service)
):
    """Create a new appraisal (HR or employee for self-appraisal)"""
    # HR can create any appraisal
    if current_user.get("role") == "hr":
        try:
            appraisal = await service.create_appraisal(data, str(current_user["_id"]))
            return appraisal
        except ValueError as e:
            raise HTTPException(status_code=http_status.HTTP_400_BAD_REQUEST, detail=str(e))
    
    # Employees can only create self-appraisals for themselves
    if current_user.get("role") == "employee":
        user_id = str(current_user.get("_id", ""))
        if user_id != data.employee_id:
            raise HTTPException(
                status_code=http_status.HTTP_403_FORBIDDEN,
                detail=f"Employees can only create self-appraisals for themselves. User ID: {user_id}, Employee ID: {data.employee_id}"
            )
        
        # Force review_type to self_appraisal for employee submissions
        data.review_type = "self_appraisal"
        
        try:
            appraisal = await service.create_appraisal(data, str(current_user["_id"]))
            return appraisal
        except ValueError as e:
            raise HTTPException(status_code=http_status.HTTP_400_BAD_REQUEST, detail=str(e))
    
    raise HTTPException(
        status_code=http_status.HTTP_403_FORBIDDEN,
        detail="Access denied"
    )

@router.get("/appraisals", response_model=List[Appraisal])
async def get_all_appraisals(
    status: Optional[str] = None,
    review_type: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Get all appraisals (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Only HR can view all appraisals"
        )
    
    appraisals = await service.get_all_appraisals(status, review_type, skip, limit)
    return appraisals

@router.get("/appraisals/{appraisal_id}", response_model=Appraisal)
async def get_appraisal(
    appraisal_id: str,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Get a specific appraisal"""
    appraisal = await service.get_appraisal(appraisal_id)
    if not appraisal:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Appraisal not found")
    
    return appraisal

@router.get("/employees/{employee_id}/appraisals", response_model=List[Appraisal])
async def get_employee_appraisals(
    employee_id: str,
    limit: int = 20,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Get appraisals for an employee"""
    user_id = str(current_user.get("_id", ""))
    if current_user.get("role") != "hr" and user_id != employee_id:
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail=f"Access denied. User ID: {user_id}, Employee ID: {employee_id}"
        )
    
    appraisals = await service.get_employee_appraisals(employee_id, limit)
    return appraisals

@router.put("/appraisals/{appraisal_id}", response_model=Appraisal)
async def update_appraisal(
    appraisal_id: str,
    data: AppraisalUpdate,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Update appraisal (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Only HR can update appraisals"
        )
    
    appraisal = await service.update_appraisal(appraisal_id, data)
    if not appraisal:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Appraisal not found")
    
    return appraisal

@router.delete("/appraisals/{appraisal_id}", status_code=http_status.HTTP_204_NO_CONTENT)
async def delete_appraisal(
    appraisal_id: str,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Delete appraisal (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Only HR can delete appraisals"
        )
    
    deleted = await service.delete_appraisal(appraisal_id)
    if not deleted:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Appraisal not found")
    
    return None

# ============ Manager Review Endpoints ============

@router.post("/manager-reviews", response_model=ManagerReview, status_code=http_status.HTTP_201_CREATED)
async def create_manager_review(
    data: ManagerReviewCreate,
    current_user: dict = Depends(get_current_user),
    service: PerformanceService = Depends(get_performance_service)
):
    """Create a new manager review (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Only HR can create manager reviews"
        )
    
    try:
        manager_name = current_user.get("name", "HR Manager")
        review = await service.create_manager_review(data, str(current_user["_id"]), manager_name)
        return review
    except ValueError as e:
        raise HTTPException(status_code=http_status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/manager-reviews", response_model=List[ManagerReview])
async def get_all_manager_reviews(
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Get all manager reviews (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Only HR can view all manager reviews"
        )
    
    reviews = await service.get_all_manager_reviews(status, skip, limit)
    return reviews

@router.get("/manager-reviews/{review_id}", response_model=ManagerReview)
async def get_manager_review(
    review_id: str,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Get a specific manager review"""
    review = await service.get_manager_review(review_id)
    if not review:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Manager review not found")
    
    return review

@router.get("/employees/{employee_id}/manager-reviews", response_model=List[ManagerReview])
async def get_employee_manager_reviews(
    employee_id: str,
    limit: int = 20,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Get manager reviews for an employee"""
    user_id = str(current_user.get("_id", ""))
    if current_user.get("role") != "hr" and user_id != employee_id:
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail=f"Access denied. User ID: {user_id}, Employee ID: {employee_id}"
        )
    
    reviews = await service.get_employee_manager_reviews(employee_id, limit)
    return reviews

@router.put("/manager-reviews/{review_id}", response_model=ManagerReview)
async def update_manager_review(
    review_id: str,
    data: ManagerReviewUpdate,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Update manager review (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Only HR can update manager reviews"
        )
    
    review = await service.update_manager_review(review_id, data)
    if not review:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Manager review not found")
    
    return review

@router.delete("/manager-reviews/{review_id}", status_code=http_status.HTTP_204_NO_CONTENT)
async def delete_manager_review(
    review_id: str,
    service: PerformanceService = Depends(get_performance_service),
    current_user: dict = Depends(get_current_user)
):
    """Delete manager review (HR only)"""
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=http_status.HTTP_403_FORBIDDEN,
            detail="Only HR can delete manager reviews"
        )
    
    deleted = await service.delete_manager_review(review_id)
    if not deleted:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Manager review not found")
    
    return None



