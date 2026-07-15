import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getBusinessById } from '../lib/businesses'
import { useAuth } from '../context/AuthContext'

function BusinessProfilePage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [business, setBusiness] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | not-found | error

  useEffect(() => {
    async function load() {
      const { data, error } = await getBusinessById(id)
      if (error) {
        setStatus('error')
        return
      }
      if (!data) {
        setStatus('not-found')
        return
      }
      setBusiness(data)
      setStatus('ready')
    }
    load()
  }, [id])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Loading…</p>
      </div>
    )
  }

  if (status === 'not-found') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-gray-900">Business not found</h1>
          <p className="mt-2 text-gray-600">This profile may have been removed or unpublished.</p>
          <Link to="/" className="mt-4 inline-block text-sm font-medium text-emerald-700 underline">
            Back home
          </Link>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <p className="text-sm text-red-600">Something went wrong loading this profile.</p>
      </div>
    )
  }

  const { brand_name, name, description, categories, locations, phone_whatsapp, link } = business
  const isOwnProfile = user?.id === business.id
  const whatsappHref = `https://wa.me/${phone_whatsapp.replace(/[^0-9]/g, '')}`

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <Link to="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
          ← Back
        </Link>

        <div className="mt-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{brand_name}</h1>
              <p className="mt-1 text-sm text-gray-500">Contact: {name}</p>
            </div>
            {categories && (
              <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                {categories.name_en}
              </span>
            )}
          </div>

          <p className="mt-4 text-gray-700 whitespace-pre-line">{description}</p>

          <dl className="mt-6 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-gray-500">Location</dt>
              <dd className="font-medium text-gray-900">{locations?.name_en}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Phone / WhatsApp</dt>
              <dd className="font-medium text-gray-900">{phone_whatsapp}</dd>
            </div>
            {link && (
              <div className="sm:col-span-2">
                <dt className="text-gray-500">Website / social</dt>
                <dd>
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-emerald-700 underline break-all"
                  >
                    {link}
                  </a>
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Message on WhatsApp
            </a>

            {!isOwnProfile && user && (
              <button
                disabled
                title="Coming in the next step"
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-400 cursor-not-allowed"
              >
                Request partnership
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BusinessProfilePage
