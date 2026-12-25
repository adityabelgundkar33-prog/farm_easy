import { Link } from 'react-router-dom'
import { MapPin, Tag, Tractor } from 'lucide-react'

// Equipment card for the marketplace grid.
// `to` is the detail-page path (differs per role context).
function EquipmentCard({ item, to }) {
  return (
    <Link
      to={to}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
    >
      {/* Image - falls back to a branded placeholder when no image URL */}
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-green-800 to-green-950">
        {item.image ? (
          <img
            src={item.image}
            alt={item.equipmentName}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Tractor className="h-14 w-14 text-green-400/60" />
          </div>
        )}
        {item.category && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-green-800 backdrop-blur">
            {item.category}
          </span>
        )}
        {!item.availability && (
          <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold text-white">
            Unavailable
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-bold text-green-950 transition-colors group-hover:text-green-700">
          {item.equipmentName}
        </h3>
        {item.description && (
          <p className="mt-1 line-clamp-2 text-sm text-stone-500">{item.description}</p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-green-800">
              <Tag className="h-4 w-4" /> ₹{item.pricePerDay}/day
            </span>
            {item.location && (
              <span className="flex items-center gap-1 text-xs text-stone-400">
                <MapPin className="h-3.5 w-3.5" /> {item.location}
              </span>
            )}
          </div>
          {item.owner && (
            <p className="mt-2 text-xs text-stone-400">
              by {item.owner.fullName || 'Owner'}
              {item.owner.phone ? ` · ${item.owner.phone}` : ''}
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}

export default EquipmentCard
