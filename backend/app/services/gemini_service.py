"""
gemini_service.py - Google Gemini AI Integration

AI-powered features for HR management using Google Generative AI.
"""

from app.config import settings
import logging

logger = logging.getLogger(__name__)


class GeminiService:
    """Service for AI-powered HR features."""
    
    def __init__(self):
        """Initialize Gemini service with API key."""
        self.api_key = settings.gemini_api_key
        self.available = bool(self.api_key)
        
        if self.available:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                self.client = genai.GenerativeModel('gemini-pro')
            except Exception as e:
                logger.warning(f"Gemini API not available: {e}")
                self.available = False
    
    async def analyze_resume(self, resume_text: str) -> dict:
        """
        Analyze resume using AI.
        
        Args:
            resume_text: Resume content
            
        Returns:
            dict: Analysis results
        """
        if not self.available:
            return {"message": "AI service not available"}
        
        try:
            prompt = f"""
            Analyze this resume and provide:
            1. Key skills
            2. Experience level
            3. Education background
            4. Overall fit score (0-100)
            
            Resume:
            {resume_text}
            
            Provide response in JSON format.
            """
            
            response = self.client.generate_content(prompt)
            return {"analysis": response.text}
        except Exception as e:
            logger.error(f"Resume analysis error: {e}")
            return {"error": str(e)}
    
    async def generate_job_description(self, job_title: str, requirements: list) -> str:
        """
        Generate job description using AI.
        
        Args:
            job_title: Job position title
            requirements: List of job requirements
            
        Returns:
            str: Generated job description
        """
        if not self.available:
            return "AI service not available"
        
        try:
            prompt = f"""
            Create a professional job description for:
            Title: {job_title}
            Requirements: {', '.join(requirements)}
            
            Include: responsibilities, qualifications, nice-to-haves, benefits.
            """
            
            response = self.client.generate_content(prompt)
            return response.text
        except Exception as e:
            logger.error(f"Job description generation error: {e}")
            return str(e)
    
    async def generate_interview_questions(self, job_title: str, skills: list) -> list:
        """
        Generate interview questions using AI.
        
        Args:
            job_title: Job position
            skills: Required skills
            
        Returns:
            list: Generated interview questions
        """
        if not self.available:
            return []
        
        try:
            prompt = f"""
            Generate 10 interview questions for a {job_title} position.
            Required skills: {', '.join(skills)}
            
            Include technical, behavioral, and situational questions.
            Format as numbered list.
            """
            
            response = self.client.generate_content(prompt)
            return response.text.split('\n')
        except Exception as e:
            logger.error(f"Interview questions error: {e}")
            return []
    
    async def score_candidate(self, resume_text: str, job_description: str) -> float:
        """
        Score candidate match for job.
        
        Args:
            resume_text: Resume content
            job_description: Job description
            
        Returns:
            float: Match score 0-100
        """
        if not self.available:
            return 0.0
        
        try:
            prompt = f"""
            Score how well this candidate matches this job.
            Return only a number 0-100.
            
            Resume:
            {resume_text}
            
            Job Description:
            {job_description}
            """
            
            response = self.client.generate_content(prompt)
            score = float(response.text.strip())
            return min(100.0, max(0.0, score))
        except Exception as e:
            logger.error(f"Candidate scoring error: {e}")
            return 0.0


# Singleton instance
gemini_service = GeminiService()
