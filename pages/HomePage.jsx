import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Palestine CollabHub</h1>
        <p className="mt-2 text-gray-600">
          Connect with Palestinian businesses. Register, showcase your services, find partners.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/register" className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800">
            Register your business
          </Link>
          <Link to="/login" className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
            Log in
          </Link>
        </div>
      </div>
    </div>
  )
}

export default HomePage
