import React, { useState } from 'react';
import { LogOut, AlertCircle, CheckCircle } from 'lucide-react';

const EmployeeResignationPage = () => {
  const [formData, setFormData] = useState({
    resignation_date: new Date().toISOString().split('T')[0],
    last_working_day: '',
    reason: '',
    notice_period_days: 30,
    comments: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resignationId, setResignationId] = useState('');

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'number' ? parseInt(value) : value
    });
  };

  const calculateLastWorkingDay = (resignationDate, noticePeriod) => {
    const date = new Date(resignationDate);
    date.setDate(date.getDate() + noticePeriod);
    return date.toISOString().split('T')[0];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validation
    if (!formData.last_working_day) {
      const lastDay = calculateLastWorkingDay(formData.resignation_date, formData.notice_period_days);
      formData.last_working_day = lastDay;
    }

    if (!formData.reason.trim()) {
      setError('Please provide a reason for resignation');
      setLoading(false);
      return;
    }

    if (new Date(formData.last_working_day) <= new Date(formData.resignation_date)) {
      setError('Last working day must be after resignation date');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/offboarding/resignation/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const data = await response.json();
        setResignationId(data.data.id);
        setSubmitted(true);
      } else {
        const error = await response.json();
        setError(error.detail || 'Failed to submit resignation');
      }
    } catch (err) {
      setError('Error submitting resignation: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNoticeChange = (e) => {
    const noticeDays = parseInt(e.target.value);
    setFormData({
      ...formData,
      notice_period_days: noticeDays,
      last_working_day: calculateLastWorkingDay(formData.resignation_date, noticeDays)
    });
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <CheckCircle className="mx-auto mb-4 text-green-500" size={64} />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Resignation Submitted Successfully</h2>
            <p className="text-gray-600 mb-4">Your resignation has been submitted and is pending HR approval.</p>
            
            <div className="bg-gray-50 rounded p-4 mb-6 text-left">
              <h3 className="font-semibold text-gray-800 mb-3">Resignation Details:</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="text-gray-600">Resignation ID</label>
                  <p className="font-semibold text-gray-800">{resignationId}</p>
                </div>
                <div>
                  <label className="text-gray-600">Resignation Date</label>
                  <p className="font-semibold text-gray-800">{new Date(formData.resignation_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="text-gray-600">Last Working Day</label>
                  <p className="font-semibold text-gray-800">{new Date(formData.last_working_day).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="text-gray-600">Notice Period</label>
                  <p className="font-semibold text-gray-800">{formData.notice_period_days} days</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-6 text-left">
              <p className="text-sm text-blue-800">
                <strong>Next Steps:</strong> Your HR manager will review your resignation and take further action. 
                You'll be notified once your resignation is accepted or if any additional information is needed.
              </p>
            </div>

            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({
                  resignation_date: new Date().toISOString().split('T')[0],
                  last_working_day: '',
                  reason: '',
                  notice_period_days: 30,
                  comments: ''
                });
              }}
              className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Submit Another Resignation
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-500 to-orange-500 p-6 text-white">
            <div className="flex items-center gap-3">
              <LogOut size={32} />
              <div>
                <h1 className="text-3xl font-bold">Resignation Submission</h1>
                <p className="text-red-100">Formally notify your exit from the organization</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded flex gap-3 text-red-800">
                <AlertCircle size={20} className="flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Resignation Date */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Resignation Date *
                </label>
                <input
                  type="date"
                  name="resignation_date"
                  value={formData.resignation_date}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                <p className="text-sm text-gray-600 mt-1">Date when you're submitting this resignation</p>
              </div>

              {/* Notice Period */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Notice Period (Days) *
                </label>
                <select
                  name="notice_period_days"
                  value={formData.notice_period_days}
                  onChange={handleNoticeChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value={15}>15 Days</option>
                  <option value={30}>30 Days</option>
                  <option value={60}>60 Days</option>
                  <option value={90}>90 Days</option>
                </select>
                <p className="text-sm text-gray-600 mt-1">Standard notice period before exit</p>
              </div>

              {/* Last Working Day */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Last Working Day *
                </label>
                <input
                  type="date"
                  name="last_working_day"
                  value={formData.last_working_day}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                <p className="text-sm text-gray-600 mt-1">
                  Auto-calculated based on notice period. You can modify if needed.
                </p>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Reason for Resignation *
                </label>
                <select
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">Select a reason</option>
                  <option value="Better Opportunity">Better Opportunity</option>
                  <option value="Higher Salary">Higher Salary</option>
                  <option value="Work Environment">Work Environment</option>
                  <option value="Personal Reasons">Personal Reasons</option>
                  <option value="Family Relocation">Family Relocation</option>
                  <option value="Health Reasons">Health Reasons</option>
                  <option value="Further Studies">Further Studies</option>
                  <option value="Other">Other</option>
                </select>
                <p className="text-sm text-gray-600 mt-1">Please select the primary reason for your resignation</p>
              </div>

              {/* Comments */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Additional Comments (Optional)
                </label>
                <textarea
                  name="comments"
                  value={formData.comments}
                  onChange={handleInputChange}
                  rows="4"
                  placeholder="Share any additional details or feedback..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              {/* Summary */}
              <div className="bg-gray-50 border border-gray-200 rounded p-4">
                <h3 className="font-semibold text-gray-800 mb-3">Resignation Summary:</h3>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex justify-between">
                    <span>Resignation Date:</span>
                    <span className="font-semibold">{new Date(formData.resignation_date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Working Day:</span>
                    <span className="font-semibold">{new Date(formData.last_working_day).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Notice Period:</span>
                    <span className="font-semibold">{formData.notice_period_days} days</span>
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Submitting...' : 'Submit Resignation'}
                </button>
                <button
                  type="button"
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>

            {/* Info Box */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded p-4">
              <h4 className="font-semibold text-blue-900 mb-2">Important Information:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Your resignation will be reviewed by HR and your manager</li>
                <li>• You'll receive notifications on the status of your resignation</li>
                <li>• Final settlement will be processed after approval</li>
                <li>• Experience letter will be issued during offboarding</li>
                <li>• Please coordinate with your manager for knowledge transfer</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeResignationPage;
