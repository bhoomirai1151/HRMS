import React, { useState, useEffect } from 'react';
import { DollarSign, CheckCircle, AlertCircle } from 'lucide-react';

const HRFinalSettlementPage = () => {
  const [resignations, setResignations] = useState([]);
  const [selectedResignation, setSelectedResignation] = useState(null);
  const [settlement, setSettlement] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [error, setError] = useState('');
  const [paymentDetails, setPaymentDetails] = useState({
    payment_method: 'bank_transfer',
    bank_account: '',
    settlement_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchAcceptedResignations();
  }, []);

  const fetchAcceptedResignations = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/offboarding/resignations?status=accepted');
      if (response.ok) {
        const data = await response.json();
        setResignations(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching resignations:', error);
      setError('Failed to load resignations');
    }
    setLoading(false);
  };

  const handleCalculateSettlement = async (resignationId) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/offboarding/settlement/calculate/${resignationId}`);
      if (response.ok) {
        const data = await response.json();
        setSettlement({
          settlement_breakdown: data.data,
          resignation_id: resignationId
        });
        setShowCalculator(true);
      }
    } catch (error) {
      setError('Failed to calculate settlement: ' + error.message);
    }
    setLoading(false);
  };

  const handleCreateSettlement = async () => {
    if (!settlement) return;

    setLoading(true);
    setError('');

    const settlementData = {
      employee_id: selectedResignation.employee_id,
      resignation_id: settlement.resignation_id,
      settlement_breakdown: settlement.settlement_breakdown,
      tax_amount: settlement.settlement_breakdown.deductions,
      net_amount: settlement.settlement_breakdown.net_amount,
      settlement_date: paymentDetails.settlement_date,
      payment_method: paymentDetails.payment_method,
      bank_account: paymentDetails.bank_account,
      notes: ''
    };

    try {
      const response = await fetch('/api/offboarding/settlement/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settlementData)
      });

      if (response.ok) {
        const data = await response.json();
        alert('Settlement created successfully!');
        setShowCalculator(false);
        setSettlement(null);
        setShowApprovalForm(false);
        setSelectedResignation(null);
      } else {
        const error = await response.json();
        setError(error.detail || 'Failed to create settlement');
      }
    } catch (error) {
      setError('Error creating settlement: ' + error.message);
    }
    setLoading(false);
  };

  const SettlementCalculator = () => (
    settlement && showCalculator && (
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <DollarSign className="text-green-500" />
          Settlement Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Basic Salary */}
          <div className="border rounded p-4">
            <p className="text-gray-600 text-sm">Basic Salary</p>
            <p className="text-2xl font-bold">₹ {settlement.settlement_breakdown.basic_salary?.toFixed(2) || '0.00'}</p>
          </div>

          {/* Earned Leave */}
          <div className="border rounded p-4">
            <p className="text-gray-600 text-sm">Earned Leave Payout</p>
            <p className="text-2xl font-bold">₹ {settlement.settlement_breakdown.earned_leave_payout?.toFixed(2) || '0.00'}</p>
          </div>

          {/* Performance Bonus */}
          <div className="border rounded p-4">
            <p className="text-gray-600 text-sm">Performance Bonus</p>
            <p className="text-2xl font-bold">₹ {settlement.settlement_breakdown.performance_bonus?.toFixed(2) || '0.00'}</p>
          </div>

          {/* Gratuity */}
          <div className="border rounded p-4">
            <p className="text-gray-600 text-sm">Gratuity</p>
            <p className="text-2xl font-bold">₹ {settlement.settlement_breakdown.gratuity?.toFixed(2) || '0.00'}</p>
          </div>

          {/* Other Allowances */}
          <div className="border rounded p-4">
            <p className="text-gray-600 text-sm">Other Allowances</p>
            <p className="text-2xl font-bold">₹ {settlement.settlement_breakdown.other_allowances?.toFixed(2) || '0.00'}</p>
          </div>

          {/* Deductions */}
          <div className="border rounded p-4 bg-red-50">
            <p className="text-gray-600 text-sm">Deductions (TDS)</p>
            <p className="text-2xl font-bold text-red-600">- ₹ {settlement.settlement_breakdown.deductions?.toFixed(2) || '0.00'}</p>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-green-50 border-2 border-green-200 rounded p-4 mb-6">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-lg">Net Settlement Amount</h4>
            <p className="text-3xl font-bold text-green-600">₹ {settlement.settlement_breakdown.net_amount?.toFixed(2) || '0.00'}</p>
          </div>
        </div>

        {/* Payment Details Form */}
        <div className="space-y-4 mb-6 bg-gray-50 p-4 rounded">
          <h4 className="font-semibold">Payment Details</h4>
          
          <div>
            <label className="block text-sm font-semibold mb-2">Payment Method *</label>
            <select
              value={paymentDetails.payment_method}
              onChange={(e) => setPaymentDetails({ ...paymentDetails, payment_method: e.target.value })}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
              <option value="cash">Cash</option>
            </select>
          </div>

          {paymentDetails.payment_method === 'bank_transfer' && (
            <div>
              <label className="block text-sm font-semibold mb-2">Bank Account *</label>
              <input
                type="text"
                placeholder="Enter employee bank account details"
                value={paymentDetails.bank_account}
                onChange={(e) => setPaymentDetails({ ...paymentDetails, bank_account: e.target.value })}
                className="w-full px-3 py-2 border rounded"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-2">Settlement Date *</label>
            <input
              type="date"
              value={paymentDetails.settlement_date}
              onChange={(e) => setPaymentDetails({ ...paymentDetails, settlement_date: e.target.value })}
              className="w-full px-3 py-2 border rounded"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleCreateSettlement}
            disabled={loading || (paymentDetails.payment_method === 'bank_transfer' && !paymentDetails.bank_account)}
            className="flex-1 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Settlement Record'}
          </button>
          <button
            onClick={() => {
              setShowCalculator(false);
              setSettlement(null);
            }}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>
    )
  );

  const ResignationsList = () => (
    <div className="space-y-4">
      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : resignations.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No accepted resignations found
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">Employee</th>
                <th className="px-4 py-2 text-left">Last Working Day</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {resignations.map((resignation) => (
                <tr key={resignation._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold">{resignation.employee_id}</td>
                  <td className="px-4 py-3">{new Date(resignation.last_working_day).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                      Accepted
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        setSelectedResignation(resignation);
                        handleCalculateSettlement(resignation._id);
                      }}
                      className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      Calculate Settlement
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

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <DollarSign className="text-green-500" size={32} />
          Final Settlement Management
        </h1>
      </div>

      <SettlementCalculator />

      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <h2 className="text-xl font-bold mb-4">Accepted Resignations Pending Settlement</h2>
          <ResignationsList />
        </div>
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Settlement Process:</h3>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Employee resignation is accepted by HR</li>
          <li>Settlement amount is calculated based on salary structure and leaves</li>
          <li>Settlement record is created and approved</li>
          <li>Payment is processed through selected method</li>
          <li>Final settlement is marked as completed</li>
        </ol>
      </div>
    </div>
  );
};

export default HRFinalSettlementPage;
