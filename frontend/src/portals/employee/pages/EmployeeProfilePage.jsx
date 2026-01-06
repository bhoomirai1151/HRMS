function EmployeeProfilePage() {
  return (
    <div className="p-8">
      <div className="max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-neutral-800 mb-2">My Profile</h2>
          <p className="text-neutral-500">View and manage your personal information</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-8">
          {/* Profile Header */}
          <div className="flex items-center gap-6 pb-6 border-b border-neutral-100 mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center">
              <span className="text-white font-semibold text-3xl">SJ</span>
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-neutral-800">Sarah Jenning</h3>
              <p className="text-neutral-500 mt-1">Product Designer</p>
              <p className="text-sm text-neutral-400 mt-1">Employee ID: EMP-2024-001</p>
            </div>
          </div>

          {/* Personal Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-2">Email Address</label>
              <p className="text-neutral-800">sarah.jenning@luminahrms.com</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-2">Phone Number</label>
              <p className="text-neutral-800">+1 (555) 123-4567</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-2">Department</label>
              <p className="text-neutral-800">Design</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-2">Designation</label>
              <p className="text-neutral-800">Senior Product Designer</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-2">Date of Joining</label>
              <p className="text-neutral-800">January 15, 2024</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-2">Employment Type</label>
              <p className="text-neutral-800">Full Time</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-2">Reporting Manager</label>
              <p className="text-neutral-800">Michael Chen</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-2">Work Location</label>
              <p className="text-neutral-800">San Francisco, CA</p>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="border-t border-neutral-100 pt-6 mt-6">
            <h4 className="text-lg font-semibold text-neutral-800 mb-4">Emergency Contact</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-neutral-600 mb-2">Contact Name</label>
                <p className="text-neutral-800">John Jenning</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-600 mb-2">Relationship</label>
                <p className="text-neutral-800">Spouse</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-600 mb-2">Phone Number</label>
                <p className="text-neutral-800">+1 (555) 987-6543</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="border-t border-neutral-100 pt-6 mt-6 flex gap-4">
            <button className="px-6 py-2 bg-[#031e3e] text-white rounded-lg hover:bg-[#031e3e]/90 transition-colors">
              Edit Profile
            </button>
            <button className="px-6 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors">
              Change Password
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmployeeProfilePage
