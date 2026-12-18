import { describePing } from '../utils/gatewayClient';

const TONE_STYLES = {
  ok: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  warn: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  error: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
};

export default function PingBadge({ result }) {
  if (!result) return null;
  const { label, tone } = describePing(result);
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${TONE_STYLES[tone] || TONE_STYLES.error}`}
      title={result.message || label}
    >
      {label}
    </span>
  );
}
