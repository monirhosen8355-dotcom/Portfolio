import type { HTMLAttributes } from "react";

type SectionPlaceholderProps = HTMLAttributes<HTMLElement> & {
  sectionId: string;
  index: string;
  label: string;
};

/** Shared empty section frame; edit its presentation without changing section-specific data. */
export function SectionPlaceholder({
  sectionId,
  index,
  label,
}: SectionPlaceholderProps) {
  return (
    <section
      id={sectionId}
      aria-label={label}
      className="section-placeholder relative flex min-h-[52svh] scroll-mt-24 items-end border-t border-line px-6 pb-8 pt-24 md:px-12 lg:px-[8vw]"
    >
      <span className="section-placeholder-index">
        {index}
      </span>
      <span className="ml-4 text-sm text-muted">{label}</span>
    </section>
  );
}
