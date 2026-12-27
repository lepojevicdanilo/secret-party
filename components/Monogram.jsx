export default function Monogram({ className = "" }) {
  return (
    <span className={"monogram " + className} aria-hidden="true">
      <svg viewBox="0 0 100 100" focusable="false">
        <path d="M68 28 C61 20 39 20 32 30 C22 44 37 47 50 50 C63 53 78 56 68 70 C61 80 39 80 32 72"
          fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
