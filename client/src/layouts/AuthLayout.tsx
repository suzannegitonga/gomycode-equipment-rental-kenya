import { Outlet } from 'react-router-dom'
import ToastContainer from '../components/Toast'

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
      <ToastContainer />
    </div>
  )
}
