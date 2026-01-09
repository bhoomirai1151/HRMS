from pydantic import BaseModel, Field, GetJsonSchemaHandler
from pydantic.json_schema import JsonSchemaValue
from pydantic_core import core_schema
from typing import Optional, List, Any
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(
        cls,
        _source_type: Any,
        _handler: Any,
    ) -> core_schema.CoreSchema:
        return core_schema.json_or_python_schema(
            json_schema=core_schema.str_schema(),
            python_schema=core_schema.union_schema([
                core_schema.is_instance_schema(ObjectId),
                core_schema.chain_schema([
                    core_schema.str_schema(),
                    core_schema.no_info_plain_validator_function(cls.validate),
                ])
            ]),
            serialization=core_schema.plain_serializer_function_ser_schema(
                lambda x: str(x)
            ),
        )

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(
        cls, _core_schema: core_schema.CoreSchema, handler: GetJsonSchemaHandler
    ) -> JsonSchemaValue:
        return {"type": "string"}

# Salary Component Model
class SalaryComponent(BaseModel):
    component_name: str
    component_type: str  # "earning" or "deduction"
    amount: float
    is_percentage: bool = False
    percentage_of: Optional[str] = None  # Which component this percentage is based on
    is_statutory: bool = False

class SalaryStructure(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    employee_id: str
    basic_salary: float
    hra: float
    special_allowance: float
    transport_allowance: float
    medical_allowance: float
    other_allowances: float = 0
    provident_fund: float  # PF deduction
    professional_tax: float
    income_tax: float
    other_deductions: float = 0
    gross_salary: float
    total_deductions: float
    net_salary: float
    effective_from: datetime
    effective_to: Optional[datetime] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    created_by: Optional[str] = None  # HR user who created this structure

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}

class SalaryStructureCreate(BaseModel):
    employee_id: str
    basic_salary: float
    hra: float
    special_allowance: float
    transport_allowance: float = 0
    medical_allowance: float = 0
    other_allowances: float = 0
    provident_fund: float
    professional_tax: float = 0
    income_tax: float = 0
    other_deductions: float = 0
    effective_from: datetime

class SalaryStructureUpdate(BaseModel):
    basic_salary: Optional[float] = None
    hra: Optional[float] = None
    special_allowance: Optional[float] = None
    transport_allowance: Optional[float] = None
    medical_allowance: Optional[float] = None
    other_allowances: Optional[float] = None
    provident_fund: Optional[float] = None
    professional_tax: Optional[float] = None
    income_tax: Optional[float] = None
    other_deductions: Optional[float] = None
    effective_from: Optional[datetime] = None
    effective_to: Optional[datetime] = None
    is_active: Optional[bool] = None

# Payroll Record Model
class PayrollRecord(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    employee_id: str
    employee_name: str
    employee_email: str
    salary_structure_id: str
    month: int  # 1-12
    year: int
    days_in_month: int
    days_present: int
    days_absent: int
    days_on_leave: int
    paid_leaves: int
    unpaid_leaves: int
    overtime_hours: float = 0
    overtime_amount: float = 0
    
    # Earnings
    basic_salary: float
    hra: float
    special_allowance: float
    transport_allowance: float
    medical_allowance: float
    other_allowances: float
    gross_salary: float
    
    # Deductions
    provident_fund: float
    professional_tax: float
    income_tax: float
    leave_deductions: float
    other_deductions: float
    total_deductions: float
    
    # Final amounts
    net_salary: float
    payable_salary: float  # After attendance adjustments
    
    # Status
    status: str  # "draft", "pending", "approved", "paid", "rejected"
    payment_date: Optional[datetime] = None
    payment_method: Optional[str] = None  # "bank_transfer", "cash", "cheque"
    payment_reference: Optional[str] = None
    
    # Metadata
    generated_at: datetime = Field(default_factory=datetime.now)
    generated_by: str  # HR user who generated
    approved_at: Optional[datetime] = None
    approved_by: Optional[str] = None
    remarks: Optional[str] = None
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}

class PayrollRecordCreate(BaseModel):
    employee_id: str
    month: int
    year: int

class PayrollRecordUpdate(BaseModel):
    overtime_hours: Optional[float] = None
    overtime_amount: Optional[float] = None
    other_allowances: Optional[float] = None
    other_deductions: Optional[float] = None
    remarks: Optional[str] = None

class PayrollApproval(BaseModel):
    status: str  # "approved" or "rejected"
    remarks: Optional[str] = None

class PayrollPayment(BaseModel):
    payment_date: datetime
    payment_method: str
    payment_reference: str
    remarks: Optional[str] = None

# Payslip Model
class Payslip(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    payroll_record_id: str
    employee_id: str
    employee_name: str
    employee_email: str
    employee_designation: Optional[str] = None
    employee_department: Optional[str] = None
    month: int
    year: int
    payslip_number: str  # Unique identifier for payslip
    
    # Earnings breakdown
    earnings: List[dict]  # [{"name": "Basic Salary", "amount": 50000}, ...]
    
    # Deductions breakdown
    deductions: List[dict]  # [{"name": "PF", "amount": 1800}, ...]
    
    gross_salary: float
    total_deductions: float
    net_salary: float
    
    # Company details
    company_name: str = "BHOOMI'S HRMS"
    company_address: Optional[str] = None
    
    generated_at: datetime = Field(default_factory=datetime.now)
    generated_by: str
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}

# Statutory Compliance Model
class StatutoryCompliance(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    compliance_type: str  # "PF", "ESI", "PT", "TDS", "Gratuity"
    month: int
    year: int
    
    # PF Details
    pf_employee_contribution: float = 0
    pf_employer_contribution: float = 0
    pf_total: float = 0
    
    # ESI Details
    esi_employee_contribution: float = 0
    esi_employer_contribution: float = 0
    esi_total: float = 0
    
    # PT Details
    professional_tax_total: float = 0
    
    # TDS Details
    tds_deducted: float = 0
    
    # Other
    other_statutory_amount: float = 0
    
    total_amount: float
    due_date: datetime
    payment_date: Optional[datetime] = None
    payment_status: str  # "pending", "paid", "overdue"
    payment_reference: Optional[str] = None
    
    remarks: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    created_by: str
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}

class StatutoryComplianceCreate(BaseModel):
    compliance_type: str
    month: int
    year: int
    due_date: datetime

class StatutoryComplianceUpdate(BaseModel):
    payment_date: Optional[datetime] = None
    payment_status: Optional[str] = None
    payment_reference: Optional[str] = None
    remarks: Optional[str] = None
