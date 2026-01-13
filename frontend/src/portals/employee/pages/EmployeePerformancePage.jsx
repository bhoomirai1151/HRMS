import { useState, useEffect } from 'react'
import performanceService from '../../../services/performanceService'

function EmployeePerformancePage() {
  const [activeTab, setActiveTab] = useState('goals')
  const [goals, setGoals] = useState([])
  const [appraisals, setAppraisals] = useState([])
  const [managerReviews, setManagerReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showSelfAppraisalModal, setShowSelfAppraisalModal] = useState(false)
  const [showCreateGoalModal, setShowCreateGoalModal] = useState(false)
  const [selectedAppraisal, setSelectedAppraisal] = useState(null)
  
  // Self-appraisal form data
  const [selfAppraisalData, setSelfAppraisalData] = useState({
    technical_skills: 3,
    communication: 3,
    teamwork: 3,
    leadership: 3,
    problem_solving: 3,
    attendance: 3,
    achievements: '',
    challenges: '',
    future_goals: '',
    comments: ''
  })

  // Goal form data
  const [goalData, setGoalData] = useState({
    title: '',
    description: '',
    category: 'performance',
    priority: 'medium',
    start_date: '',
    due_date: '',
    kpis: ['']
  })

  useEffect(() => {
    loadPerformanceData()
  }, [])

  const loadPerformanceData = async () => {
    setLoading(true)
    try {
      // Get current employee ID from localStorage
      const sessionStr = localStorage.getItem('hrms_session')
      if (!sessionStr) {
        console.error('No session found')
        setLoading(false)
        return
      }
      
      const session = JSON.parse(sessionStr)
      const employeeId = session._id
      
      console.log('Loading performance data for employee:', employeeId)

      const [goalsRes, appraisalsRes, reviewsRes] = await Promise.all([
        performanceService.getEmployeeGoals(employeeId),
        performanceService.getEmployeeAppraisals(employeeId),
        performanceService.getEmployeeManagerReviews(employeeId)
      ])

      if (goalsRes.success) setGoals(goalsRes.data)
      if (appraisalsRes.success) setAppraisals(appraisalsRes.data)
      if (reviewsRes.success) setManagerReviews(reviewsRes.data)
    } catch (error) {
      console.error('Failed to load performance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelfAppraisalSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const sessionStr = localStorage.getItem('hrms_session')
      if (!sessionStr) {
        alert('Session expired. Please login again.')
        return
      }
      
      const session = JSON.parse(sessionStr)
      const employeeId = session._id

      // Create self-appraisal as a draft appraisal
      const appraisalData = {
        employee_id: employeeId,
        appraisal_period: new Date().toISOString().slice(0, 7), // YYYY-MM format
        review_type: 'self_appraisal',
        review_date: new Date().toISOString().split('T')[0],
        technical_skills: selfAppraisalData.technical_skills,
        communication: selfAppraisalData.communication,
        teamwork: selfAppraisalData.teamwork,
        leadership: selfAppraisalData.leadership,
        problem_solving: selfAppraisalData.problem_solving,
        attendance: selfAppraisalData.attendance,
        achievements: selfAppraisalData.achievements,
        challenges: selfAppraisalData.challenges,
        future_goals: selfAppraisalData.future_goals,
        comments: selfAppraisalData.comments,
        status: 'submitted'
      }

      const result = await performanceService.createAppraisal(appraisalData)
      
      if (result.success) {
        alert('Self-appraisal submitted successfully!')
        setShowSelfAppraisalModal(false)
        loadPerformanceData()
        // Reset form
        setSelfAppraisalData({
          technical_skills: 3,
          communication: 3,
          teamwork: 3,
          leadership: 3,
          problem_solving: 3,
          attendance: 3,
          achievements: '',
          challenges: '',
          future_goals: '',
          comments: ''
        })
      } else {
        alert('Failed to submit self-appraisal: ' + result.message)
      }
    } catch (error) {
      console.error('Error submitting self-appraisal:', error)
      alert('Failed to submit self-appraisal')
    }
  }

  const handleCreateGoal = async (e) => {
    e.preventDefault()
    
    try {
      const sessionStr = localStorage.getItem('hrms_session')
      if (!sessionStr) {
        alert('Session expired. Please login again.')
        return
      }
      
      const session = JSON.parse(sessionStr)
      const employeeId = session._id

      // Filter out empty KPIs
      const filteredKpis = goalData.kpis.filter(kpi => kpi.trim() !== '')

      const goalPayload = {
        employee_id: employeeId,
        title: goalData.title,
        description: goalData.description,
        category: goalData.category,
        priority: goalData.priority,
        start_date: new Date(goalData.start_date).toISOString(),
        due_date: new Date(goalData.due_date).toISOString(),
        kpis: filteredKpis,
        status: 'not_started',
        progress: 0
      }

      const result = await performanceService.createGoal(goalPayload)
      
      if (result.success) {
        alert('Goal created successfully!')
        setShowCreateGoalModal(false)
        loadPerformanceData()
        // Reset form
        setGoalData({
          title: '',
          description: '',
          category: 'performance',
          priority: 'medium',
          start_date: '',
          due_date: '',
          kpis: ['']
        })
      } else {
        alert('Failed to create goal: ' + result.message)
      }
    } catch (error) {
      console.error('Error creating goal:', error)
      alert('Failed to create goal')
    }
  }

  const handleAddKpi = () => {
    setGoalData({ ...goalData, kpis: [...goalData.kpis, ''] })
  }

  const handleRemoveKpi = (index) => {
    const newKpis = goalData.kpis.filter((_, i) => i !== index)
    setGoalData({ ...goalData, kpis: newKpis })
  }

  const handleKpiChange = (index, value) => {
    const newKpis = [...goalData.kpis]
    newKpis[index] = value
    setGoalData({ ...goalData, kpis: newKpis })
  }

  const getStatusColor = (status) => {
    const colors = {
      'not_started': 'bg-gray-100 text-gray-800',
      'in_progress': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800',
      'draft': 'bg-gray-100 text-gray-800',
      'submitted': 'bg-blue-100 text-blue-800',
      'under_review': 'bg-yellow-100 text-yellow-800',
      'acknowledged': 'bg-green-100 text-green-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getPriorityColor = (priority) => {
    const colors = {
      'low': 'bg-gray-100 text-gray-800',
      'medium': 'bg-blue-100 text-blue-800',
      'high': 'bg-orange-100 text-orange-800',
      'critical': 'bg-red-100 text-red-800'
    }
    return colors[priority] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading performance data...</div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">My Performance</h1>
        <p className="text-gray-600">Track your goals, appraisals, and feedback</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 mb-1">Total Goals</div>
          <div className="text-2xl font-bold text-gray-900">{goals.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 mb-1">Completed Goals</div>
          <div className="text-2xl font-bold text-green-600">
            {goals.filter(g => g.status === 'completed').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 mb-1">Appraisals</div>
          <div className="text-2xl font-bold text-blue-600">{appraisals.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600 mb-1">Manager Reviews</div>
          <div className="text-2xl font-bold text-purple-600">{managerReviews.length}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('goals')}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'goals'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Goals ({goals.length})
            </button>
            <button
              onClick={() => setActiveTab('appraisals')}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'appraisals'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Appraisals ({appraisals.length})
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'reviews'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Manager Reviews ({managerReviews.length})
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Goals Tab */}
          {activeTab === 'goals' && (
            <div>
              <div className="mb-4">
                <button
                  onClick={() => setShowCreateGoalModal(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Create New Goal
                </button>
              </div>

              {goals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No goals yet. Create your first goal!
                </div>
              ) : (
                <div className="space-y-4">
                  {goals.map((goal) => (
                    <div key={goal._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{goal.title}</h3>
                        <div className="flex gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(goal.status)}`}>
                            {goal.status.replace('_', ' ').toUpperCase()}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(goal.priority)}`}>
                            {goal.priority.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-gray-600 mb-3">{goal.description}</p>
                      
                      <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                        <div>
                          <span className="text-gray-500">Category:</span>
                          <span className="ml-2 font-medium">{goal.category}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Due Date:</span>
                          <span className="ml-2 font-medium">{new Date(goal.due_date).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">Progress</span>
                          <span className="font-medium">{goal.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                      </div>

                      {goal.kpis && goal.kpis.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Key Performance Indicators:</h4>
                          <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                            {goal.kpis.map((kpi, index) => (
                              <li key={index}>{kpi}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {goal.notes && (
                        <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                          <span className="font-medium text-gray-700">Notes: </span>
                          <span className="text-gray-600">{goal.notes}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Appraisals Tab */}
          {activeTab === 'appraisals' && (
            <div>
              <div className="mb-4">
                <button
                  onClick={() => setShowSelfAppraisalModal(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Submit Self Appraisal
                </button>
              </div>

              {appraisals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No appraisals yet. Submit your first self-appraisal!
                </div>
              ) : (
                <div className="space-y-4">
                  {appraisals.map((appraisal) => (
                    <div key={appraisal._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {appraisal.review_type === 'self_appraisal' ? 'Self Appraisal' : appraisal.review_type}
                          </h3>
                          <p className="text-sm text-gray-600">Period: {appraisal.appraisal_period}</p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appraisal.status)}`}>
                            {appraisal.status.replace('_', ' ').toUpperCase()}
                          </span>
                          {appraisal.overall_rating && (
                            <div className="text-lg font-bold text-blue-600">
                              {appraisal.overall_rating.toFixed(1)}/5.0
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                        {appraisal.technical_skills && (
                          <div className="text-sm">
                            <span className="text-gray-600">Technical Skills:</span>
                            <span className="ml-2 font-medium">{appraisal.technical_skills}/5</span>
                          </div>
                        )}
                        {appraisal.communication && (
                          <div className="text-sm">
                            <span className="text-gray-600">Communication:</span>
                            <span className="ml-2 font-medium">{appraisal.communication}/5</span>
                          </div>
                        )}
                        {appraisal.teamwork && (
                          <div className="text-sm">
                            <span className="text-gray-600">Teamwork:</span>
                            <span className="ml-2 font-medium">{appraisal.teamwork}/5</span>
                          </div>
                        )}
                        {appraisal.leadership && (
                          <div className="text-sm">
                            <span className="text-gray-600">Leadership:</span>
                            <span className="ml-2 font-medium">{appraisal.leadership}/5</span>
                          </div>
                        )}
                        {appraisal.problem_solving && (
                          <div className="text-sm">
                            <span className="text-gray-600">Problem Solving:</span>
                            <span className="ml-2 font-medium">{appraisal.problem_solving}/5</span>
                          </div>
                        )}
                        {appraisal.attendance && (
                          <div className="text-sm">
                            <span className="text-gray-600">Attendance:</span>
                            <span className="ml-2 font-medium">{appraisal.attendance}/5</span>
                          </div>
                        )}
                      </div>

                      {appraisal.achievements && (
                        <div className="mb-2">
                          <p className="text-sm font-medium text-gray-700">Achievements:</p>
                          <p className="text-sm text-gray-600">{appraisal.achievements}</p>
                        </div>
                      )}

                      {appraisal.challenges && (
                        <div className="mb-2">
                          <p className="text-sm font-medium text-gray-700">Challenges:</p>
                          <p className="text-sm text-gray-600">{appraisal.challenges}</p>
                        </div>
                      )}

                      {appraisal.future_goals && (
                        <div className="mb-2">
                          <p className="text-sm font-medium text-gray-700">Future Goals:</p>
                          <p className="text-sm text-gray-600">{appraisal.future_goals}</p>
                        </div>
                      )}

                      {appraisal.comments && (
                        <div className="p-3 bg-gray-50 rounded text-sm">
                          <span className="font-medium text-gray-700">Comments: </span>
                          <span className="text-gray-600">{appraisal.comments}</span>
                        </div>
                      )}

                      <div className="mt-3 text-xs text-gray-500">
                        Review Date: {new Date(appraisal.review_date).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Manager Reviews Tab */}
          {activeTab === 'reviews' && (
            <div>
              {managerReviews.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No manager reviews yet
                </div>
              ) : (
                <div className="space-y-4">
                  {managerReviews.map((review) => (
                    <div key={review._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">Manager Review</h3>
                          <p className="text-sm text-gray-600">Period: {review.review_period}</p>
                          {review.manager_name && (
                            <p className="text-sm text-gray-600">By: {review.manager_name}</p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(review.status)}`}>
                            {review.status.replace('_', ' ').toUpperCase()}
                          </span>
                          {review.overall_performance && (
                            <div className="text-lg font-bold text-purple-600">
                              {review.overall_performance.toFixed(1)}/5.0
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                        {review.work_quality && (
                          <div className="text-sm">
                            <span className="text-gray-600">Work Quality:</span>
                            <span className="ml-2 font-medium">{review.work_quality}/5</span>
                          </div>
                        )}
                        {review.productivity && (
                          <div className="text-sm">
                            <span className="text-gray-600">Productivity:</span>
                            <span className="ml-2 font-medium">{review.productivity}/5</span>
                          </div>
                        )}
                        {review.initiative && (
                          <div className="text-sm">
                            <span className="text-gray-600">Initiative:</span>
                            <span className="ml-2 font-medium">{review.initiative}/5</span>
                          </div>
                        )}
                        {review.reliability && (
                          <div className="text-sm">
                            <span className="text-gray-600">Reliability:</span>
                            <span className="ml-2 font-medium">{review.reliability}/5</span>
                          </div>
                        )}
                        {review.adaptability && (
                          <div className="text-sm">
                            <span className="text-gray-600">Adaptability:</span>
                            <span className="ml-2 font-medium">{review.adaptability}/5</span>
                          </div>
                        )}
                        {review.professionalism && (
                          <div className="text-sm">
                            <span className="text-gray-600">Professionalism:</span>
                            <span className="ml-2 font-medium">{review.professionalism}/5</span>
                          </div>
                        )}
                      </div>

                      {review.strengths && (
                        <div className="mb-2">
                          <p className="text-sm font-medium text-gray-700">Strengths:</p>
                          <p className="text-sm text-gray-600">{review.strengths}</p>
                        </div>
                      )}

                      {review.areas_for_improvement && (
                        <div className="mb-2">
                          <p className="text-sm font-medium text-gray-700">Areas for Improvement:</p>
                          <p className="text-sm text-gray-600">{review.areas_for_improvement}</p>
                        </div>
                      )}

                      {review.feedback && (
                        <div className="p-3 bg-gray-50 rounded text-sm">
                          <span className="font-medium text-gray-700">Feedback: </span>
                          <span className="text-gray-600">{review.feedback}</span>
                        </div>
                      )}

                      <div className="mt-3 text-xs text-gray-500">
                        Review Date: {new Date(review.review_date).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Self Appraisal Modal */}
      {showSelfAppraisalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <h2 className="text-xl font-bold text-gray-900">Submit Self Appraisal</h2>
            </div>

            <form onSubmit={handleSelfAppraisalSubmit} className="p-6">
              {/* Rating Scale */}
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700 mb-2">Rating Scale:</p>
                <div className="grid grid-cols-5 gap-2 text-xs text-gray-600">
                  <div>1 - Poor</div>
                  <div>2 - Below Average</div>
                  <div>3 - Average</div>
                  <div>4 - Good</div>
                  <div>5 - Excellent</div>
                </div>
              </div>

              {/* Rating Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Technical Skills *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={selfAppraisalData.technical_skills}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, technical_skills: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Communication *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={selfAppraisalData.communication}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, communication: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Teamwork *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={selfAppraisalData.teamwork}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, teamwork: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Leadership *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={selfAppraisalData.leadership}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, leadership: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Problem Solving *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={selfAppraisalData.problem_solving}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, problem_solving: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Attendance *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={selfAppraisalData.attendance}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, attendance: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Text Areas */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Key Achievements
                  </label>
                  <textarea
                    value={selfAppraisalData.achievements}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, achievements: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your key achievements during this period..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Challenges Faced
                  </label>
                  <textarea
                    value={selfAppraisalData.challenges}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, challenges: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe any challenges you faced..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Future Goals
                  </label>
                  <textarea
                    value={selfAppraisalData.future_goals}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, future_goals: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="What are your goals for the next period?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Comments
                  </label>
                  <textarea
                    value={selfAppraisalData.comments}
                    onChange={(e) => setSelfAppraisalData({...selfAppraisalData, comments: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Any additional comments..."
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowSelfAppraisalModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Submit Appraisal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Goal Modal */}
      {showCreateGoalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <h2 className="text-xl font-bold text-gray-900">Create New Goal</h2>
            </div>

            <form onSubmit={handleCreateGoal} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Goal Title *
                  </label>
                  <input
                    type="text"
                    value={goalData.title}
                    onChange={(e) => setGoalData({...goalData, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="Enter goal title..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    value={goalData.description}
                    onChange={(e) => setGoalData({...goalData, description: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="Describe your goal..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category *
                    </label>
                    <select
                      value={goalData.category}
                      onChange={(e) => setGoalData({...goalData, category: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      required
                    >
                      <option value="performance">Performance</option>
                      <option value="learning">Learning & Development</option>
                      <option value="project">Project</option>
                      <option value="personal">Personal Development</option>
                      <option value="team">Team Collaboration</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority *
                    </label>
                    <select
                      value={goalData.priority}
                      onChange={(e) => setGoalData({...goalData, priority: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      required
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      value={goalData.start_date}
                      onChange={(e) => setGoalData({...goalData, start_date: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date *
                    </label>
                    <input
                      type="date"
                      value={goalData.due_date}
                      onChange={(e) => setGoalData({...goalData, due_date: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Key Performance Indicators (KPIs)
                  </label>
                  {goalData.kpis.map((kpi, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={kpi}
                        onChange={(e) => handleKpiChange(index, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        placeholder={`KPI ${index + 1}`}
                      />
                      {goalData.kpis.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveKpi(index)}
                          className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddKpi}
                    className="mt-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                  >
                    + Add KPI
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateGoalModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmployeePerformancePage
