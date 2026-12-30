/** Símbolo de la marca: esquina de QR + globo de texto + estrella. No depende del nombre. */
export function Simbolo({ className }: { className?: string }) {
  return (
    <svg data-simbolo aria-hidden viewBox="0 0 100 100" className={className}>
      <path d="M36 14H64A22 22 0 0 1 86 36V64A22 22 0 0 1 64 86H18A4 4 0 0 1 14 82V36A22 22 0 0 1 36 14Z" fill="none" stroke="currentColor" strokeWidth="12" strokeLinejoin="round"/>
      <path d="M50 32L55.58 42.31L67.12 44.44L59.04 52.94L60.58 64.56L50 59.5L39.42 64.56L40.96 52.94L32.88 44.44L44.42 42.31Z" fill="var(--acento)" stroke="var(--acento)" strokeWidth="8" strokeLinejoin="round" transform="translate(0 2)"/>
    </svg>
  );
}
