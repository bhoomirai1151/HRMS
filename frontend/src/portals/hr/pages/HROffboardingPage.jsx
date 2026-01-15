import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Clock, FileText, DollarSign, LogOut } from 'lucide-react';

const HROffboardingPage = () => {
  const [activeTab, setActiveTab] = useState('resignations');
  const [resignations, setResignations] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedResignation, setSelectedResignation] = useState(null);
  const [showResignationDetail, setShowResignationDetail] = useState(false);

  useEffect(() => {
    fetchResignations();
  }, []);

  const fetchResignations = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      console.log('Token:', token ? 'present' : 'missing');
      const response = await fetch('http://localhost:8000/api/offboarding/resignations/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setResignations(data.data || []);
      } else {
        const errorData = await response.json();
        console.error('API Error:', response.status, errorData);
      }
    } catch (error) {
      console.error('Error fetching resignations:', error);
    }
    setLoading(false);
  };

  const fetchSettlements = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:8000/api/offboarding/settlements', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setSettlements(data.data || []);
      } else {
        const errorData = await response.json();
        console.error('API Error:', response.status, errorData);
      }
    } catch (error) {
      console.error('Error fetching settlements:', error);
    }
    setLoading(false);
  };

  const handleAcceptResignation = async (resignationId) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://127.0.0.1:8000/api/offboarding/resignation/${resignationId}/accept`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        fetchResignations();
        alert('Resignation accepted successfully');
      } else {
        const errorData = await response.json();
        console.error('API Error:', response.status, errorData);
        alert('Error accepting resignation');
      }
    } catch (error) {
      console.error('Error accepting resignation:', error);
    }
  };

  const handleRejectResignation = async (resignationId) => {
    const reason = prompt('Enter reason for rejection:');
    if (!reason) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `http://127.0.0.1:8000/api/offboarding/resignation/${resignationId}/reject?reason=${encodeURIComponent(reason)}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      if (response.ok) {
        fetchResignations();
        alert('Resignation rejected');
      } else {
        const errorData = await response.json();
        console.error('API Error:', response.status, errorData);
        alert('Error rejecting resignation');
      }
    } catch (error) {
      console.error('Error rejecting resignation:', error);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      submitted: 'bg-blue-100 text-blue-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      withdrawn: 'bg-gray-100 text-gray-800',
      completed: 'bg-purple-100 text-purple-800',
      pending: 'bg-yellow-100 text-yellow-800',
      in_progress: 'bg-orange-100 text-orange-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const ResignationsList = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Pending Resignations</h3>
      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : resignations.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No resignations found</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">Employee</th>
                <th className="px-4 py-2 text-left">Resignation Date</th>
                <th className="px-4 py-2 text-left">Last Working Day</th>
                <th className="px-4 py-2 text-left">Reason</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {resignations.map((resignation) => (
                <tr key={resignation._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{resignation.employee_id}</td>
                  <td className="px-4 py-3">{new Date(resignation.resignation_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{new Date(resignation.last_working_day).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-sm">{resignation.reason}</td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-sm ${getStatusBadge(resignation.status)}`}>
                      {resignation.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        setSelectedResignation(resignation);
                        setShowResignationDetail(true);
                      }}
                      className="text-blue-600 hover:text-blue-800 hover:underline text-sm font-medium"
                    >
                      Review Request
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const SettlementsList = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Final Settlements</h3>
      {settlements.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No settlements found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settlements.map((settlement) => (
            <div key={settlement._id} className="border rounded-lg p-4 hover:shadow-lg">
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold">{settlement.employee_id}</h4>
                <span className={`px-2 py-1 rounded text-xs ${getStatusBadge(settlement.status)}`}>
                  {settlement.status}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Net Amount:</span>
                  <span className="font-semibold">₹ {settlement.net_amount?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Method:</span>
                  <span>{settlement.payment_method}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const StatsCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm">Pending Resignations</p>
            <p className="text-2xl font-bold">{resignations.filter(r => r.status === 'submitted').length}</p>
          </div>
          <LogOut className="text-blue-500" size={32} />
        </div>
      </div>
      
      <div className="bg-orange-50 p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm">In Progress</p>
            <p className="text-2xl font-bold">{resignations.filter(r => r.status === 'accepted').length}</p>
          </div>
          <Clock className="text-orange-500" size={32} />
        </div>
      </div>

      <div className="bg-green-50 p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm">Completed</p>
            <p className="text-2xl font-bold">{resignations.filter(r => r.status === 'completed').length}</p>
          </div>
          <CheckCircle className="text-green-500" size={32} />
        </div>
      </div>

      <div className="bg-purple-50 p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm">Settlements</p>
            <p className="text-2xl font-bold">{settlements.length}</p>
          </div>
          <DollarSign className="text-purple-500" size={32} />
        </div>
      </div>
    </div>
  );

  const ResignationDetailModal = () => (
    selectedResignation && showResignationDetail && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-2xl w-full max-h-90vh overflow-y-auto">
          <div className="sticky top-0 bg-gray-100 p-4 flex justify-between items-center">
            <h2 className="text-xl font-bold">Resignation Details</h2>
            <button
              onClick={() => setShowResignationDetail(false)}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>
          
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">Employee ID</label>
                <p className="font-semibold">{selectedResignation.employee_id}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Status</label>
                <p className={`px-2 py-1 rounded text-sm ${getStatusBadge(selectedResignation.status)}`}>
                  {selectedResignation.status}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Resignation Date</label>
                <p className="font-semibold">{new Date(selectedResignation.resignation_date).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Last Working Day</label>
                <p className="font-semibold">{new Date(selectedResignation.last_working_day).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Notice Period</label>
                <p className="font-semibold">{selectedResignation.notice_period_days} days</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Submitted At</label>
                <p className="font-semibold">{new Date(selectedResignation.submitted_at).toLocaleDateString()}</p>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600">Reason for Resignation</label>
              <p className="font-semibold">{selectedResignation.reason}</p>
            </div>

            {selectedResignation.comments && (
              <div>
                <label className="text-sm text-gray-600">Comments</label>
                <p className="font-semibold">{selectedResignation.comments}</p>
              </div>
            )}
          </div>

          <div className="bg-gray-50 p-4 flex gap-2">
            {selectedResignation.status === 'submitted' && (
              <>
                <button
                  onClick={() => {
                    handleAcceptResignation(selectedResignation._id);
                    setShowResignationDetail(false);
                  }}
                  className="flex-1 px-4 py-2 bg-green-50 text-green-700 border border-green-200 rounded hover:bg-green-100 font-medium"
                >
                  Accept
                </button>
                <button
                  onClick={() => {
                    handleRejectResignation(selectedResignation._id);
                    setShowResignationDetail(false);
                  }}
                  className="flex-1 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded hover:bg-red-100 font-medium"
                >
                  Reject
                </button>
              </>
            )}
            <button
              onClick={() => setShowResignationDetail(false)}
              className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 border border-gray-200 rounded hover:bg-gray-200 font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )
  );

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <LogOut className="text-red-500" size={32} />
          Exit & Offboarding Management
        </h1>
      </div>

      <StatsCards />

      <div className="bg-white rounded-lg shadow">
        <div className="flex border-b">
          <button
            onClick={() => {
              setActiveTab('resignations');
              fetchResignations();
            }}
            className={`px-6 py-3 font-semibold ${
              activeTab === 'resignations'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-600'
            }`}
          >
            Resignations
          </button>
          <button
            onClick={() => {
              setActiveTab('settlements');
              fetchSettlements();
            }}
            className={`px-6 py-3 font-semibold ${
              activeTab === 'settlements'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-600'
            }`}
          >
            Final Settlements
          </button>
          <button
            onClick={() => setActiveTab('checklist')}
            className={`px-6 py-3 font-semibold ${
              activeTab === 'checklist'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-600'
            }`}
          >
            Offboarding Checklist
          </button>
          <button
            onClick={() => setActiveTab('letters')}
            className={`px-6 py-3 font-semibold ${
              activeTab === 'letters'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-600'
            }`}
          >
            Experience Letters
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'resignations' && <ResignationsList />}
          {activeTab === 'settlements' && <SettlementsList />}
          {activeTab === 'checklist' && (
            <div className="text-center py-8 text-gray-500">
              Offboarding checklist management coming soon
            </div>
          )}
          {activeTab === 'letters' && (
            <div className="text-center py-8 text-gray-500">
              Experience letters management coming soon
            </div>
          )}
        </div>
      </div>

      <ResignationDetailModal />
    </div>
  );
};

export default HROffboardingPage;
