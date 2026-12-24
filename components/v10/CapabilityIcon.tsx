const icons = [
  <svg
    key={0}
    viewBox="0 0 60 60"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="8" y="11" width="44" height="37" rx="3" />
    <path d="M8 20H52M21 20V48M13 15h2m4 0h2m4 0h2M27 28h18m-18 7h13m-13 7h16" />
  </svg>,
  <svg
    key={1}
    viewBox="0 0 60 60"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="8" y="11" width="44" height="38" rx="4" />
    <path d="m23 23-9 7 9 7m14-14 9 7-9 7m-4-16-6 18" />
  </svg>,
  <svg
    key={2}
    viewBox="0 0 60 60"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <ellipse cx="30" cy="14" rx="20" ry="7" />
    <path d="M10 14v31c0 9 40 9 40 0V14M10 29c0 9 40 9 40 0" />
  </svg>,
  <svg
    key={3}
    viewBox="0 0 60 60"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8 29h9l6-14 10 30 7-16h12" />
    <rect x="5" y="8" width="50" height="44" rx="4" />
  </svg>,
  <svg
    key={4}
    viewBox="0 0 60 60"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="12" y="8" width="36" height="44" rx="3" />
    <path d="m18 20 3 3 6-7m-9 15 3 3 6-7m-9 15 3 3 6-7M32 20h10M32 31h10M32 42h10" />
  </svg>,
  <svg
    key={5}
    viewBox="0 0 60 60"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="22" y="5" width="16" height="13" rx="2" />
    <rect x="6" y="42" width="16" height="13" rx="2" />
    <rect x="38" y="42" width="16" height="13" rx="2" />
    <path d="M30 18v12M14 42V30h32v12" />
  </svg>,
];

export function CapabilityIcon({ index }: { index: number }) {
  return (
    <span className="capicon" aria-hidden="true">
      {icons[index]}
    </span>
  );
}
