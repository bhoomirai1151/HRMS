from pydantic import BaseModel, Field, field_validator
from pydantic_core import core_schema
from typing import Optional, List, Any
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(cls, source_type: Any, handler):
        return core_schema.union_schema([
            core_schema.is_instance_schema(ObjectId),
            core_schema.chain_schema([
                core_schema.str_schema(),
                core_schema.no_info_plain_validator_function(cls.validate),
            ])
        ], serialization=core_schema.plain_serializer_function_ser_schema(str))

    @classmethod
    def validate(cls, v):
        if isinstance(v, ObjectId):
            return v
        if isinstance(v, str) and ObjectId.is_valid(v):
            return ObjectId(v)
        raise ValueError("Invalid ObjectId")


# Goal Models
class GoalCreate(BaseModel):
    employee_id: str
    title: str
    description: str
    category: str  # "individual", "team", "company"
    priority: str  # "low", "medium", "high", "critical"
    start_date: datetime
    due_date: datetime
    kpis: Optional[List[str]] = []  # List of KPI descriptions
    status: Optional[str] = "not_started"
    progress: Optional[float] = 0.0
    
class Goal(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    employee_id: str
    employee_name: str
    employee_email: str
    title: str
    description: str
    category: str
    priority: str
    status: str = "not_started"  # "not_started", "in_progress", "completed", "cancelled"
    progress: float = 0.0  # 0-100
    start_date: datetime
    due_date: datetime
    kpis: List[str] = []  # List of KPI descriptions
    created_by: str
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    completed_at: Optional[datetime] = None
    notes: Optional[str] = None
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}

class GoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    progress: Optional[float] = None
    due_date: Optional[datetime] = None
    kpis: Optional[List[dict]] = None
    notes: Optional[str] = None


# Appraisal Models
class AppraisalCreate(BaseModel):
    employee_id: str
    appraisal_period: str  # "Q1 2026", "Annual 2025", etc.
    review_type: str  # "quarterly", "half_yearly", "annual", "probation"
    review_date: datetime
    
class Appraisal(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    employee_id: str
    employee_name: str
    employee_email: str
    employee_designation: Optional[str] = None
    employee_department: Optional[str] = None
    appraisal_period: str
    review_type: str
    review_date: datetime
    
    # Performance Ratings (1-5 scale)
    technical_skills: Optional[float] = None
    communication: Optional[float] = None
    teamwork: Optional[float] = None
    leadership: Optional[float] = None
    problem_solving: Optional[float] = None
    attendance: Optional[float] = None
    overall_rating: Optional[float] = None
    
    # Goals Achievement
    goals_completed: int = 0
    goals_total: int = 0
    goals_achievement_percentage: float = 0.0
    
    # Feedback
    strengths: Optional[str] = None
    areas_of_improvement: Optional[str] = None
    achievements: Optional[str] = None
    challenges: Optional[str] = None
    future_goals: Optional[str] = None
    manager_comments: Optional[str] = None
    comments: Optional[str] = None  # General comments (employee or reviewer)
    
    # Recommendations
    promotion_recommended: bool = False
    salary_increment_percentage: Optional[float] = None
    training_recommendations: Optional[List[str]] = None
    
    status: str = "draft"  # "draft", "submitted", "under_review", "completed"
    
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_by: str
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}

class AppraisalUpdate(BaseModel):
    appraisal_period: Optional[str] = None
    review_type: Optional[str] = None
    review_date: Optional[datetime] = None
    technical_skills: Optional[float] = None
    communication: Optional[float] = None
    teamwork: Optional[float] = None
    leadership: Optional[float] = None
    problem_solving: Optional[float] = None
    attendance: Optional[float] = None
    overall_rating: Optional[float] = None
    strengths: Optional[str] = None
    areas_of_improvement: Optional[str] = None
    achievements: Optional[str] = None
    challenges: Optional[str] = None
    future_goals: Optional[str] = None
    manager_comments: Optional[str] = None
    comments: Optional[str] = None
    promotion_recommended: Optional[bool] = None
    salary_increment_percentage: Optional[float] = None
    training_recommendations: Optional[List[str]] = None
    status: Optional[str] = None


# Manager Review Models
class ManagerReviewCreate(BaseModel):
    employee_id: str
    review_period: str
    review_date: datetime
    
class ManagerReview(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    employee_id: str
    employee_name: str
    employee_email: str
    review_period: str
    review_date: datetime
    
    # Performance Metrics
    work_quality: Optional[float] = None  # 1-5 scale
    productivity: Optional[float] = None
    initiative: Optional[float] = None
    reliability: Optional[float] = None
    adaptability: Optional[float] = None
    
    # Behavioral Metrics
    professionalism: Optional[float] = None
    collaboration: Optional[float] = None
    time_management: Optional[float] = None
    
    # Overall
    overall_performance: Optional[float] = None
    
    # Feedback
    positive_feedback: Optional[str] = None
    constructive_feedback: Optional[str] = None
    action_items: Optional[List[str]] = None
    
    # Follow-up
    next_review_date: Optional[datetime] = None
    improvement_plan_required: bool = False
    
    status: str = "draft"  # "draft", "submitted", "acknowledged"
    
    manager_id: str
    manager_name: str
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}

class ManagerReviewUpdate(BaseModel):
    review_period: Optional[str] = None
    review_date: Optional[datetime] = None
    work_quality: Optional[float] = None
    productivity: Optional[float] = None
    initiative: Optional[float] = None
    reliability: Optional[float] = None
    adaptability: Optional[float] = None
    professionalism: Optional[float] = None
    collaboration: Optional[float] = None
    time_management: Optional[float] = None
    overall_performance: Optional[float] = None
    positive_feedback: Optional[str] = None
    constructive_feedback: Optional[str] = None
    action_items: Optional[List[str]] = None
    next_review_date: Optional[datetime] = None
    improvement_plan_required: Optional[bool] = None
    status: Optional[str] = None
