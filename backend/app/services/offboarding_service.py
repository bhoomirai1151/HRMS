"""
offboarding_service.py - Exit & Offboarding Service

Handles resignation processing, final settlement calculations, and experience letter generation.
"""

import logging
from datetime import datetime, timedelta
from bson import ObjectId
from typing import Optional, Dict, List

logger = logging.getLogger(__name__)


class OffboardingService:
    """Service for managing employee offboarding and exit."""

    def __init__(self, db):
        self.db = db

    async def submit_resignation(self, resignation_data: dict) -> dict:
        """
        Submit employee resignation.
        
        Args:
            resignation_data: Resignation details
            
        Returns:
            dict: Created resignation record
        """
        try:
            resignation = {
                "employee_id": resignation_data["employee_id"],
                "resignation_date": datetime.fromisoformat(resignation_data["resignation_date"]),
                "last_working_day": datetime.fromisoformat(resignation_data["last_working_day"]),
                "reason": resignation_data["reason"],
                "notice_period_days": resignation_data.get("notice_period_days", 30),
                "comments": resignation_data.get("comments"),
                "status": "submitted",
                "submitted_at": datetime.utcnow(),
                "accepted_by": None,
                "accepted_at": None
            }

            result = await self.db["resignations"].insert_one(resignation)
            resignation["_id"] = result.inserted_id

            # Create offboarding checklist automatically
            await self._create_offboarding_checklist(
                resignation_data["employee_id"],
                str(result.inserted_id)
            )

            logger.info(f"Resignation submitted for employee {resignation_data['employee_id']}")
            return resignation

        except Exception as e:
            logger.error(f"Error submitting resignation: {e}")
            raise

    async def accept_resignation(self, resignation_id: str, hr_id: str) -> dict:
        """
        Accept employee resignation.
        
        Args:
            resignation_id: Resignation ID
            hr_id: HR personnel ID
            
        Returns:
            dict: Updated resignation
        """
        try:
            result = await self.db["resignations"].update_one(
                {"_id": ObjectId(resignation_id)},
                {
                    "$set": {
                        "status": "accepted",
                        "accepted_by": hr_id,
                        "accepted_at": datetime.utcnow()
                    }
                }
            )

            if result.matched_count == 0:
                raise ValueError("Resignation not found")

            return await self.db["resignations"].find_one({"_id": ObjectId(resignation_id)})

        except Exception as e:
            logger.error(f"Error accepting resignation: {e}")
            raise

    async def reject_resignation(self, resignation_id: str, hr_id: str, reason: str) -> dict:
        """
        Reject employee resignation.
        
        Args:
            resignation_id: Resignation ID
            hr_id: HR personnel ID
            reason: Rejection reason
            
        Returns:
            dict: Updated resignation
        """
        try:
            result = await self.db["resignations"].update_one(
                {"_id": ObjectId(resignation_id)},
                {
                    "$set": {
                        "status": "rejected",
                        "accepted_by": hr_id,
                        "rejection_reason": reason,
                        "accepted_at": datetime.utcnow()
                    }
                }
            )

            if result.matched_count == 0:
                raise ValueError("Resignation not found")

            return await self.db["resignations"].find_one({"_id": ObjectId(resignation_id)})

        except Exception as e:
            logger.error(f"Error rejecting resignation: {e}")
            raise

    async def calculate_final_settlement(self, employee_id: str, resignation_id: str) -> dict:
        """
        Calculate final settlement amount.
        
        Args:
            employee_id: Employee ID
            resignation_id: Resignation ID
            
        Returns:
            dict: Settlement breakdown
        """
        try:
            # Fetch employee salary structure
            employee = await self.db["employees"].find_one({"_id": ObjectId(employee_id)})
            if not employee:
                raise ValueError("Employee not found")

            resignation = await self.db["resignations"].find_one({"_id": ObjectId(resignation_id)})
            if not resignation:
                raise ValueError("Resignation not found")

            # Get salary structure
            salary_structure = await self.db["salary_structures"].find_one(
                {"employee_id": employee_id}
            )

            basic_salary = salary_structure.get("basic_salary", 0) if salary_structure else 0

            # Calculate earned leave payout (assume 1 day per month worked)
            joining_date = employee.get("hire_date")
            leaving_date = resignation.get("last_working_day")
            
            # Simplified calculation: 30 days earned leave payout
            earned_leave_payout = (basic_salary / 30) * 15  # Assuming 15 days earned leave

            # Get last bonus/incentives (simplified)
            performance_bonus = 0
            payroll = await self.db["payroll"].find_one(
                {"employee_id": employee_id},
                sort=[("month", -1)]
            )
            if payroll:
                performance_bonus = payroll.get("bonus", 0)

            # Gratuity calculation (simplified: 0.88 * basic_salary * years of service)
            years_of_service = 2  # Placeholder
            gratuity = (basic_salary * 0.88) * years_of_service

            other_allowances = salary_structure.get("allowances", 0) if salary_structure else 0

            # Calculate deductions (TDS, etc.)
            total_before_tax = (basic_salary + earned_leave_payout + performance_bonus + 
                               gratuity + other_allowances)
            tax_amount = total_before_tax * 0.1  # 10% TDS (simplified)
            deductions = tax_amount

            breakdown = {
                "basic_salary": basic_salary,
                "earned_leave_payout": earned_leave_payout,
                "performance_bonus": performance_bonus,
                "gratuity": gratuity,
                "other_allowances": other_allowances,
                "deductions": deductions,
                "total_settlement": total_before_tax,
                "net_amount": total_before_tax - deductions
            }

            return breakdown

        except Exception as e:
            logger.error(f"Error calculating settlement: {e}")
            raise

    async def create_final_settlement(self, settlement_data: dict) -> dict:
        """
        Create final settlement record.
        
        Args:
            settlement_data: Settlement details
            
        Returns:
            dict: Created settlement record
        """
        try:
            settlement = {
                "employee_id": settlement_data["employee_id"],
                "resignation_id": settlement_data["resignation_id"],
                "settlement_breakdown": settlement_data["settlement_breakdown"],
                "tax_amount": settlement_data.get("tax_amount", 0),
                "net_amount": settlement_data.get("net_amount", 0),
                "settlement_date": datetime.fromisoformat(settlement_data["settlement_date"]),
                "payment_method": settlement_data["payment_method"],
                "bank_account": settlement_data.get("bank_account"),
                "notes": settlement_data.get("notes"),
                "status": "pending",
                "approved_by": None,
                "approved_at": None,
                "paid_at": None,
                "created_at": datetime.utcnow()
            }

            result = await self.db["final_settlements"].insert_one(settlement)
            settlement["_id"] = result.inserted_id

            logger.info(f"Final settlement created for employee {settlement_data['employee_id']}")
            return settlement

        except Exception as e:
            logger.error(f"Error creating final settlement: {e}")
            raise

    async def approve_settlement(self, settlement_id: str, hr_id: str) -> dict:
        """
        Approve final settlement.
        
        Args:
            settlement_id: Settlement ID
            hr_id: HR personnel ID
            
        Returns:
            dict: Updated settlement
        """
        try:
            result = await self.db["final_settlements"].update_one(
                {"_id": ObjectId(settlement_id)},
                {
                    "$set": {
                        "status": "in_progress",
                        "approved_by": hr_id,
                        "approved_at": datetime.utcnow()
                    }
                }
            )

            if result.matched_count == 0:
                raise ValueError("Settlement not found")

            return await self.db["final_settlements"].find_one({"_id": ObjectId(settlement_id)})

        except Exception as e:
            logger.error(f"Error approving settlement: {e}")
            raise

    async def mark_settlement_paid(self, settlement_id: str) -> dict:
        """
        Mark settlement as paid.
        
        Args:
            settlement_id: Settlement ID
            
        Returns:
            dict: Updated settlement
        """
        try:
            result = await self.db["final_settlements"].update_one(
                {"_id": ObjectId(settlement_id)},
                {
                    "$set": {
                        "status": "completed",
                        "paid_at": datetime.utcnow()
                    }
                }
            )

            if result.matched_count == 0:
                raise ValueError("Settlement not found")

            return await self.db["final_settlements"].find_one({"_id": ObjectId(settlement_id)})

        except Exception as e:
            logger.error(f"Error marking settlement as paid: {e}")
            raise

    async def generate_experience_letter(self, letter_data: dict, hr_id: str) -> dict:
        """
        Generate experience letter.
        
        Args:
            letter_data: Experience letter details
            hr_id: HR personnel ID
            
        Returns:
            dict: Created experience letter
        """
        try:
            letter = {
                "employee_id": letter_data["employee_id"],
                "resignation_id": letter_data["resignation_id"],
                "designation": letter_data["designation"],
                "department": letter_data["department"],
                "joining_date": datetime.fromisoformat(letter_data["joining_date"]),
                "leaving_date": datetime.fromisoformat(letter_data["leaving_date"]),
                "strengths": letter_data.get("strengths", []),
                "performance_rating": letter_data.get("performance_rating", "good"),
                "achievements": letter_data.get("achievements"),
                "rehire_eligible": letter_data.get("rehire_eligible", True),
                "additional_comments": letter_data.get("additional_comments"),
                "generated_at": datetime.utcnow(),
                "issued_by": hr_id,
                "issued_at": None,
                "document_url": None
            }

            result = await self.db["experience_letters"].insert_one(letter)
            letter["_id"] = result.inserted_id

            logger.info(f"Experience letter generated for employee {letter_data['employee_id']}")
            return letter

        except Exception as e:
            logger.error(f"Error generating experience letter: {e}")
            raise

    async def _create_offboarding_checklist(self, employee_id: str, resignation_id: str) -> dict:
        """
        Create offboarding checklist.
        
        Args:
            employee_id: Employee ID
            resignation_id: Resignation ID
            
        Returns:
            dict: Created checklist
        """
        try:
            tasks = [
                {
                    "id": "equipment",
                    "title": "Return Company Equipment",
                    "description": "Laptop, phone, access cards, etc.",
                    "assigned_to": "HR",
                    "completed": False
                },
                {
                    "id": "knowledge_transfer",
                    "title": "Knowledge Transfer Session",
                    "description": "Handover current projects and responsibilities",
                    "assigned_to": "Manager",
                    "completed": False
                },
                {
                    "id": "access_revoke",
                    "title": "Revoke System Access",
                    "description": "Email, VPN, databases, applications",
                    "assigned_to": "IT",
                    "completed": False
                },
                {
                    "id": "final_settlement",
                    "title": "Final Settlement Processing",
                    "description": "Calculate and process final settlement",
                    "assigned_to": "Finance",
                    "completed": False
                },
                {
                    "id": "experience_letter",
                    "title": "Experience Letter Issuance",
                    "description": "Generate and issue experience letter",
                    "assigned_to": "HR",
                    "completed": False
                },
                {
                    "id": "exit_interview",
                    "title": "Conduct Exit Interview",
                    "description": "Understand reasons and gather feedback",
                    "assigned_to": "HR",
                    "completed": False
                }
            ]

            checklist = {
                "employee_id": employee_id,
                "resignation_id": resignation_id,
                "tasks": tasks,
                "completion_percentage": 0,
                "created_at": datetime.utcnow(),
                "completed_at": None
            }

            result = await self.db["offboarding_checklists"].insert_one(checklist)
            checklist["_id"] = result.inserted_id

            return checklist

        except Exception as e:
            logger.error(f"Error creating offboarding checklist: {e}")
            raise

    async def update_checklist_task(self, checklist_id: str, task_id: str, completed: bool) -> dict:
        """
        Update checklist task status.
        
        Args:
            checklist_id: Checklist ID
            task_id: Task ID
            completed: Task completion status
            
        Returns:
            dict: Updated checklist
        """
        try:
            checklist = await self.db["offboarding_checklists"].find_one(
                {"_id": ObjectId(checklist_id)}
            )

            if not checklist:
                raise ValueError("Checklist not found")

            # Update task
            for task in checklist["tasks"]:
                if task["id"] == task_id:
                    task["completed"] = completed
                    break

            # Calculate completion percentage
            completed_tasks = sum(1 for task in checklist["tasks"] if task["completed"])
            completion_percentage = (completed_tasks / len(checklist["tasks"])) * 100

            result = await self.db["offboarding_checklists"].update_one(
                {"_id": ObjectId(checklist_id)},
                {
                    "$set": {
                        "tasks": checklist["tasks"],
                        "completion_percentage": int(completion_percentage),
                        "completed_at": datetime.utcnow() if completion_percentage == 100 else None
                    }
                }
            )

            return await self.db["offboarding_checklists"].find_one(
                {"_id": ObjectId(checklist_id)}
            )

        except Exception as e:
            logger.error(f"Error updating checklist task: {e}")
            raise

    async def get_offboarding_summary(self, employee_id: str) -> dict:
        """
        Get complete offboarding summary for an employee.
        
        Args:
            employee_id: Employee ID
            
        Returns:
            dict: Offboarding summary
        """
        try:
            resignation = await self.db["resignations"].find_one(
                {"employee_id": employee_id},
                sort=[("submitted_at", -1)]
            )

            final_settlement = None
            experience_letter = None
            checklist = None

            if resignation:
                resignation_id = str(resignation["_id"])
                
                final_settlement = await self.db["final_settlements"].find_one(
                    {"resignation_id": resignation_id}
                )

                experience_letter = await self.db["experience_letters"].find_one(
                    {"resignation_id": resignation_id}
                )

                checklist = await self.db["offboarding_checklists"].find_one(
                    {"resignation_id": resignation_id}
                )

            # Determine overall status
            overall_status = "pending"
            if resignation and resignation.get("status") == "accepted":
                overall_status = "in_progress"
            if final_settlement and final_settlement.get("status") == "completed":
                overall_status = "completed"

            return {
                "employee_id": employee_id,
                "resignation": resignation,
                "final_settlement": final_settlement,
                "experience_letter": experience_letter,
                "checklist": checklist,
                "overall_status": overall_status,
                "last_updated": datetime.utcnow()
            }

        except Exception as e:
            logger.error(f"Error getting offboarding summary: {e}")
            raise
