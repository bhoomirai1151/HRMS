function DashboardLayout({ children, sidebar, header }) {
  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Sidebar */}
      {sidebar && (
        <aside className="w-64 flex-shrink-0">
          {sidebar}
        </aside>
      )}
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        {header && (
          <header className="flex-shrink-0">
            {header}
          </header>
        )}
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
