from datetime import datetime
from typing import Optional, List
from bson import ObjectId
from app.models.performance import (
    Goal, GoalCreate, GoalUpdate,
    Appraisal, AppraisalCreate, AppraisalUpdate,
    ManagerReview, ManagerReviewCreate, ManagerReviewUpdate
)

class PerformanceService:
    def __init__(self, db):
        self.db = db
        self.goals = db["goals"]
        self.appraisals = db["appraisals"]
        self.manager_reviews = db["manager_reviews"]
        self.employees = db["employees"]
    
    # ============ Goal Management ============
    
    async def create_goal(self, data: GoalCreate, created_by: str) -> Goal:
        """Create a new goal for an employee"""
        # Get employee details
        employee = await self.employees.find_one({"_id": ObjectId(data.employee_id)})
        if not employee:
            raise ValueError("Employee not found")
        
        goal_data = data.dict()
        goal_data.update({
            "employee_name": employee.get("full_name", ""),
            "employee_email": employee.get("email", ""),
            "status": "not_started",
            "progress": 0.0,
            "created_by": created_by,
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        })
        
        result = await self.goals.insert_one(goal_data)
        goal_data["_id"] = result.inserted_id
        
        return Goal(**goal_data)
    
    async def get_goal(self, goal_id: str) -> Optional[Goal]:
        """Get goal by ID"""
        goal = await self.goals.find_one({"_id": ObjectId(goal_id)})
        return Goal(**goal) if goal else None
    
    async def get_all_goals(
        self, status: Optional[str] = None, priority: Optional[str] = None,
        skip: int = 0, limit: int = 100
    ) -> List[Goal]:
        """Get all goals with filters"""
        query = {}
        if status:
            query["status"] = status
        if priority:
            query["priority"] = priority
        
        cursor = self.goals.find(query).sort("created_at", -1).skip(skip).limit(limit)
        goals = await cursor.to_list(length=limit)
        return [Goal(**g) for g in goals]
    
    async def get_employee_goals(self, employee_id: str, limit: int = 50) -> List[Goal]:
        """Get goals for an employee"""
        cursor = self.goals.find({"employee_id": employee_id}).sort("created_at", -1).limit(limit)
        goals = await cursor.to_list(length=limit)
        return [Goal(**g) for g in goals]
    
    async def update_goal(self, goal_id: str, data: GoalUpdate) -> Optional[Goal]:
        """Update goal"""
        update_data = {k: v for k, v in data.dict().items() if v is not None}
        
        if update_data:
            update_data["updated_at"] = datetime.now()
            
            # If status is completed, set completed_at
            if update_data.get("status") == "completed" and "completed_at" not in update_data:
                update_data["completed_at"] = datetime.now()
            
            await self.goals.update_one(
                {"_id": ObjectId(goal_id)},
                {"$set": update_data}
            )
        
        return await self.get_goal(goal_id)
    
    async def delete_goal(self, goal_id: str) -> bool:
        """Delete goal"""
        result = await self.goals.delete_one({"_id": ObjectId(goal_id)})
        return result.deleted_count > 0
    
    # ============ Appraisal Management ============
    
    async def create_appraisal(self, data: AppraisalCreate, created_by: str) -> Appraisal:
        """Create a new appraisal"""
        # Get employee details
        employee = await self.employees.find_one({"_id": ObjectId(data.employee_id)})
        if not employee:
            raise ValueError("Employee not found")
        
        # Get employee's goals to calculate achievement
        goals = await self.get_employee_goals(data.employee_id)
        completed_goals = [g for g in goals if g.status == "completed"]
        
        appraisal_data = data.dict()
        appraisal_data.update({
            "employee_name": employee.get("full_name", ""),
            "employee_email": employee.get("email", ""),
            "employee_designation": employee.get("designation", ""),
            "employee_department": employee.get("department", ""),
            "goals_completed": len(completed_goals),
            "goals_total": len(goals),
            "goals_achievement_percentage": (len(completed_goals) / len(goals) * 100) if goals else 0,
            "status": "draft",
            "created_by": created_by,
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        })
        
        result = await self.appraisals.insert_one(appraisal_data)
        appraisal_data["_id"] = result.inserted_id
        
        return Appraisal(**appraisal_data)
    
    async def get_appraisal(self, appraisal_id: str) -> Optional[Appraisal]:
        """Get appraisal by ID"""
        appraisal = await self.appraisals.find_one({"_id": ObjectId(appraisal_id)})
        return Appraisal(**appraisal) if appraisal else None
    
    async def get_all_appraisals(
        self, status: Optional[str] = None, review_type: Optional[str] = None,
        skip: int = 0, limit: int = 100
    ) -> List[Appraisal]:
        """Get all appraisals with filters"""
        query = {}
        if status:
            query["status"] = status
        if review_type:
            query["review_type"] = review_type
        
        cursor = self.appraisals.find(query).sort("created_at", -1).skip(skip).limit(limit)
        appraisals = await cursor.to_list(length=limit)
        return [Appraisal(**a) for a in appraisals]
    
    async def get_employee_appraisals(self, employee_id: str, limit: int = 20) -> List[Appraisal]:
        """Get appraisals for an employee"""
        cursor = self.appraisals.find({"employee_id": employee_id}).sort("review_date", -1).limit(limit)
        appraisals = await cursor.to_list(length=limit)
        return [Appraisal(**a) for a in appraisals]
    
    async def update_appraisal(self, appraisal_id: str, data: AppraisalUpdate) -> Optional[Appraisal]:
        """Update appraisal"""
        update_data = {k: v for k, v in data.dict().items() if v is not None}
        
        if update_data:
            update_data["updated_at"] = datetime.now()
            
            # Calculate overall rating from individual ratings
            ratings = []
            for field in ["technical_skills", "communication", "teamwork", "leadership", "problem_solving", "attendance"]:
                if field in update_data and update_data[field] is not None:
                    ratings.append(update_data[field])
            
            if ratings:
                update_data["overall_rating"] = sum(ratings) / len(ratings)
            
            # If status is completed, set reviewed_at
            if update_data.get("status") == "completed" and "reviewed_at" not in update_data:
                update_data["reviewed_at"] = datetime.now()
            
            await self.appraisals.update_one(
                {"_id": ObjectId(appraisal_id)},
                {"$set": update_data}
            )
        
        return await self.get_appraisal(appraisal_id)
    
    async def delete_appraisal(self, appraisal_id: str) -> bool:
        """Delete appraisal"""
        result = await self.appraisals.delete_one({"_id": ObjectId(appraisal_id)})
        return result.deleted_count > 0
    
    # ============ Manager Review Management ============
    
    async def create_manager_review(
        self, data: ManagerReviewCreate, manager_id: str, manager_name: str
    ) -> ManagerReview:
        """Create a new manager review"""
        # Get employee details
        employee = await self.employees.find_one({"_id": ObjectId(data.employee_id)})
        if not employee:
            raise ValueError("Employee not found")
        
        review_data = data.dict()
        review_data.update({
            "employee_name": employee.get("full_name", ""),
            "employee_email": employee.get("email", ""),
            "manager_id": manager_id,
            "manager_name": manager_name,
            "status": "draft",
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        })
        
        result = await self.manager_reviews.insert_one(review_data)
        review_data["_id"] = result.inserted_id
        
        return ManagerReview(**review_data)
    
    async def get_manager_review(self, review_id: str) -> Optional[ManagerReview]:
        """Get manager review by ID"""
        review = await self.manager_reviews.find_one({"_id": ObjectId(review_id)})
        return ManagerReview(**review) if review else None
    
    async def get_all_manager_reviews(
        self, status: Optional[str] = None, skip: int = 0, limit: int = 100
    ) -> List[ManagerReview]:
        """Get all manager reviews with filters"""
        query = {}
        if status:
            query["status"] = status
        
        cursor = self.manager_reviews.find(query).sort("created_at", -1).skip(skip).limit(limit)
        reviews = await cursor.to_list(length=limit)
        return [ManagerReview(**r) for r in reviews]
    
    async def get_employee_manager_reviews(self, employee_id: str, limit: int = 20) -> List[ManagerReview]:
        """Get manager reviews for an employee"""
        cursor = self.manager_reviews.find({"employee_id": employee_id}).sort("review_date", -1).limit(limit)
        reviews = await cursor.to_list(length=limit)
        return [ManagerReview(**r) for r in reviews]
    
    async def update_manager_review(self, review_id: str, data: ManagerReviewUpdate) -> Optional[ManagerReview]:
        """Update manager review"""
        update_data = {k: v for k, v in data.dict().items() if v is not None}
        
        if update_data:
            update_data["updated_at"] = datetime.now()
            
            # Calculate overall performance from individual metrics
            metrics = []
            for field in ["work_quality", "productivity", "initiative", "reliability", "adaptability", 
                         "professionalism", "collaboration", "time_management"]:
                if field in update_data and update_data[field] is not None:
                    metrics.append(update_data[field])
            
            if metrics:
                update_data["overall_performance"] = sum(metrics) / len(metrics)
            
            await self.manager_reviews.update_one(
                {"_id": ObjectId(review_id)},
                {"$set": update_data}
            )
        
        return await self.get_manager_review(review_id)
    
    async def delete_manager_review(self, review_id: str) -> bool:
        """Delete manager review"""
        result = await self.manager_reviews.delete_one({"_id": ObjectId(review_id)})
        return result.deleted_count > 0
