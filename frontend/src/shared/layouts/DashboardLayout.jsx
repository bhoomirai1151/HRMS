function DashboardLayout({ children, sidebar, header }) {
  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Sidebar */}
      {sidebar && (
        <aside className="w-64 flex-shrink-0 overflow-y-auto">
          {sidebar}
        </aside>
      )}
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Fixed Header */}
        {header && (
          <header className="flex-shrink-0 sticky top-0 z-50">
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
