import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { signOut, ensureBusinessProfile } from '../lib/auth'
import { useNavigate, Link } from 'react-router-dom'

function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [status, setStatus] = useState('checking') // checking | ready | error
  const [statusMessage, setStatusMessage] = useState('')

  useEffect(() => {
    async function setup() {
      if (!user) return
      const { error } = await ensureBusinessProfile(user)
      if (error) {
        setStatus('error')
        setStatusMessage(error.message)
      } else {
        setStatus('ready')
      }
    }
    setup()
  }, [user])

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <button onClick={handleLogout} className="text-sm font-medium text-gray-600 hover:text-gray-900">
            Log out
          </button>
        </div>
        <p className="mt-2 text-gray-600">
          Logged in as <span className="font-medium">{user?.email}</span>
        </p>

        {status === 'checking' && (
          <p className="mt-4 text-sm text-gray-500">Setting up your profile…</p>
        )}
        {status === 'ready' && (
          <div className="mt-4">
            <p className="text-sm text-emerald-700">Your business profile is set up.</p>
            <Link
              to={`/business/${user.id}`}
              className="mt-2 inline-block text-sm font-medium text-emerald-700 underline"
            >
              View your public profile
            </Link>
          </div>
        )}
        {status === 'error' && (
          <p className="mt-4 text-sm text-red-600">{statusMessage}</p>
        )}

        <p className="mt-8 text-sm text-gray-500">
          Browsing other businesses and partnership requests are built in a later step.
        </p>
      </div>
    </div>
  )
}

export default DashboardPage
