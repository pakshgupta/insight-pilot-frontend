export default function Field({ label, id, className = "", ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        {...props}
        className="w-full rounded-xl border border-line-strong bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-3 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 disabled:bg-sunken disabled:text-ink-2"
      />
    </div>
  );
}
