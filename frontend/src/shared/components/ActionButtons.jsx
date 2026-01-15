import React from 'react'
import { Eye, Edit, Trash2 } from 'lucide-react'

function ActionButtons({ onView, onEdit, onDelete, size = 'sm', showView = true, showEdit = true, showDelete = true }) {
  const sizeClass = size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-5 h-5' : 'w-6 h-6'
  
  return (
    <div className="flex gap-2">
      {showView && (
        <button
          onClick={onView}
          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
          title="View"
        >
          <Eye className={sizeClass} />
        </button>
      )}
      
      {showEdit && (
        <button
          onClick={onEdit}
          className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
          title="Edit"
        >
          <Edit className={sizeClass} />
        </button>
      )}
      
      {showDelete && (
        <button
          onClick={onDelete}
          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
          title="Delete"
        >
          <Trash2 className={sizeClass} />
        </button>
      )}
    </div>
  )
}

export default ActionButtons
