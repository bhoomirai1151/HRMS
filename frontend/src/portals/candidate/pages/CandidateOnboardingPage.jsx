import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle, AlertCircle, Upload, DollarSign, Calendar, ClipboardCheck } from 'lucide-react';
import DocumentUploadComponent from '../components/DocumentUploadComponent';
import BankDetailsForm from '../components/BankDetailsForm';
import { useAuth } from '../../../shared/hooks/useAuth';
import { candidateService } from '../../../services/candidateService';

const CandidateOnboardingPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('documents');
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [bankDetails, setBankDetails] = useState(null);
  const [joiningSummary, setJoiningSummary] = useState(null);
  const [onboardingStatus, setOnboardingStatus] = useState('not_started');
  const [offerAcceptance, setOfferAcceptance] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user?._id) {
      fetchOnboardingSummary();
    }
  }, [user]);

  const fetchOnboardingSummary = async () => {
    if (!user?._id) {
      setError('User not found. Please login again.');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await candidateService.getOnboardingData(user._id);
      
      if (response.success) {
        setDocuments(response.data.documents || []);
        setPolicies(response.data.policies || []);
        setBankDetails(response.data.bank_details);
        setJoiningSummary(response.data.joining_instructions);
        setOfferAcceptance(response.data.offer_acceptance);
        setOnboardingStatus(response.data.onboarding_status || 'not_started');
      } else {
        setError(response.message || 'Failed to load onboarding data');
      }
    } catch (error) {
      console.error('Error fetching onboarding:', error);
      setError('Failed to load onboarding data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePolicyAcknowledge = async (policyType) => {
    if (!user?._id) return;
    
    try {
      const response = await candidateService.acknowledgePolicyPolicy(user._id, policyType);
      if (response.success) {
        fetchOnboardingSummary();
      } else {
        setError(response.message || 'Failed to acknowledge policy');
      }
    } catch (error) {
      console.error('Error acknowledging policy:', error);
      setError('Failed to acknowledge policy. Please try again.');
    }
  };

  const handleJoiningAcknowledge = async () => {
    if (!user?._id) return;
    
    try {
      const response = await candidateService.acknowledgeJoining(user._id);
      if (response.success) {
        fetchOnboardingSummary();
      } else {
        setError(response.message || 'Failed to acknowledge joining instructions');
      }
    } catch (error) {
      console.error('Error acknowledging joining:', error);
      setError('Failed to acknowledge joining instructions. Please try again.');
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
            <p className="text-sm text-blue-800 mt-1">Please upload the documents requested by HR</p>
          </div>
        </div>
      </div>

      {documents && documents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documents.map((doc) => {
            const docType = doc.document_type || doc.doc_type || 'Document';
            return (
              <div key={doc._id || doc.id || docType} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-semibold text-gray-700">{docType}</span>
                  {doc.uploaded_at || doc.upload_date ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-yellow-600" />
                  )}
                </div>
                
                {doc.uploaded_at || doc.upload_date ? (
                  <div className="text-sm text-green-600 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Uploaded on {new Date(doc.uploaded_at || doc.upload_date).toLocaleDateString()}
                    {(doc.verified || doc.status === 'verified') && <span className="text-green-700 font-medium ml-2">✓ Verified</span>}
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
      ) : (
        <div className="border border-dashed border-gray-300 rounded-lg p-8 text-center">
          <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">HR hasn't requested any documents yet. Check back soon!</p>
        </div>
      )}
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

      {policies && policies.length > 0 ? (
        <div className="space-y-3">
          {policies.map((policy) => (
            <div
              key={policy._id}
              className="border rounded-lg p-4 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{policy.policy_type}</h4>
                  <p className="text-sm text-gray-600 mt-1">{policy.description || 'Important company policy'}</p>
                </div>
                <div className="flex-shrink-0">
                  {policy.acknowledged ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <button
                      onClick={() => handlePolicyAcknowledge(policy.policy_type)}
                      className="px-4 py-2 text-white text-sm rounded transition"
                      style={{backgroundColor: '#000116'}}
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
              {policy.acknowledged && (
                <p className="text-xs text-green-600 mt-2">
                  ✓ Acknowledged on {new Date(policy.acknowledged_at).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-gray-300 rounded-lg p-8 text-center">
          <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">No policies available yet. HR will send them soon.</p>
        </div>
      )}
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
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{borderColor: '#000116'}}></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Error Display */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
          {error}
        </div>
      )}
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Onboarding Checklist</h1>
        <p className="text-gray-600">Complete all steps to get ready for your joining</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Overall Progress</h3>
          <span className="text-lg font-bold" style={{color: '#000116'}}>{Math.round(progressPercent)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="h-3 rounded-full transition-all duration-300"
            style={{backgroundColor: '#000116', width: `${progressPercent}%`}}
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
                  ? 'border-b-2'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
              style={activeTab === tab.id ? {color: '#000116', borderColor: '#000116'} : {}}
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
