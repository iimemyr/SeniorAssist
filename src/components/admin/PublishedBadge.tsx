/** "Published" or "Draft", in words and color. */
export function PublishedBadge({ published }: { published: boolean }) {
  return published
    ? <span className="rounded-full bg-status-approved-bg px-3 py-1 text-sm font-semibold text-status-approved">Published</span>
    : <span className="rounded-full bg-surface-tint px-3 py-1 text-sm font-semibold text-ink-muted ring-1 ring-line">Draft</span>;
}
