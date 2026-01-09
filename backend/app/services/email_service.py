"""
email_service.py - Email Notification Service

Handles sending email notifications to candidates for:
- Application status changes
- Interview schedules
- Document requests
- General announcements
"""

import logging
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Dict, List, Optional
from datetime import datetime
from app.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    """Service for sending email notifications."""
    
    def __init__(self):
        """Initialize email service with SMTP configuration."""
        self.smtp_server = getattr(settings, 'SMTP_SERVER', 'smtp.gmail.com')
        self.smtp_port = getattr(settings, 'SMTP_PORT', 587)
        self.smtp_username = getattr(settings, 'SMTP_USERNAME', '')
        self.smtp_password = getattr(settings, 'SMTP_PASSWORD', '')
        self.from_email = getattr(settings, 'FROM_EMAIL', 'noreply@hrms.com')
        self.company_name = getattr(settings, 'COMPANY_NAME', 'HRMS Company')
    
    async def send_email(
        self,
        to_email: str,
        subject: str,
        body_html: str,
        body_text: Optional[str] = None
    ) -> bool:
        """
        Send an email.
        
        Args:
            to_email: Recipient email address
            subject: Email subject
            body_html: HTML body content
            body_text: Plain text body (optional)
        
        Returns:
            bool: True if sent successfully
        """
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{self.company_name} <{self.from_email}>"
            msg['To'] = to_email
            
            # Add plain text version
            if body_text:
                part1 = MIMEText(body_text, 'plain')
                msg.attach(part1)
            
            # Add HTML version
            part2 = MIMEText(body_html, 'html')
            msg.attach(part2)
            
            # Send email
            if self.smtp_username and self.smtp_password:
                with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                    server.starttls()
                    server.login(self.smtp_username, self.smtp_password)
                    server.send_message(msg)
                
                logger.info(f"Email sent successfully to {to_email}")
                return True
            else:
                # Log email instead of sending (for development)
                logger.info(f"[EMAIL SIMULATION] To: {to_email}")
                logger.info(f"[EMAIL SIMULATION] Subject: {subject}")
                logger.info(f"[EMAIL SIMULATION] Body: {body_html[:200]}...")
                return True
                
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {str(e)}")
            return False
    
    async def send_application_status_email(
        self,
        candidate_email: str,
        candidate_name: str,
        job_title: str,
        status: str,
        feedback: Optional[str] = None
    ) -> bool:
        """
        Send application status change notification.
        
        Args:
            candidate_email: Candidate's email
            candidate_name: Candidate's name
            job_title: Job title applied for
            status: New application status
            feedback: Optional feedback message
        
        Returns:
            bool: True if sent successfully
        """
        status_messages = {
            'pending': {
                'subject': f'Application Received - {job_title}',
                'message': 'We have received your application and it is currently under review.'
            },
            'reviewing': {
                'subject': f'Application Under Review - {job_title}',
                'message': 'Your application is now being reviewed by our hiring team.'
            },
            'shortlisted': {
                'subject': f'Congratulations! You\'ve Been Shortlisted - {job_title}',
                'message': 'Great news! Your application has been shortlisted. Our team will contact you soon for the next steps.'
            },
            'interview': {
                'subject': f'Interview Invitation - {job_title}',
                'message': 'Congratulations! We would like to invite you for an interview. You will receive further details soon.'
            },
            'offered': {
                'subject': f'Job Offer - {job_title}',
                'message': 'Congratulations! We are pleased to offer you the position. Please check your email for the formal offer letter.'
            },
            'rejected': {
                'subject': f'Application Update - {job_title}',
                'message': 'Thank you for your interest in this position. After careful consideration, we have decided to move forward with other candidates.'
            },
            'withdrawn': {
                'subject': f'Application Withdrawn - {job_title}',
                'message': 'Your application has been withdrawn as requested.'
            }
        }
        
        status_info = status_messages.get(status, {
            'subject': f'Application Update - {job_title}',
            'message': 'There has been an update to your application status.'
        })
        
        subject = status_info['subject']
        
        # Build HTML email
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
                .content {{ background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }}
                .status-badge {{ display: inline-block; padding: 8px 16px; border-radius: 20px; font-weight: bold; margin: 20px 0; }}
                .status-shortlisted {{ background-color: #10b981; color: white; }}
                .status-interview {{ background-color: #3b82f6; color: white; }}
                .status-offered {{ background-color: #8b5cf6; color: white; }}
                .status-reviewing {{ background-color: #f59e0b; color: white; }}
                .status-rejected {{ background-color: #ef4444; color: white; }}
                .status-pending {{ background-color: #6b7280; color: white; }}
                .feedback {{ background-color: white; padding: 15px; border-left: 4px solid #4F46E5; margin: 20px 0; }}
                .footer {{ text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>{self.company_name}</h1>
                    <p style="margin: 0;">Application Status Update</p>
                </div>
                <div class="content">
                    <p>Dear {candidate_name},</p>
                    
                    <p>{status_info['message']}</p>
                    
                    <p><strong>Position:</strong> {job_title}</p>
                    <p><strong>Status:</strong> <span class="status-badge status-{status}">{status.upper()}</span></p>
                    
                    {f'<div class="feedback"><strong>Feedback:</strong><br>{feedback}</div>' if feedback else ''}
                    
                    <p>You can track your application status and view more details by logging into your candidate portal.</p>
                    
                    <p style="margin-top: 30px;">Best regards,<br>
                    <strong>{self.company_name} Recruitment Team</strong></p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply to this message.</p>
                    <p>&copy; {datetime.now().year} {self.company_name}. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        # Plain text version
        text_body = f"""
        Dear {candidate_name},
        
        {status_info['message']}
        
        Position: {job_title}
        Status: {status.upper()}
        
        {f'Feedback: {feedback}' if feedback else ''}
        
        You can track your application status by logging into your candidate portal.
        
        Best regards,
        {self.company_name} Recruitment Team
        
        ---
        This is an automated email. Please do not reply.
        """
        
        return await self.send_email(candidate_email, subject, html_body, text_body)
    
    async def send_interview_schedule_email(
        self,
        candidate_email: str,
        candidate_name: str,
        job_title: str,
        interview_date: str,
        interview_time: str,
        interview_location: str,
        interviewer_name: Optional[str] = None
    ) -> bool:
        """
        Send interview schedule notification.
        
        Args:
            candidate_email: Candidate's email
            candidate_name: Candidate's name
            job_title: Job title
            interview_date: Interview date
            interview_time: Interview time
            interview_location: Interview location/link
            interviewer_name: Name of interviewer
        
        Returns:
            bool: True if sent successfully
        """
        subject = f"Interview Scheduled - {job_title}"
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
                .content {{ background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }}
                .details {{ background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }}
                .detail-row {{ padding: 10px 0; border-bottom: 1px solid #e5e7eb; }}
                .detail-row:last-child {{ border-bottom: none; }}
                .detail-label {{ font-weight: bold; color: #4F46E5; }}
                .footer {{ text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>{self.company_name}</h1>
                    <p style="margin: 0;">Interview Scheduled</p>
                </div>
                <div class="content">
                    <p>Dear {candidate_name},</p>
                    
                    <p>Congratulations! We are pleased to invite you for an interview for the position of <strong>{job_title}</strong>.</p>
                    
                    <div class="details">
                        <div class="detail-row">
                            <span class="detail-label">Date:</span> {interview_date}
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Time:</span> {interview_time}
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Location:</span> {interview_location}
                        </div>
                        {f'<div class="detail-row"><span class="detail-label">Interviewer:</span> {interviewer_name}</div>' if interviewer_name else ''}
                    </div>
                    
                    <p><strong>Please confirm your availability by replying to this email or through your candidate portal.</strong></p>
                    
                    <p>We look forward to meeting you!</p>
                    
                    <p style="margin-top: 30px;">Best regards,<br>
                    <strong>{self.company_name} Recruitment Team</strong></p>
                </div>
                <div class="footer">
                    <p>&copy; {datetime.now().year} {self.company_name}. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_body = f"""
        Dear {candidate_name},
        
        Congratulations! We are pleased to invite you for an interview for the position of {job_title}.
        
        Interview Details:
        - Date: {interview_date}
        - Time: {interview_time}
        - Location: {interview_location}
        {f'- Interviewer: {interviewer_name}' if interviewer_name else ''}
        
        Please confirm your availability by replying to this email or through your candidate portal.
        
        We look forward to meeting you!
        
        Best regards,
        {self.company_name} Recruitment Team
        """
        
        return await self.send_email(candidate_email, subject, html_body, text_body)
    
    async def send_document_request_email(
        self,
        candidate_email: str,
        candidate_name: str,
        job_title: str,
        documents_needed: List[str]
    ) -> bool:
        """
        Send document request notification.
        
        Args:
            candidate_email: Candidate's email
            candidate_name: Candidate's name
            job_title: Job title
            documents_needed: List of required documents
        
        Returns:
            bool: True if sent successfully
        """
        subject = f"Document Request - {job_title}"
        
        docs_html = "".join([f"<li>{doc}</li>" for doc in documents_needed])
        docs_text = "\n".join([f"- {doc}" for doc in documents_needed])
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
                .content {{ background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }}
                .docs-list {{ background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }}
                ul {{ padding-left: 20px; }}
                li {{ margin: 10px 0; }}
                .footer {{ text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>{self.company_name}</h1>
                    <p style="margin: 0;">Document Request</p>
                </div>
                <div class="content">
                    <p>Dear {candidate_name},</p>
                    
                    <p>As part of the recruitment process for <strong>{job_title}</strong>, we require the following documents:</p>
                    
                    <div class="docs-list">
                        <ul>
                            {docs_html}
                        </ul>
                    </div>
                    
                    <p>Please upload these documents through your candidate portal at your earliest convenience.</p>
                    
                    <p style="margin-top: 30px;">Best regards,<br>
                    <strong>{self.company_name} Recruitment Team</strong></p>
                </div>
                <div class="footer">
                    <p>&copy; {datetime.now().year} {self.company_name}. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_body = f"""
        Dear {candidate_name},
        
        As part of the recruitment process for {job_title}, we require the following documents:
        
        {docs_text}
        
        Please upload these documents through your candidate portal at your earliest convenience.
        
        Best regards,
        {self.company_name} Recruitment Team
        """
        
        return await self.send_email(candidate_email, subject, html_body, text_body)


# Singleton instance
email_service = EmailService()
