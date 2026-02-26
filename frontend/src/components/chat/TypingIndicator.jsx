const DOT_COUNT = 3;

export default function TypingIndicator({ label }) {
  if (!label) return null;
  return (
    <div className="flex items-center gap-3 text-sm text-slate-500">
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
      <span className="text-xs font-semibold text-slate-700">{label}</span>
    </div>
  );
}