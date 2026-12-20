import { CheckIcon, CloseIcon } from './Icons';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-[60] max-w-sm">
      <div
        className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm ${
          isError
            ? 'bg-[#FDF3F3] border-[#E7C2C2] text-[#7D2B2B]'
            : 'bg-white border-farm-cardBorder text-farm-text'
        }`}
      >
        <span
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
            isError ? 'bg-[#F3D8D8] text-[#8E3535]' : 'bg-farm-sageSoft text-farm-green'
          }`}
        >
          {isError ? <CloseIcon className="w-3 h-3" /> : <CheckIcon className="w-3 h-3" />}
        </span>
        <div className="flex-1 leading-snug">
          <p className="font-medium">{toast.message}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-farm-muted hover:text-farm-text p-0.5"
          aria-label="Dismiss notification"
        >
          <CloseIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
