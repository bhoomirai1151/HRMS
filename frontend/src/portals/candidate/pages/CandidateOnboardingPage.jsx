import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle, AlertCircle, Upload, DollarSign, Calendar, ClipboardCheck } from 'lucide-react';
import DocumentUploadComponent from '../components/DocumentUploadComponent';
import BankDetailsForm from '../components/BankDetailsForm';

const CandidateOnboardingPage = () => {
  const [activeTab, setActiveTab] = useState('documents');
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [bankDetails, setBankDetails] = useState(null);
  const [joiningSummary, setJoiningSummary] = useState(null);
  const [onboardingStatus, setOnboardingStatus] = useState('not_started');
  const [offerAcceptance, setOfferAcceptance] = useState(null);
  const candidateId = localStorage.getItem('candidate_id') || 'TEST_CANDIDATE_001';

  useEffect(() => {
    fetchOnboardingSummary();
  }, []);

  const fetchOnboardingSummary = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const url = `http://127.0.0.1:8000/api/candidate/onboarding/summary?candidate_id=${candidateId}`;
      
      console.log('Fetching from URL:', url);
      console.log('Candidate ID:', candidateId);
      console.log('Token exists:', !!token);
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', {
        'content-type': response.headers.get('content-type'),
        'content-length': response.headers.get('content-length')
      });
      
      if (!response.ok) {
        console.error(`API returned status ${response.status}`);
        const errorText = await response.text();
        console.error('Error response body:', errorText);
        return;
      }
      
      const text = await response.text();
      console.log('Response text:', text);
      
      if (!text) {
        console.error('API returned empty response');
        return;
      }
      
      const data = JSON.parse(text);
      console.log('Parsed data:', data);
      
      if (data.success) {
        setDocuments(data.data.documents || []);
        setPolicies(data.data.policies || []);
        setBankDetails(data.data.bank_details);
        setJoiningSummary(data.data.joining_instructions);
        setOfferAcceptance(data.data.offer_acceptance);
        setOnboardingStatus(data.data.onboarding_status);
      }
    } catch (error) {
      console.error('Error fetching onboarding:', error);
    }
    setLoading(false);
  };

  const handlePolicyAcknowledge = async (policyType) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `http://127.0.0.1:8000/api/candidate/onboarding/policy/acknowledge?candidate_id=${candidateId}&policy_type=${policyType}&acknowledged=true`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      const data = await response.json();
      if (data.success) {
        fetchOnboardingSummary();
      }
    } catch (error) {
      console.error('Error acknowledging policy:', error);
    }
  };

  const handleJoiningAcknowledge = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `http://localhost:8000/api/candidate/joining/acknowledge?candidate_id=${candidateId}&acknowledged=true`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      const data = await response.json();
      if (data.success) {
        fetchOnboardingSummary();
      }
    } catch (error) {
      console.error('Error acknowledging joining:', error);
    }
  };

  // Calculate progress
  const docsComplete = documents.length >= 3;
  const policiesComplete = policies.length > 0 && policies.every(p => p.acknowledged);
  const bankComplete = bankDetails !== null;
  const offerComplete = offerAcceptance && offerAcceptance.status === 'accepted';

  const completedSteps = [docsComplete, policiesComplete, bankComplete, offerComplete].filter(Boolean).length;
  const progressPercent = (completedSteps / 4) * 100;

  // Document Upload Tab
  const DocumentsTab = () => (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-blue-900">Required Documents</h3>
            <p className="text-sm text-blue-800 mt-1">Please upload the following documents for verification</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {['Aadhar', 'PAN', 'Passport'].map((docType) => {
          const uploaded = documents.find(d => (d.document_type || d.doc_type || '').toLowerCase() === docType.toLowerCase());
          return (
            <div key={docType} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="font-semibold text-gray-700">{docType}</span>
                {uploaded ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                )}
              </div>
              
              {uploaded ? (
                <div className="text-sm text-green-600 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Uploaded on {new Date(uploaded.uploaded_at || uploaded.upload_date).toLocaleDateString()}
                  {(uploaded.verified || uploaded.status === 'verified') && <span className="text-green-700 font-medium ml-2">✓ Verified</span>}
                </div>
              ) : (
                <DocumentUploadComponent
                  documentType={docType}
                  candidateId={candidateId}
                  onUploadComplete={() => fetchOnboardingSummary()}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // Policies Tab
  const PoliciesTab = () => (
    <div className="space-y-4">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-green-900">Policy Acknowledgments</h3>
            <p className="text-sm text-green-800 mt-1">Please read and acknowledge our company policies</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {[
          { type: 'Code of Conduct', description: 'Company code of conduct and professional standards' },
          { type: 'Confidentiality Agreement', description: 'Confidentiality and data protection agreement' },
          { type: 'Data Protection Policy', description: 'GDPR and data protection policy' }
        ].map((policy) => {
          const acknowledged = policies.find(p => p.policy_type.toLowerCase() === policy.type.toLowerCase());
          return (
            <div
              key={policy.type}
              className="border rounded-lg p-4 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{policy.type}</h4>
                  <p className="text-sm text-gray-600 mt-1">{policy.description}</p>
                </div>
                <div className="flex-shrink-0">
                  {acknowledged ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <button
                      onClick={() => handlePolicyAcknowledge(policy.type)}
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
              {acknowledged && (
                <p className="text-xs text-green-600 mt-2">
                  ✓ Acknowledged on {new Date(acknowledged.acknowledged_at).toLocaleDateString()}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // Bank Details Tab
  const BankDetailsTab = () => (
    <div className="space-y-4">
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <DollarSign className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-purple-900">Bank Details</h3>
            <p className="text-sm text-purple-800 mt-1">Your salary will be credited to the account below</p>
          </div>
        </div>
      </div>

      <div className="border rounded-lg p-6">
        <BankDetailsForm
          candidateId={candidateId}
          onSubmitComplete={() => fetchOnboardingSummary()}
        />
      </div>
    </div>
  );

  // Joining Instructions Tab
  const JoiningTab = () => (
    <div className="space-y-4">
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <Calendar className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-orange-900">Joining Instructions</h3>
            <p className="text-sm text-orange-800 mt-1">Important details for your first day</p>
          </div>
        </div>
      </div>

      {joiningSummary ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4 bg-gray-50">
              <p className="text-sm text-gray-600 mb-1">Reporting Date</p>
              <p className="text-lg font-semibold text-gray-800">
                {new Date(joiningSummary.reporting_date).toLocaleDateString()}
              </p>
            </div>
            <div className="border rounded-lg p-4 bg-gray-50">
              <p className="text-sm text-gray-600 mb-1">Reporting Time</p>
              <p className="text-lg font-semibold text-gray-800">{joiningSummary.reporting_time}</p>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-gray-50">
            <p className="text-sm text-gray-600 mb-1">Reporting Location</p>
            <p className="text-lg font-semibold text-gray-800">{joiningSummary.location}</p>
          </div>

          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-2">First Day Agenda</p>
            <p className="text-gray-800">{joiningSummary.first_day_agenda}</p>
          </div>

          {!joiningSummary.acknowledged && (
            <button
              onClick={() => handleJoiningAcknowledge()}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              Acknowledge Instructions
            </button>
          )}
          {joiningSummary.acknowledged && (
            <div className="p-4 bg-green-100 text-green-800 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              ✓ You have acknowledged the joining instructions
            </div>
          )}
        </div>
      ) : (
        <div className="border border-dashed border-gray-300 rounded-lg p-8 text-center">
          <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">Joining instructions will be sent by HR soon</p>
        </div>
      )}
    </div>
  );

  // Offer Acceptance Tab
  const OfferTab = () => (
    <div className="space-y-4">
      <div className="bg-pink-50 border border-pink-200 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <ClipboardCheck className="w-5 h-5 text-pink-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-pink-900">Offer Acceptance</h3>
            <p className="text-sm text-pink-800 mt-1">Please accept your job offer to proceed</p>
          </div>
        </div>
      </div>

      {offerAcceptance ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4 bg-gray-50">
              <p className="text-sm text-gray-600 mb-1">Job Title</p>
              <p className="text-lg font-semibold text-gray-800">{offerAcceptance.job_id}</p>
            </div>
            <div className="border rounded-lg p-4 bg-gray-50">
              <p className="text-sm text-gray-600 mb-1">Expected Joining Date</p>
              <p className="text-lg font-semibold text-gray-800">
                {new Date(offerAcceptance.joining_date).toLocaleDateString()}
              </p>
            </div>
          </div>

          {offerAcceptance.status === 'pending' && (
            <div className="p-4 border-2 border-yellow-300 bg-yellow-50 rounded-lg">
              <p className="text-yellow-800 font-medium mb-3">Please accept the offer to proceed with onboarding</p>
              <button
                className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
              >
                Accept Offer
              </button>
            </div>
          )}

          {offerAcceptance.status === 'accepted' && (
            <div className="p-4 bg-green-100 text-green-800 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              ✓ Offer accepted on {new Date(offerAcceptance.accepted_at).toLocaleDateString()}
            </div>
          )}
        </div>
      ) : (
        <div className="border border-dashed border-gray-300 rounded-lg p-8 text-center">
          <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">Waiting for offer details from HR</p>
        </div>
      )}
    </div>
  );

  const tabs = [
    { id: 'offer', label: 'Offer', icon: ClipboardCheck, component: OfferTab },
    { id: 'documents', label: 'Documents', icon: FileText, component: DocumentsTab },
    { id: 'policies', label: 'Policies', icon: CheckCircle, component: PoliciesTab },
    { id: 'bank', label: 'Bank Details', icon: DollarSign, component: BankDetailsTab },
    { id: 'joining', label: 'Joining', icon: Calendar, component: JoiningTab },
  ];

  if (loading) {
    return <div className="p-8 text-center">Loading onboarding information...</div>;
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Onboarding Checklist</h1>
        <p className="text-gray-600">Complete all steps to get ready for your joining</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Overall Progress</h3>
          <span className="text-lg font-bold text-blue-600">{Math.round(progressPercent)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-blue-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Offer', done: offerComplete },
            { label: 'Documents', done: docsComplete },
            { label: 'Policies', done: policiesComplete },
            { label: 'Bank Details', done: bankComplete }
          ].map((step) => (
            <div key={step.label} className="text-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 ${
                step.done ? 'bg-green-100' : 'bg-gray-100'
              }`}>
                {step.done ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <div className="w-2 h-2 bg-gray-400 rounded-full" />
                )}
              </div>
              <p className="text-xs text-gray-600">{step.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-200 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {tabs.find(t => t.id === activeTab)?.component()}
        </div>
      </div>

      {/* Status Message */}
      <div className="mt-8 p-6 rounded-lg bg-blue-50 border border-blue-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Onboarding Status: {onboardingStatus.toUpperCase()}</h4>
            <p className="text-sm text-blue-800">
              {onboardingStatus === 'completed'
                ? 'Congratulations! You have completed all onboarding steps. Welcome to the team!'
                : onboardingStatus === 'in_progress'
                ? 'You are on track! Complete the remaining steps to finish your onboarding.'
                : 'Get started with your onboarding by completing the steps above.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateOnboardingPage;
