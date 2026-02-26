const DOT_COUNT = 3;

export default function TypingIndicator({ label, className = "", bubble = false }) {
  if (!label) return null;
  const baseStyles = bubble
    ? "inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-900 shadow"
    : "flex items-center gap-3 text-sm text-slate-500";
  return (
    <div className={`${baseStyles} ${className}`.trim()}>
      <div className="flex items-center gap-1">
        {Array.from({ length: DOT_COUNT }).map((_, index) => (
          <span
            key={`typing-dot-${index}`}
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-slate-500 animate-bounce"
            style={{ animationDelay: `${index * 180}ms`, animationDuration: "1s" }}
          />
        ))}
      </div>
      <span className="font-semibold">{label}</span>
    </div>
  );
}