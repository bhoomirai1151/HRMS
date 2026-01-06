import { Outlet } from 'react-router-dom'
import DashboardLayout from '../../../shared/layouts/DashboardLayout'
import EmployeeSidebar from '../components/EmployeeSidebar'
import EmployeeHeader from '../components/EmployeeHeader'

function EmployeeLayout() {
  return (
    <DashboardLayout
      sidebar={<EmployeeSidebar />}
      header={<EmployeeHeader />}
    >
      <Outlet />
    </DashboardLayout>
  )
}

export default EmployeeLayout
