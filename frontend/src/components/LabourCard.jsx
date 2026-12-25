import { Link } from 'react-router-dom'
import { MapPin, IndianRupee, Briefcase, UserRound } from 'lucide-react'

// Labourer card for the marketplace grid.
function LabourCard({ item, to }) {
  const skills = (item.skills || '').split(',').map((s) => s.trim()).filter(Boolean)

  return (
    <Link
      to={to}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
    >
      {/* Photo / avatar */}
      <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-blue-800 to-blue-950">
        {item.image ? (
          <img
            src={item.image}
            alt={item.fullName}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => { e.target.style.display = 'none' }}
          />
        ) : (
          <UserRound className="h-16 w-16 text-blue-300/60" />
        )}
        {item.availability === false && (
          <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold text-white">
            Unavailable
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-bold text-green-950 transition-colors group-hover:text-blue-700">
          {item.fullName}
        </h3>

        {/* Skills */}
        {skills.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skills.slice(0, 3).map((s) => (
              <span key={s} className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                {s}
              </span>
            ))}
            {skills.length > 3 && (
              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-500">
                +{skills.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-green-800">
              <IndianRupee className="h-4 w-4" /> {item.dailyWage}/day
            </span>
            {item.location && (
              <span className="flex items-center gap-1 text-xs text-stone-400">
                <MapPin className="h-3.5 w-3.5" /> {item.location}
              </span>
            )}
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs text-stone-400">
            {item.experienceYears > 0 && (
              <span className="flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" /> {item.experienceYears} yr{item.experienceYears > 1 ? 's' : ''} exp
              </span>
            )}
            {item.availability && (
              <span className="font-semibold text-green-600">Available</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

export default LabourCard
