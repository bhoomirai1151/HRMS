import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle, File, User, DollarSign, Calendar } from 'lucide-react';

const HRCandidateOnboardingPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [onboardingData, setOnboardingData] = useState(null);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://127.0.0.1:8000/api/candidates', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setCandidates(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching candidates:', error);
    }
    setLoading(false);
  };

  const fetchOnboardingDetails = async (candidateId) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `http://127.0.0.1:8000/api/candidate/onboarding/summary?candidate_id=${candidateId}`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      const data = await response.json();
      if (data.success) {
        setOnboardingData(data.data);
      }
    } catch (error) {
      console.error('Error fetching onboarding details:', error);
    }
  };

  const handleViewCandidate = (candidate) => {
    setSelectedCandidate(candidate);
    fetchOnboardingDetails(candidate._id);
    setShowDetailModal(true);
  };

  const verifyDocument = async (documentId, candidateId) => {
    try {
      const token = localStorage.getItem('access_token');
      await fetch(
        `http://127.0.0.1:8000/api/hr/candidates/verify-document?doc_id=${documentId}&candidate_id=${candidateId}`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      fetchOnboardingDetails(candidateId);
    } catch (error) {
      console.error('Error verifying document:', error);
    }
  };

  const verifyBankDetails = async (candidateId) => {
    try {
      const token = localStorage.getItem('access_token');
      await fetch(
        `http://127.0.0.1:8000/api/hr/candidates/verify-bank-details?candidate_id=${candidateId}`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      fetchOnboardingDetails(candidateId);
    } catch (error) {
      console.error('Error verifying bank details:', error);
    }
  };

  const sendJoiningInstructions = async (candidateId) => {
    // Placeholder for sending joining instructions
    console.log('Send joining instructions to:', candidateId);
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Candidate Onboarding Management</h1>
        <p className="text-gray-600">Manage and verify candidate onboarding documentation</p>
      </div>

      {/* Candidates List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Progress</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {candidates.map((candidate) => (
                <tr key={candidate._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">{candidate.full_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{candidate.email}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                      In Progress
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '60%' }} />
                      </div>
                      <span className="text-sm text-gray-600">60%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleViewCandidate(candidate)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedCandidate && onboardingData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-90vh overflow-y-auto">
            <div className="sticky top-0 bg-gray-100 p-6 flex justify-between items-center border-b">
              <h2 className="text-2xl font-bold text-gray-800">{selectedCandidate.full_name}</h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Documents Section */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <File className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-800">Documents</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {onboardingData.documents.map((doc) => (
                    <div key={doc._id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-medium text-gray-700">{doc.document_type}</span>
                        {doc.verified ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-yellow-600" />
                        )}
                      </div>
                      {!doc.verified && (
                        <button
                          onClick={() => verifyDocument(doc._id, selectedCandidate._id)}
                          className="text-xs text-blue-600 hover:text-blue-800 mt-2"
                        >
                          Mark as Verified
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Policies Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Policy Acknowledgments</h3>
                <div className="space-y-2">
                  {onboardingData.policies.map((policy) => (
                    <div key={policy._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                      {policy.acknowledged ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-yellow-600" />
                      )}
                      <span className="text-gray-700">{policy.policy_type}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bank Details Section */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <h3 className="text-lg font-semibold text-gray-800">Bank Details</h3>
                </div>
                {onboardingData.bank_details ? (
                  <div className="border rounded-lg p-4 bg-green-50">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Account Holder</p>
                        <p className="font-semibold">{onboardingData.bank_details.account_holder_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Bank</p>
                        <p className="font-semibold">{onboardingData.bank_details.bank_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Account Number</p>
                        <p className="font-semibold">****{onboardingData.bank_details.account_number.slice(-4)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">IFSC Code</p>
                        <p className="font-semibold">{onboardingData.bank_details.ifsc_code}</p>
                      </div>
                    </div>
                    {!onboardingData.bank_details.verified && (
                      <button
                        onClick={() => verifyBankDetails(selectedCandidate._id)}
                        className="mt-4 px-3 py-1 text-sm text-blue-600 hover:text-blue-800"
                      >
                        Verify Details
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-600 text-sm">Awaiting bank details submission</p>
                )}
              </div>

              {/* Joining Instructions */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-800">Joining Instructions</h3>
                </div>
                {onboardingData.joining_instructions ? (
                  <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                    <p className="text-sm text-gray-600">Already sent</p>
                  </div>
                ) : (
                  <button
                    onClick={() => sendJoiningInstructions(selectedCandidate._id)}
                    className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                  >
                    Send Joining Instructions
                  </button>
                )}
              </div>

              {/* Overall Status */}
              <div className="border-t pt-4">
                <p className="text-sm text-gray-600">Onboarding Status: <span className="font-semibold text-gray-800">{onboardingData.onboarding_status.toUpperCase()}</span></p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRCandidateOnboardingPage;
