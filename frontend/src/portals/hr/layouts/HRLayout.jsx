import { Outlet } from 'react-router-dom'
import DashboardLayout from '../../../shared/layouts/DashboardLayout'
import HRSidebar from '../components/HRSidebar'
import HRHeader from '../components/HRHeader'

function HRLayout() {
  return (
    <DashboardLayout
      sidebar={<HRSidebar />}
      header={<HRHeader />}
    >
      <Outlet />
    </DashboardLayout>
  )
}

export default HRLayout
