export default function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();

  let classes = 'bg-farm-sageSoft text-farm-green';
  if (normalized === 'pending' || normalized === 'review') {
    classes = 'bg-farm-pendingBg text-farm-pendingText';
  } else if (normalized === 'in progress') {
    classes = 'bg-farm-progressBg text-farm-progressText';
  } else if (normalized === 'cancelled') {
    classes = 'bg-[#F3E2E2] text-[#8E3535]';
  } else if (normalized === 'confirmed' || normalized === 'completed' || normalized === 'approved') {
    classes = 'bg-farm-sageSoft text-farm-green';
  }

  return (
    <span
      className={`inline-flex items-center justify-center px-3.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${classes}`}
    >
      {status}
    </span>
  );
}
