import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import DashboardSidebar from './DashboardSidebar'
import ToastContainer from '../components/Toast'

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex flex-1">
        <DashboardSidebar />
        <main className="flex-1 overflow-auto lg:ml-64">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}
