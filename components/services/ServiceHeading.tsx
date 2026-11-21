type ServiceHeadingProps = {
  title: string;
  id: string;
};

/** Keep service headings clear and consistent. */
export function ServiceHeading({ title, id }: ServiceHeadingProps) {
  return (
    <header className="service-heading service-reveal">
      <h2 id={`${id}-title`}>{title}</h2>
    </header>
  );
}
