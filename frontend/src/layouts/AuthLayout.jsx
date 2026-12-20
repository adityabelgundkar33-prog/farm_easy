import { useApp } from '../context/AppContext';

export default function AuthLayout({ headline, subtitle, children }) {
  const { navigate } = useApp();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-farm-canvas">
      {/* Left soft sage branding panel */}
      <aside className="lg:w-[40%] bg-farm-sageLight px-8 py-10 sm:px-12 lg:px-14 lg:py-14 flex flex-col justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-[24px] font-bold text-farm-green tracking-[-0.02em] focus:outline-none"
          >
            FarmEasy
          </button>
        </div>

        <div className="my-10 lg:my-auto max-w-sm">
          <h1 className="text-[28px] sm:text-[32px] font-bold text-farm-text leading-[1.22] tracking-[-0.02em]">
            {headline}
          </h1>
          <p className="mt-4 text-[14.5px] leading-relaxed text-farm-muted">
            {subtitle}
          </p>
        </div>

        <div className="hidden lg:block text-xs text-farm-muted/80">
          Frontend demonstration • Local browser storage only
        </div>
      </aside>

      {/* Right form canvas */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:px-8 bg-farm-canvas">
        <div className="w-full max-w-[520px]">{children}</div>
      </main>
    </div>
  );
}
