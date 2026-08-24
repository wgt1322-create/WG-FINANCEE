export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite">
      <span className="sr-only">Carregando…</span>
      <div className="flex items-center gap-2.5">
        <span className="size-2 animate-bounce rounded-full bg-brand-500" style={{ animationDelay: '0ms' }} />
        <span className="size-2 animate-bounce rounded-full bg-brand-500" style={{ animationDelay: '120ms' }} />
        <span className="size-2 animate-bounce rounded-full bg-brand-500" style={{ animationDelay: '240ms' }} />
      </div>
    </div>
  );
}
