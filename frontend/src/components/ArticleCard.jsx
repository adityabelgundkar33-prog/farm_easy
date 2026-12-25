import { Link } from 'react-router-dom'
import { BookOpen, ArrowRight, CalendarDays } from 'lucide-react'

// Article card for the Information Hub grid.
function ArticleCard({ article, to, large = false }) {
  return (
    <Link
      to={to}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${
        large ? 'sm:flex-row' : ''
      }`}
    >
      {/* Image */}
      <div className={`relative overflow-hidden bg-gradient-to-br from-green-800 to-green-950 ${large ? 'h-56 sm:h-auto sm:w-2/5' : 'h-44'}`}>
        {article.image ? (
          <img
            src={article.image}
            alt={article.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => { e.target.style.display = 'none' }}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <BookOpen className="h-12 w-12 text-green-400/50" />
          </div>
        )}
        {article.category && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-green-800 backdrop-blur">
            {article.category}
          </span>
        )}
        {!article.isPublished && (
          <span className="absolute right-3 top-3 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-bold text-white">
            Draft
          </span>
        )}
      </div>

      {/* Content */}
      <div className={`flex flex-1 flex-col ${large ? 'p-6 sm:p-8' : 'p-5'}`}>
        <h3 className={`font-bold text-green-950 transition-colors group-hover:text-green-700 ${large ? 'text-2xl' : 'text-base'}`}>
          {article.title}
        </h3>
        {article.description && (
          <p className={`mt-2 text-stone-500 ${large ? 'line-clamp-3 text-base' : 'line-clamp-2 text-sm'}`}>
            {article.description}
          </p>
        )}

        {/* Tags */}
        {article.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {article.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-500">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="flex items-center gap-1.5 text-xs text-stone-400">
            <CalendarDays className="h-3.5 w-3.5" />
            {new Date(article.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            {article.author?.fullName && ` · ${article.author.fullName}`}
          </span>
          <span className="flex items-center gap-1 text-sm font-semibold text-green-700 opacity-0 transition-opacity group-hover:opacity-100">
            Read <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default ArticleCard
