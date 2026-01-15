import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle, Download, AlertCircle } from 'lucide-react';

const HRExperienceLetterPage = () => {
  const [resignations, setResignations] = useState([]);
  const [selectedResignation, setSelectedResignation] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [letters, setLetters] = useState([]);

  const [formData, setFormData] = useState({
    designation: '',
    department: '',
    joining_date: '',
    leaving_date: '',
    strengths: [],
    performance_rating: 'good',
    achievements: [],
    rehire_eligible: true,
    additional_comments: ''
  });

  const [strengthInput, setStrengthInput] = useState('');
  const [achievementInput, setAchievementInput] = useState('');

  useEffect(() => {
    fetchSettledResignations();
    fetchExperienceLetters();
  }, []);

  const fetchSettledResignations = async () => {
    try {
      const response = await fetch('/api/offboarding/resignations?status=accepted');
      if (response.ok) {
        const data = await response.json();
        setResignations(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching resignations:', error);
    }
  };

  const fetchExperienceLetters = async () => {
    try {
      const response = await fetch('/api/offboarding/experience-letters');
      if (response.ok) {
        const data = await response.json();
        setLetters(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching letters:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const addStrength = () => {
    if (strengthInput.trim()) {
      setFormData({
        ...formData,
        strengths: [...formData.strengths, strengthInput.trim()]
      });
      setStrengthInput('');
    }
  };

  const removeStrength = (index) => {
    setFormData({
      ...formData,
      strengths: formData.strengths.filter((_, i) => i !== index)
    });
  };

  const addAchievement = () => {
    if (achievementInput.trim()) {
      setFormData({
        ...formData,
        achievements: [...(formData.achievements || []), achievementInput.trim()]
      });
      setAchievementInput('');
    }
  };

  const removeAchievement = (index) => {
    setFormData({
      ...formData,
      achievements: (formData.achievements || []).filter((_, i) => i !== index)
    });
  };

  const handleGenerateLetter = async () => {
    if (!formData.designation || !formData.department || !formData.joining_date || !formData.leaving_date) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.strengths.length === 0) {
      setError('Please add at least one strength');
      return;
    }

    setLoading(true);
    setError('');

    const letterData = {
      employee_id: selectedResignation.employee_id,
      resignation_id: selectedResignation._id,
      designation: formData.designation,
      department: formData.department,
      joining_date: formData.joining_date,
      leaving_date: formData.leaving_date,
      strengths: formData.strengths,
      performance_rating: formData.performance_rating,
      achievements: formData.achievements || [],
      rehire_eligible: formData.rehire_eligible,
      additional_comments: formData.additional_comments
    };

    try {
      const response = await fetch('/api/offboarding/experience-letter/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(letterData)
      });

      if (response.ok) {
        alert('Experience letter generated successfully!');
        setShowForm(false);
        setSelectedResignation(null);
        resetForm();
        fetchExperienceLetters();
      } else {
        const error = await response.json();
        setError(error.detail || 'Failed to generate letter');
      }
    } catch (error) {
      setError('Error generating letter: ' + error.message);
    }
    setLoading(false);
  };

  const resetForm = () => {
    setFormData({
      designation: '',
      department: '',
      joining_date: '',
      leaving_date: '',
      strengths: [],
      performance_rating: 'good',
      achievements: [],
      rehire_eligible: true,
      additional_comments: ''
    });
    setStrengthInput('');
    setAchievementInput('');
  };

  const ExperienceLetterForm = () => (
    showForm && selectedResignation && (
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <FileText className="text-blue-500" />
          Generate Experience Letter
        </h3>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Designation */}
          <div>
            <label className="block text-sm font-semibold mb-2">Designation *</label>
            <input
              type="text"
              name="designation"
              value={formData.designation}
              onChange={handleInputChange}
              placeholder="e.g., Senior Developer"
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Department */}
          <div>
            <label className="block text-sm font-semibold mb-2">Department *</label>
            <input
              type="text"
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              placeholder="e.g., Engineering"
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Joining Date */}
          <div>
            <label className="block text-sm font-semibold mb-2">Joining Date *</label>
            <input
              type="date"
              name="joining_date"
              value={formData.joining_date}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Leaving Date */}
          <div>
            <label className="block text-sm font-semibold mb-2">Leaving Date *</label>
            <input
              type="date"
              name="leaving_date"
              value={formData.leaving_date}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Performance Rating */}
          <div>
            <label className="block text-sm font-semibold mb-2">Performance Rating</label>
            <select
              name="performance_rating"
              value={formData.performance_rating}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="excellent">Excellent</option>
              <option value="good">Good</option>
              <option value="average">Average</option>
              <option value="below_average">Below Average</option>
            </select>
          </div>

          {/* Rehire Eligible */}
          <div className="flex items-center">
            <input
              type="checkbox"
              name="rehire_eligible"
              checked={formData.rehire_eligible}
              onChange={handleInputChange}
              className="w-4 h-4 border rounded"
            />
            <label className="ml-2 text-sm font-semibold">Eligible for Rehire</label>
          </div>
        </div>

        {/* Strengths */}
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-2">Key Strengths *</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={strengthInput}
              onChange={(e) => setStrengthInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addStrength()}
              placeholder="Add a strength and press Enter"
              className="flex-1 px-3 py-2 border rounded"
            />
            <button
              type="button"
              onClick={addStrength}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.strengths.map((strength, index) => (
              <div key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                {strength}
                <button
                  onClick={() => removeStrength(index)}
                  className="font-bold hover:text-red-600"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-2">Key Achievements</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={achievementInput}
              onChange={(e) => setAchievementInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addAchievement()}
              placeholder="Add an achievement and press Enter"
              className="flex-1 px-3 py-2 border rounded"
            />
            <button
              type="button"
              onClick={addAchievement}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {(formData.achievements || []).map((achievement, index) => (
              <div key={index} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                {achievement}
                <button
                  onClick={() => removeAchievement(index)}
                  className="font-bold hover:text-red-600"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Comments */}
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-2">Additional Comments</label>
          <textarea
            name="additional_comments"
            value={formData.additional_comments}
            onChange={handleInputChange}
            rows="3"
            placeholder="Add any additional comments..."
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleGenerateLetter}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate Letter'}
          </button>
          <button
            onClick={() => {
              setShowForm(false);
              setSelectedResignation(null);
              resetForm();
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
      {resignations.length === 0 ? (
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
                <th className="px-4 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {resignations.map((resignation) => (
                <tr key={resignation._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold">{resignation.employee_id}</td>
                  <td className="px-4 py-3">{new Date(resignation.last_working_day).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        setSelectedResignation(resignation);
                        setShowForm(true);
                      }}
                      className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      Generate Letter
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

  const LettersList = () => (
    <div className="space-y-4">
      {letters.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No experience letters generated yet
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {letters.map((letter) => (
            <div key={letter._id} className="border rounded-lg p-4 hover:shadow-lg">
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold">{letter.employee_id}</h4>
                <FileText className="text-blue-500" size={20} />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Designation:</span>
                  <span>{letter.designation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Department:</span>
                  <span>{letter.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Rating:</span>
                  <span className="capitalize">{letter.performance_rating}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Rehire Eligible:</span>
                  <span>{letter.rehire_eligible ? 'Yes' : 'No'}</span>
                </div>
              </div>
              <button className="w-full mt-3 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm flex items-center justify-center gap-2">
                <Download size={16} />
                Download
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <FileText className="text-blue-500" size={32} />
          Experience Letter Management
        </h1>
      </div>

      <ExperienceLetterForm />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pending Resignations */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Pending Letters</h2>
          <ResignationsList />
        </div>

        {/* Generated Letters */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Generated Letters</h2>
          <LettersList />
        </div>
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Experience Letter Guide:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Include key strengths demonstrated by the employee</li>
          <li>• Highlight major achievements and contributions</li>
          <li>• Provide honest performance rating</li>
          <li>• Specify if the employee is eligible for rehiring</li>
          <li>• Add any additional context or recommendations</li>
        </ul>
      </div>
    </div>
  );
};

export default HRExperienceLetterPage;
