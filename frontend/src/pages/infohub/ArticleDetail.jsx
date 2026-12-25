import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, BookOpen, CalendarDays, User as UserIcon, Tag,
  AlertCircle,
} from 'lucide-react'
import { getArticleById } from '../../services/informationService'

// Elegant reading view for a single article.
// Farmers get 403 on unpublished articles (backend enforced).
function ArticleDetail() {
  const { role, id } = useParams()
  const base = `/dashboard/${role}`

  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getArticleById(id)
      .then((res) => { if (!cancelled) setArticle(res.data) })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load article')
        }
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-4">
        <div className="h-6 w-40 rounded bg-stone-200" />
        <div className="h-72 rounded-2xl bg-stone-200" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-stone-200" />
          <div className="h-4 w-5/6 rounded bg-stone-200" />
          <div className="h-4 w-4/6 rounded bg-stone-200" />
        </div>
      </div>
    )
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Article not found</h1>
        <p className="mt-2 text-stone-600">{error || 'This article may have been removed or is not published.'}</p>
        <Link
          to={`${base}/information`}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Information Hub
        </Link>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Link
        to={`${base}/information`}
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-green-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Information Hub
      </Link>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          {article.category && (
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-green-700">
              {article.category}
            </span>
          )}
          {!article.isPublished && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
              Draft — not visible to farmers
            </span>
          )}
        </div>

        <h1 className="text-3xl font-bold leading-tight text-green-950 sm:text-4xl">
          {article.title}
        </h1>

        {article.description && (
          <p className="text-lg leading-relaxed text-stone-600">{article.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-4 border-y border-stone-200 py-3 text-sm text-stone-500">
          {article.author?.fullName && (
            <span className="flex items-center gap-1.5">
              <UserIcon className="h-4 w-4" /> {article.author.fullName}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" />
            {new Date(article.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </motion.header>

      {/* Cover image */}
      {article.image && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="overflow-hidden rounded-2xl"
        >
          <img
            src={article.image}
            alt={article.title}
            className="h-auto w-full max-h-[480px] object-cover"
          />
        </motion.div>
      )}

      {/* Tags */}
      {article.tags?.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.08 }}
          className="flex flex-wrap items-center gap-2"
        >
          <Tag className="h-4 w-4 text-stone-400" />
          {article.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
              #{tag}
            </span>
          ))}
        </motion.div>
      )}

      {/* Content - readable typography */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10"
      >
        <div className="prose prose-stone max-w-none">
          <div className="whitespace-pre-line text-[17px] leading-[1.9] text-stone-700">
            {article.content}
          </div>
        </div>
      </motion.div>

      {/* Footer */}
      <div className="flex items-center gap-3 rounded-2xl bg-green-50 p-5 text-sm text-stone-600">
        <BookOpen className="h-5 w-5 shrink-0 text-green-700" />
        <p>
          Found this helpful? Explore more articles in the{' '}
          <Link to={`${base}/information`} className="font-semibold text-green-700 hover:underline">
            Information Hub
          </Link>
          .
        </p>
      </div>
    </article>
  )
}

export default ArticleDetail
