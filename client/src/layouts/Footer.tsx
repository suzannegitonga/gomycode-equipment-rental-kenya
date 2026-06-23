import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="text-lg font-bold text-indigo-600">EquipRent</h3>
            <p className="mt-2 text-sm text-gray-600">
              Rent equipment easily. Earn from your idle gear.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900">For Renters</h4>
            <ul className="mt-3 space-y-2">
              <li><Link to="/listings" className="text-sm text-gray-600 hover:text-gray-900">Browse Equipment</Link></li>
              <li><Link to="/how-it-works" className="text-sm text-gray-600 hover:text-gray-900">How it Works</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900">For Owners</h4>
            <ul className="mt-3 space-y-2">
              <li><Link to="/owner/listings/new" className="text-sm text-gray-600 hover:text-gray-900">List Your Equipment</Link></li>
              <li><Link to="/owner/dashboard" className="text-sm text-gray-600 hover:text-gray-900">Owner Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Support</h4>
            <ul className="mt-3 space-y-2">
              <li><Link to="/contact" className="text-sm text-gray-600 hover:text-gray-900">Contact Us</Link></li>
              <li><Link to="/terms" className="text-sm text-gray-600 hover:text-gray-900">Terms of Service</Link></li>
              <li><Link to="/privacy" className="text-sm text-gray-600 hover:text-gray-900">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-200 pt-6 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} EquipRent. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
