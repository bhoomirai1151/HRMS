from datetime import datetime, timedelta
from typing import Optional, List, Dict
from bson import ObjectId
from app.models.payroll import (
    SalaryStructure, SalaryStructureCreate, SalaryStructureUpdate,
    PayrollRecord, PayrollRecordCreate, PayrollRecordUpdate,
    PayrollApproval, PayrollPayment, Payslip, StatutoryCompliance
)
import calendar

class PayrollService:
    def __init__(self, db):
        self.db = db
        self.salary_structures = db["salary_structures"]
        self.payroll_records = db["payroll_records"]
        self.payslips = db["payslips"]
        self.statutory_compliance = db["statutory_compliance"]
        self.employees = db["employees"]
        self.attendance = db["attendance"]
    
    # ============ Salary Structure Methods ============
    
    def calculate_salary_structure(self, data: SalaryStructureCreate) -> Dict:
        """Calculate gross, deductions, and net salary"""
        # Calculate gross salary
        gross_salary = (
            data.basic_salary +
            data.hra +
            data.special_allowance +
            data.transport_allowance +
            data.medical_allowance +
            data.other_allowances
        )
        
        # Calculate total deductions
        total_deductions = (
            data.provident_fund +
            data.professional_tax +
            data.income_tax +
            data.other_deductions
        )
        
        # Calculate net salary
        net_salary = gross_salary - total_deductions
        
        return {
            "gross_salary": gross_salary,
            "total_deductions": total_deductions,
            "net_salary": net_salary
        }
    
    async def create_salary_structure(
        self, data: SalaryStructureCreate, created_by: str
    ) -> SalaryStructure:
        """Create a new salary structure for an employee"""
        # Deactivate previous salary structures
        await self.salary_structures.update_many(
            {"employee_id": data.employee_id, "is_active": True},
            {"$set": {"is_active": False, "effective_to": datetime.now()}}
        )
        
        # Calculate values
        calculations = self.calculate_salary_structure(data)
        
        # Create new structure
        structure_data = data.dict()
        structure_data.update({
            **calculations,
            "is_active": True,
            "created_at": datetime.now(),
            "updated_at": datetime.now(),
            "created_by": created_by
        })
        
        result = await self.salary_structures.insert_one(structure_data)
        structure_data["_id"] = result.inserted_id
        
        return SalaryStructure(**structure_data)
    
    async def get_salary_structure(self, structure_id: str) -> Optional[SalaryStructure]:
        """Get salary structure by ID"""
        structure = await self.salary_structures.find_one({"_id": ObjectId(structure_id)})
        return SalaryStructure(**structure) if structure else None
    
    async def get_active_salary_structure(self, employee_id: str) -> Optional[SalaryStructure]:
        """Get active salary structure for an employee"""
        structure = await self.salary_structures.find_one({
            "employee_id": employee_id,
            "is_active": True
        })
        return SalaryStructure(**structure) if structure else None
    
    async def get_all_salary_structures(self, skip: int = 0, limit: int = 100) -> List[SalaryStructure]:
        """Get all salary structures with pagination"""
        cursor = self.salary_structures.find().skip(skip).limit(limit)
        structures = await cursor.to_list(length=limit)
        return [SalaryStructure(**s) for s in structures]
    
    async def get_employee_salary_structures(self, employee_id: str) -> List[SalaryStructure]:
        """Get all salary structures for an employee"""
        cursor = self.salary_structures.find({"employee_id": employee_id}).sort("effective_from", -1)
        structures = await cursor.to_list(length=None)
        return [SalaryStructure(**s) for s in structures]
    
    async def update_salary_structure(
        self, structure_id: str, data: SalaryStructureUpdate
    ) -> Optional[SalaryStructure]:
        """Update a salary structure"""
        update_data = {k: v for k, v in data.dict().items() if v is not None}
        
        if update_data:
            # Recalculate if salary components changed
            if any(key in update_data for key in [
                "basic_salary", "hra", "special_allowance", "transport_allowance",
                "medical_allowance", "other_allowances", "provident_fund",
                "professional_tax", "income_tax", "other_deductions"
            ]):
                # Get existing structure
                existing = await self.salary_structures.find_one({"_id": ObjectId(structure_id)})
                if existing:
                    # Merge with updates
                    for key, value in update_data.items():
                        existing[key] = value
                    
                    # Recalculate
                    gross_salary = (
                        existing.get("basic_salary", 0) +
                        existing.get("hra", 0) +
                        existing.get("special_allowance", 0) +
                        existing.get("transport_allowance", 0) +
                        existing.get("medical_allowance", 0) +
                        existing.get("other_allowances", 0)
                    )
                    
                    total_deductions = (
                        existing.get("provident_fund", 0) +
                        existing.get("professional_tax", 0) +
                        existing.get("income_tax", 0) +
                        existing.get("other_deductions", 0)
                    )
                    
                    net_salary = gross_salary - total_deductions
                    
                    update_data.update({
                        "gross_salary": gross_salary,
                        "total_deductions": total_deductions,
                        "net_salary": net_salary
                    })
            
            update_data["updated_at"] = datetime.now()
            
            await self.salary_structures.update_one(
                {"_id": ObjectId(structure_id)},
                {"$set": update_data}
            )
        
        return await self.get_salary_structure(structure_id)
    
    # ============ Payroll Processing Methods ============
    
    async def calculate_attendance_data(self, employee_id: str, month: int, year: int) -> Dict:
        """Calculate attendance data for payroll"""
        # Get days in month
        days_in_month = calendar.monthrange(year, month)[1]
        
        # Get attendance records for the month
        start_date = datetime(year, month, 1)
        end_date = datetime(year, month, days_in_month, 23, 59, 59)
        
        cursor = self.attendance.find({
            "employee_id": employee_id,
            "date": {"$gte": start_date, "$lte": end_date}
        })
        attendance_records = await cursor.to_list(length=None)
        
        days_present = sum(1 for r in attendance_records if r.get("status") == "present")
        days_absent = sum(1 for r in attendance_records if r.get("status") == "absent")
        days_on_leave = sum(1 for r in attendance_records if r.get("status") in ["leave", "paid_leave", "unpaid_leave"])
        paid_leaves = sum(1 for r in attendance_records if r.get("status") == "paid_leave")
        unpaid_leaves = sum(1 for r in attendance_records if r.get("status") == "unpaid_leave")
        
        return {
            "days_in_month": days_in_month,
            "days_present": days_present,
            "days_absent": days_absent,
            "days_on_leave": days_on_leave,
            "paid_leaves": paid_leaves,
            "unpaid_leaves": unpaid_leaves
        }
    
    async def generate_payroll(
        self, data: PayrollRecordCreate, generated_by: str
    ) -> PayrollRecord:
        """Generate payroll for an employee for a specific month"""
        # Get employee details
        employee = await self.employees.find_one({"_id": ObjectId(data.employee_id)})
        if not employee:
            raise ValueError("Employee not found")
        
        # Get active salary structure
        salary_structure = await self.get_active_salary_structure(data.employee_id)
        if not salary_structure:
            raise ValueError("No active salary structure found for employee")
        
        # Check if payroll already exists
        existing = await self.payroll_records.find_one({
            "employee_id": data.employee_id,
            "month": data.month,
            "year": data.year
        })
        if existing:
            raise ValueError(f"Payroll already exists for this employee for {data.month}/{data.year}")
        
        # Calculate attendance data
        attendance_data = await self.calculate_attendance_data(
            data.employee_id, data.month, data.year
        )
        
        # Calculate salary based on attendance
        working_days = attendance_data["days_present"] + attendance_data["paid_leaves"]
        salary_ratio = working_days / attendance_data["days_in_month"]
        
        # Calculate leave deductions (unpaid leaves)
        net_salary = salary_structure.net_salary
        per_day_salary = net_salary / attendance_data["days_in_month"]
        leave_deductions = per_day_salary * attendance_data["unpaid_leaves"]
        
        # Calculate payable salary
        payable_salary = net_salary - leave_deductions
        
        # Create payroll record
        payroll_data = {
            "employee_id": data.employee_id,
            "employee_name": employee.get("full_name", ""),
            "employee_email": employee.get("email", ""),
            "salary_structure_id": str(salary_structure.id) if salary_structure.id else "",
            "month": data.month,
            "year": data.year,
            **attendance_data,
            "overtime_hours": 0,
            "overtime_amount": 0,
            "basic_salary": salary_structure.basic_salary,
            "hra": salary_structure.hra,
            "special_allowance": salary_structure.special_allowance,
            "transport_allowance": salary_structure.transport_allowance,
            "medical_allowance": salary_structure.medical_allowance,
            "other_allowances": salary_structure.other_allowances,
            "gross_salary": salary_structure.gross_salary,
            "provident_fund": salary_structure.provident_fund,
            "professional_tax": salary_structure.professional_tax,
            "income_tax": salary_structure.income_tax,
            "leave_deductions": leave_deductions,
            "other_deductions": salary_structure.other_deductions,
            "total_deductions": salary_structure.total_deductions + leave_deductions,
            "net_salary": salary_structure.net_salary,
            "payable_salary": payable_salary,
            "status": "draft",
            "generated_at": datetime.now(),
            "generated_by": generated_by
        }
        
        result = await self.payroll_records.insert_one(payroll_data)
        payroll_data["_id"] = result.inserted_id
        
        return PayrollRecord(**payroll_data)
    
    async def generate_bulk_payroll(
        self, month: int, year: int, generated_by: str
    ) -> List[PayrollRecord]:
        """Generate payroll for all employees with active salary structures"""
        import logging
        logger = logging.getLogger(__name__)
        
        # Get all active salary structures
        structures = await self.salary_structures.find({"is_active": True}).to_list(None)
        logger.info(f"DEBUG: Found {len(structures)} active salary structures")
        
        if not structures:
            logger.error("DEBUG: No active salary structures found")
            raise ValueError("No active salary structures found")
        
        payroll_records = []
        errors = []
        
        for structure in structures:
            employee_id = structure.get("employee_id")
            logger.info(f"DEBUG: Processing employee {employee_id}")
            try:
                data = PayrollRecordCreate(
                    employee_id=employee_id,
                    month=month,
                    year=year
                )
                payroll = await self.generate_payroll(data, generated_by)
                payroll_records.append(payroll)
                logger.info(f"DEBUG: Successfully generated payroll for {employee_id}")
            except ValueError as e:
                # Skip employees that already have payroll or have errors
                error_msg = f"{employee_id}: {str(e)}"
                logger.error(f"DEBUG: Error for {employee_id}: {str(e)}")
                errors.append(error_msg)
                continue
            except Exception as e:
                error_msg = f"{employee_id}: Unexpected error - {str(e)}"
                logger.error(f"DEBUG: Unexpected error for {employee_id}: {str(e)}", exc_info=True)
                errors.append(error_msg)
                continue
        
        logger.info(f"DEBUG: Generated {len(payroll_records)} records, {len(errors)} errors")
        
        if not payroll_records and errors:
            error_summary = f"Failed to generate payroll: {'; '.join(errors)}"
            logger.error(f"DEBUG: Raising error: {error_summary}")
            raise ValueError(error_summary)
        
        return payroll_records
    
    async def get_payroll_record(self, record_id: str) -> Optional[PayrollRecord]:
        """Get payroll record by ID"""
        record = await self.payroll_records.find_one({"_id": ObjectId(record_id)})
        return PayrollRecord(**record) if record else None
    
    async def get_payroll_records(
        self, month: Optional[int] = None, year: Optional[int] = None,
        status: Optional[str] = None, skip: int = 0, limit: int = 100
    ) -> List[PayrollRecord]:
        """Get payroll records with filters"""
        query = {}
        if month:
            query["month"] = month
        if year:
            query["year"] = year
        if status:
            query["status"] = status
        
        cursor = self.payroll_records.find(query).sort("generated_at", -1).skip(skip).limit(limit)
        records = await cursor.to_list(length=limit)
        return [PayrollRecord(**r) for r in records]
    
    async def get_employee_payroll_records(
        self, employee_id: str, limit: int = 12
    ) -> List[PayrollRecord]:
        """Get payroll records for an employee"""
        cursor = self.payroll_records.find(
            {"employee_id": employee_id}
        ).sort([("year", -1), ("month", -1)]).limit(limit)
        records = await cursor.to_list(length=limit)
        return [PayrollRecord(**r) for r in records]
    
    async def update_payroll_record(
        self, record_id: str, data: PayrollRecordUpdate
    ) -> Optional[PayrollRecord]:
        """Update payroll record"""
        update_data = {k: v for k, v in data.dict().items() if v is not None}
        
        if update_data:
            # Recalculate if needed
            existing = await self.payroll_records.find_one({"_id": ObjectId(record_id)})
            if existing:
                if "overtime_amount" in update_data or "other_allowances" in update_data:
                    overtime_amount = update_data.get("overtime_amount", existing.get("overtime_amount", 0))
                    other_allowances = update_data.get("other_allowances", existing.get("other_allowances", 0))
                    
                    # Update gross and payable
                    update_data["gross_salary"] = existing["gross_salary"] + overtime_amount + other_allowances
                
                if "other_deductions" in update_data:
                    update_data["total_deductions"] = (
                        existing["total_deductions"] + update_data["other_deductions"]
                    )
                
                if "gross_salary" in update_data or "total_deductions" in update_data:
                    gross = update_data.get("gross_salary", existing["gross_salary"])
                    deductions = update_data.get("total_deductions", existing["total_deductions"])
                    update_data["payable_salary"] = gross - deductions
            
            await self.payroll_records.update_one(
                {"_id": ObjectId(record_id)},
                {"$set": update_data}
            )
        
        return await self.get_payroll_record(record_id)
    
    async def delete_payroll_record(self, record_id: str) -> bool:
        """Delete payroll record and associated payslip"""
        # Delete associated payslip if exists
        await self.payslips.delete_one({"payroll_id": record_id})
        
        # Delete payroll record
        result = await self.payroll_records.delete_one({"_id": ObjectId(record_id)})
        return result.deleted_count > 0
    
    async def approve_payroll(
        self, record_id: str, approval: PayrollApproval, approved_by: str
    ) -> Optional[PayrollRecord]:
        """Approve or reject payroll"""
        update_data = {
            "status": approval.status,
            "approved_at": datetime.now(),
            "approved_by": approved_by,
            "remarks": approval.remarks
        }
        
        await self.payroll_records.update_one(
            {"_id": ObjectId(record_id)},
            {"$set": update_data}
        )
        
        return await self.get_payroll_record(record_id)
    
    async def process_payment(
        self, record_id: str, payment: PayrollPayment
    ) -> Optional[PayrollRecord]:
        """Process payment for payroll"""
        update_data = {
            "status": "paid",
            "payment_date": payment.payment_date,
            "payment_method": payment.payment_method,
            "payment_reference": payment.payment_reference,
            "remarks": payment.remarks
        }
        
        await self.payroll_records.update_one(
            {"_id": ObjectId(record_id)},
            {"$set": update_data}
        )
        
        # Generate payslip
        await self.generate_payslip(record_id, payment.payment_reference)
        
        return await self.get_payroll_record(record_id)
    
    # ============ Payslip Methods ============
    
    async def generate_payslip(self, payroll_record_id: str, payslip_number: str) -> Payslip:
        """Generate payslip from payroll record"""
        # Get payroll record
        payroll = await self.get_payroll_record(payroll_record_id)
        if not payroll:
            raise ValueError("Payroll record not found")
        
        # Get employee details
        employee = await self.employees.find_one({"_id": ObjectId(payroll.employee_id)})
        
        # Prepare earnings breakdown
        earnings = [
            {"name": "Basic Salary", "amount": payroll.basic_salary},
            {"name": "HRA", "amount": payroll.hra},
            {"name": "Special Allowance", "amount": payroll.special_allowance},
            {"name": "Transport Allowance", "amount": payroll.transport_allowance},
            {"name": "Medical Allowance", "amount": payroll.medical_allowance},
        ]
        
        if payroll.other_allowances > 0:
            earnings.append({"name": "Other Allowances", "amount": payroll.other_allowances})
        
        if payroll.overtime_amount > 0:
            earnings.append({"name": "Overtime", "amount": payroll.overtime_amount})
        
        # Prepare deductions breakdown
        deductions = [
            {"name": "Provident Fund", "amount": payroll.provident_fund},
            {"name": "Professional Tax", "amount": payroll.professional_tax},
            {"name": "Income Tax", "amount": payroll.income_tax},
        ]
        
        if payroll.leave_deductions > 0:
            deductions.append({"name": "Leave Deductions", "amount": payroll.leave_deductions})
        
        if payroll.other_deductions > 0:
            deductions.append({"name": "Other Deductions", "amount": payroll.other_deductions})
        
        # Create payslip
        payslip_data = {
            "payroll_record_id": payroll_record_id,
            "employee_id": payroll.employee_id,
            "employee_name": payroll.employee_name,
            "employee_email": payroll.employee_email,
            "employee_designation": employee.get("designation", ""),
            "employee_department": employee.get("department", ""),
            "month": payroll.month,
            "year": payroll.year,
            "payslip_number": payslip_number,
            "earnings": earnings,
            "deductions": deductions,
            "gross_salary": payroll.gross_salary,
            "total_deductions": payroll.total_deductions,
            "net_salary": payroll.payable_salary,
            "generated_at": datetime.now(),
            "generated_by": payroll.generated_by
        }
        
        result = await self.payslips.insert_one(payslip_data)
        payslip_data["_id"] = result.inserted_id
        
        return Payslip(**payslip_data)
    
    async def get_payslip(self, payslip_id: str) -> Optional[Payslip]:
        """Get payslip by ID"""
        payslip = await self.payslips.find_one({"_id": ObjectId(payslip_id)})
        return Payslip(**payslip) if payslip else None
    
    async def get_employee_payslips(self, employee_id: str, limit: int = 12) -> List[Payslip]:
        """Get payslips for an employee"""
        cursor = self.payslips.find(
            {"employee_id": employee_id}
        ).sort([("year", -1), ("month", -1)]).limit(limit)
        payslips = await cursor.to_list(length=limit)
        return [Payslip(**p) for p in payslips]
    
    # ============ Statutory Compliance Methods ============
    
    async def generate_statutory_compliance(
        self, month: int, year: int, created_by: str
    ) -> StatutoryCompliance:
        """Generate statutory compliance report for a month"""
        # Get all payroll records for the month
        payroll_records = await self.get_payroll_records(month=month, year=year)
        
        # Calculate totals
        pf_employee = sum(r.provident_fund for r in payroll_records)
        pf_employer = pf_employee  # Typically same as employee contribution
        pt_total = sum(r.professional_tax for r in payroll_records)
        tds_total = sum(r.income_tax for r in payroll_records)
        
        # Due date is typically 15th of next month
        if month == 12:
            due_date = datetime(year + 1, 1, 15)
        else:
            due_date = datetime(year, month + 1, 15)
        
        compliance_data = {
            "compliance_type": "Monthly",
            "month": month,
            "year": year,
            "pf_employee_contribution": pf_employee,
            "pf_employer_contribution": pf_employer,
            "pf_total": pf_employee + pf_employer,
            "esi_employee_contribution": 0,  # Calculate if applicable
            "esi_employer_contribution": 0,
            "esi_total": 0,
            "professional_tax_total": pt_total,
            "tds_deducted": tds_total,
            "other_statutory_amount": 0,
            "total_amount": pf_employee + pf_employer + pt_total + tds_total,
            "due_date": due_date,
            "payment_status": "pending",
            "created_at": datetime.now(),
            "updated_at": datetime.now(),
            "created_by": created_by
        }
        
        result = await self.statutory_compliance.insert_one(compliance_data)
        compliance_data["_id"] = result.inserted_id
        
        return StatutoryCompliance(**compliance_data)
    
    async def get_statutory_compliance(
        self, month: Optional[int] = None, year: Optional[int] = None
    ) -> List[StatutoryCompliance]:
        """Get statutory compliance records"""
        query = {}
        if month:
            query["month"] = month
        if year:
            query["year"] = year
        
        cursor = self.statutory_compliance.find(query).sort([("year", -1), ("month", -1)])
        records = await cursor.to_list(length=None)
        return [StatutoryCompliance(**r) for r in records]
