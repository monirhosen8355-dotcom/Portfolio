/** Keep the contact destination here; each section passes its own editable button label. */
export function WorkWithMe({ label }: { label: string }) {
  return (
    <a className="service-work-link" href="#contact" data-magnetic>
      <span>{label}</span>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 16 16 4M6 4h10v10" />
      </svg>
    </a>
  );
}
