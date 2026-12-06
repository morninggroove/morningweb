// Rotating circular text (prototype `ring()`). `id` must be unique on the page.
export function Ring({
  id,
  text,
  className = "",
}: {
  id: string;
  text: string;
  className?: string;
}) {
  return (
    <svg className={`ring ${className}`.trim()} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <path id={id} d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
      </defs>
      <text>
        <textPath href={`#${id}`}>{text}</textPath>
      </text>
    </svg>
  );
}
