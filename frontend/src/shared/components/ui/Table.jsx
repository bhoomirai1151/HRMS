function Table({ 
  columns, 
  data, 
  onRowClick,
  className = '' 
}) {
  return (
    <div className={`bg-white rounded-xl border border-neutral-100 shadow-sm overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Table Header */}
          <thead className="bg-green-50">
            <tr>
              {columns.map((column, index) => (
                <th 
                  key={index}
                  className="text-left py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {data.map((row, rowIndex) => (
              <tr 
                key={row.id || rowIndex}
                onClick={() => onRowClick && onRowClick(row)}
                className={`border-b border-neutral-50 hover:bg-neutral-25 transition-colors ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
              >
                {columns.map((column, colIndex) => (
                  <td key={colIndex} className="py-4 px-6">
                    {column.render 
                      ? column.render(row[column.accessor], row)
                      : row[column.accessor]
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Table
