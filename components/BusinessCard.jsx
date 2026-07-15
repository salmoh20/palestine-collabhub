import { Link } from 'react-router-dom'

function BusinessCard({ business }) {
  const { id, brand_name, description, categories, locations, phone_whatsapp } = business

  return (
    <Link
      to={`/business/${id}`}
      className="block rounded-lg border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-emerald-300 transition"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-gray-900">{brand_name}</h3>
        {categories && (
          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
            {categories.name_en}
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-gray-600 line-clamp-2">{description}</p>

      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <span>{locations?.name_en}</span>
        <span className="text-gray-400">{phone_whatsapp}</span>
      </div>
    </Link>
  )
}

export default BusinessCard
