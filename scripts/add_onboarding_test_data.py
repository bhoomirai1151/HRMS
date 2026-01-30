#!/usr/bin/env python3
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
import os

async def add_test_data():
    mongodb_url = os.getenv("MONGODB_URL", "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority")
    
    client = AsyncIOMotorClient(mongodb_url)
    db = client['hrms_db']
    
    # Add test candidate
    candidate_id = 'TEST_CANDIDATE_001'
    
    # Add offer acceptance
    await db['offer_acceptances'].insert_one({
        'candidate_id': candidate_id,
        'status': 'accepted',
        'accepted_date': datetime.now(),
        'offer_details': {
            'position': 'Software Engineer',
            'salary': 80000,
            'joining_date': '2026-02-01'
        }
    })
    print('Added offer acceptance')
    
    # Add documents
    await db['onboarding_documents'].insert_many([
        {
            'candidate_id': candidate_id,
            'doc_type': 'resume',
            'status': 'verified',
            'upload_date': datetime.now()
        },
        {
            'candidate_id': candidate_id,
            'doc_type': 'aadhar',
            'status': 'verified',
            'upload_date': datetime.now()
        },
        {
            'candidate_id': candidate_id,
            'doc_type': 'pan',
            'status': 'verified',
            'upload_date': datetime.now()
        }
    ])
    print('Added documents')
    
    # Add policies
    await db['onboarding_policies'].insert_many([
        {
            'candidate_id': candidate_id,
            'policy_type': 'confidentiality',
            'acknowledged': True,
            'ack_date': datetime.now()
        },
        {
            'candidate_id': candidate_id,
            'policy_type': 'code_of_conduct',
            'acknowledged': True,
            'ack_date': datetime.now()
        }
    ])
    print('Added policies')
    
    # Add bank details
    await db['onboarding_bank_details'].insert_one({
        'candidate_id': candidate_id,
        'account_holder_name': 'Test Candidate',
        'account_number': '123456789',
        'ifsc_code': 'SBIN0001234',
        'bank_name': 'State Bank of India',
        'verified': True
    })
    print('Added bank details')
    
    # Add joining instructions
    await db['joining_instructions'].insert_one({
        'candidate_id': candidate_id,
        'joining_date': '2026-02-01',
        'office_location': 'Bangalore',
        'reporting_manager': 'John Doe',
        'acknowledged': True
    })
    print('Added joining instructions')
    
    print('All test data added successfully')
    client.close()

if __name__ == "__main__":
    asyncio.run(add_test_data())
