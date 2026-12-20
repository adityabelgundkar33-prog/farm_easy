import { useState, useMemo } from 'react';
import { INFO_ARTICLES } from '../data/sampleData';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

const TOPICS = ['All topics', 'Crop care', 'Seasonal farming', 'Farming guides', 'Modern techniques'];

export default function InfoHubPage() {
  const [topic, setTopic] = useState('All topics');
  const [activeArticle, setActiveArticle] = useState(null);

  const filtered = useMemo(() => {
    const list =
      topic === 'All topics'
        ? INFO_ARTICLES.slice(0, 3)
        : INFO_ARTICLES.filter((a) => a.category === topic);
    return list;
  }, [topic]);

  const handleTagClick = (tagLabel) => {
    const match = INFO_ARTICLES.find((a) => a.tag === tagLabel);
    if (match) setActiveArticle(match);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Info Hub"
        subtitle="Practical farming knowledge, crop care and best practices."
      />

      {/* Topic pills */}
      <div className="flex flex-wrap items-center gap-2">
        {TOPICS.map((t) => {
          const active = topic === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                active
                  ? 'bg-farm-green text-white'
                  : 'bg-white border border-farm-cardBorder text-farm-body hover:bg-farm-sageBg'
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* Article cards — 3-col grid (matches PDF page 9) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((article) => (
          <article
            key={article.id}
            className="fe-card p-4 flex flex-col hover:border-farm-green/35 transition-colors"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-farm-sageBg mb-4">
              <img
                src={article.image}
                alt={article.title}
                className="h-full w-full object-cover"
              />
            </div>
            <h2 className="text-[17px] font-bold text-farm-text">{article.title}</h2>
            <p className="mt-1.5 text-sm text-farm-muted">{article.subtitle}</p>
            <p className="mt-2 text-xs text-farm-muted">
              {article.readTime} • {article.category}
            </p>
            <button
              type="button"
              onClick={() => setActiveArticle(article)}
              className="fe-btn-outline w-full mt-5 py-2.5 text-farm-greenDark"
            >
              Read article
            </button>
          </article>
        ))}
      </div>

      {/* Popular this season */}
      <section className="fe-card px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
        <h2 className="text-sm font-bold text-farm-text shrink-0">Popular this season</h2>
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-farm-muted">
          {['Monsoon crop care', 'Soil health', 'Water saving'].map((tag, idx) => (
            <span key={tag} className="inline-flex items-center gap-2">
              {idx > 0 && <span>•</span>}
              <button
                type="button"
                onClick={() => handleTagClick(tag)}
                className="hover:text-farm-green hover:underline transition-colors"
              >
                {tag}
              </button>
            </span>
          ))}
        </div>
      </section>

      {/* Article Reader Modal */}
      <Modal
        isOpen={Boolean(activeArticle)}
        onClose={() => setActiveArticle(null)}
        title={activeArticle?.title || ''}
        subtitle={
          activeArticle ? `${activeArticle.readTime} • ${activeArticle.category}` : ''
        }
        maxWidth="max-w-xl"
      >
        {activeArticle && (
          <div className="space-y-4">
            <img
              src={activeArticle.image}
              alt={activeArticle.title}
              className="w-full h-52 object-cover rounded-lg bg-farm-sageBg"
            />
            <div className="space-y-3 text-sm text-farm-body leading-relaxed">
              {activeArticle.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="fe-btn-primary"
              >
                Done reading
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
