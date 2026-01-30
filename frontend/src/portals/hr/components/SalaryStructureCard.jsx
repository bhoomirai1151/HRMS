function SalaryStructureCard({ structure, onEdit }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <div className="bg-white rounded-lg border border-neutral-200 hover:shadow-md transition-shadow">
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-neutral-800">Salary Breakdown</h3>
              {structure.is_active && (
                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full border border-green-300">
                  Active
                </span>
              )}
            </div>
            <p className="text-sm text-neutral-600 mt-1">
              Effective from {formatDate(structure.effective_from)}
            </p>
          </div>
          <button
            onClick={() => onEdit(structure)}
            className="p-2 text-[#000116] hover:bg-[#000116]/10 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
            </svg>
          </button>
        </div>

        {/* Earnings */}
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-neutral-700 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 4v16m8-8H4"/>
            </svg>
            Earnings
          </h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-600">Basic Salary</span>
              <span className="font-medium text-neutral-800">{formatCurrency(structure.basic_salary)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-600">HRA</span>
              <span className="font-medium text-neutral-800">{formatCurrency(structure.hra)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-600">Special Allowance</span>
              <span className="font-medium text-neutral-800">{formatCurrency(structure.special_allowance)}</span>
            </div>
            {structure.transport_allowance > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Transport Allowance</span>
                <span className="font-medium text-neutral-800">{formatCurrency(structure.transport_allowance)}</span>
              </div>
            )}
            {structure.medical_allowance > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Medical Allowance</span>
                <span className="font-medium text-neutral-800">{formatCurrency(structure.medical_allowance)}</span>
              </div>
            )}
            {structure.other_allowances > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Other Allowances</span>
                <span className="font-medium text-neutral-800">{formatCurrency(structure.other_allowances)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-neutral-200 flex justify-between text-sm font-semibold">
              <span className="text-neutral-700">Gross Salary</span>
              <span className="text-green-600">{formatCurrency(structure.gross_salary)}</span>
            </div>
          </div>
        </div>

        {/* Deductions */}
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-neutral-700 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M20 12H4"/>
            </svg>
            Deductions
          </h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-600">Provident Fund</span>
              <span className="font-medium text-neutral-800">{formatCurrency(structure.provident_fund)}</span>
            </div>
            {structure.professional_tax > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Professional Tax</span>
                <span className="font-medium text-neutral-800">{formatCurrency(structure.professional_tax)}</span>
              </div>
            )}
            {structure.income_tax > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Income Tax (TDS)</span>
                <span className="font-medium text-neutral-800">{formatCurrency(structure.income_tax)}</span>
              </div>
            )}
            {structure.other_deductions > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Other Deductions</span>
                <span className="font-medium text-neutral-800">{formatCurrency(structure.other_deductions)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-neutral-200 flex justify-between text-sm font-semibold">
              <span className="text-neutral-700">Total Deductions</span>
              <span className="text-red-600">{formatCurrency(structure.total_deductions)}</span>
            </div>
          </div>
        </div>

        {/* Net Salary */}
        <div className="pt-4 border-t-2 border-[#000116]/20">
          <div className="flex justify-between items-center">
            <span className="text-base font-bold text-neutral-800">Net Salary</span>
            <span className="text-xl font-bold text-[#000116]">{formatCurrency(structure.net_salary)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SalaryStructureCard
