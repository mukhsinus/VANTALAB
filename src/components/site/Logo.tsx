/** Знак студии: три осколка. Плоская версия, поэтому одинаково читается на чёрном и на серебре. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="16 94 460 372" className={className} fill="currentColor" aria-hidden="true">
      <path d="M23 120 209 180 143 207Z" />
      <path d="M23 120 143 207 202 405Z" opacity=".78" />
      <path d="M166 216 428 123 294 264Z" opacity=".46" />
      <path d="M166 216 294 264 203 348Z" opacity=".2" />
      <path d="M203 348 294 264 232 459Z" opacity=".34" />
      <path d="M468 102 313 271 388 274Z" opacity=".72" />
      <path d="M313 271 388 274 372 309 302 304Z" opacity=".56" />
      <path d="M302 304 372 309 258 432Z" opacity=".42" />
    </svg>
  );
}
