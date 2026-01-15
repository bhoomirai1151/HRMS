import React, { useState, useEffect } from 'react';
import { Save, AlertCircle } from 'lucide-react';

const BankDetailsForm = ({ candidateId, onSubmitComplete }) => {
  const [formData, setFormData] = useState({
    account_holder_name: '',
    bank_name: '',
    account_number: '',
    account_type: 'savings',
    ifsc_code: '',
    branch_name: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [existingData, setExistingData] = useState(null);

  useEffect(() => {
    fetchBankDetails();
  }, []);

  const fetchBankDetails = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `http://127.0.0.1:8000/api/candidate/onboarding/bank-details?candidate_id=${candidateId}`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      const data = await response.json();
      if (data.success && data.data) {
        setExistingData(data.data);
        setFormData({
          account_holder_name: data.data.account_holder_name || '',
          bank_name: data.data.bank_name || '',
          account_number: data.data.account_number || '',
          account_type: data.data.account_type || 'savings',
          ifsc_code: data.data.ifsc_code || '',
          branch_name: data.data.branch_name || ''
        });
      }
    } catch (error) {
      console.error('Error fetching bank details:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.account_holder_name || !formData.bank_name || !formData.account_number || !formData.ifsc_code) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const params = new URLSearchParams({
        candidate_id: candidateId,
        account_holder_name: formData.account_holder_name,
        bank_name: formData.bank_name,
        account_number: formData.account_number,
        account_type: formData.account_type,
        ifsc_code: formData.ifsc_code,
        branch_name: formData.branch_name
      });

      const response = await fetch(
        `http://127.0.0.1:8000/api/candidate/onboarding/bank-details?${params.toString()}`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Bank details saved successfully' });
        setTimeout(() => {
          onSubmitComplete && onSubmitComplete();
        }, 1500);
      } else {
        setMessage({ type: 'error', text: data.detail || 'Failed to save bank details' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {existingData?.verified && (
        <div className="p-3 bg-green-100 text-green-800 rounded flex items-center gap-2 text-sm">
          ✓ Your bank details have been verified
        </div>
      )}

      {message && (
        <div className={`p-3 rounded flex items-center gap-2 text-sm ${
          message.type === 'success'
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }`}>
          <AlertCircle className="w-4 h-4" />
          {message.text}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Account Holder Name *
        </label>
        <input
          type="text"
          name="account_holder_name"
          value={formData.account_holder_name}
          onChange={handleChange}
          disabled={existingData?.verified}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          placeholder="Full name as per bank records"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bank Name *
          </label>
          <input
            type="text"
            name="bank_name"
            value={formData.bank_name}
            onChange={handleChange}
            disabled={existingData?.verified}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            placeholder="e.g., HDFC Bank"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Account Type *
          </label>
          <select
            name="account_type"
            value={formData.account_type}
            onChange={handleChange}
            disabled={existingData?.verified}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          >
            <option value="savings">Savings</option>
            <option value="current">Current</option>
            <option value="salary">Salary</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Account Number *
        </label>
        <input
          type="text"
          name="account_number"
          value={formData.account_number}
          onChange={handleChange}
          disabled={existingData?.verified}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          placeholder="10-18 digit account number"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            IFSC Code *
          </label>
          <input
            type="text"
            name="ifsc_code"
            value={formData.ifsc_code}
            onChange={handleChange}
            disabled={existingData?.verified}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            placeholder="e.g., HDFC0000001"
            maxLength="11"
            style={{ textTransform: 'uppercase' }}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Branch Name
          </label>
          <input
            type="text"
            name="branch_name"
            value={formData.branch_name}
            onChange={handleChange}
            disabled={existingData?.verified}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            placeholder="e.g., Delhi Main Branch"
          />
        </div>
      </div>

      {!existingData?.verified && (
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 font-medium"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Saving...' : 'Save Bank Details'}
        </button>
      )}
    </form>
  );
};

export default BankDetailsForm;
