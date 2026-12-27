import type { ReactNode } from 'react';
import type { Season } from '../domain/seasons';

/** Where things hang on the string that sags across the top of the screen. */
const SPOTS = [18, 58, 98, 138, 178, 218, 258, 298, 338, 375];
const sag = (x: number) => 6 + 9 * Math.sin((Math.PI * (x % 98)) / 98);

const petals = (n: number, shape: ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${(360 / n) * i})`}>{shape}</g>);

const LIGHTS = ['#d9534f', '#e8a33d', '#4f8f6b', '#4a7fb5'];
const LEAVES = ['#c8642f', '#d99a2b', '#a63d40'];
const EGGS = ['#b5483f', '#d99a2b', '#4f8f6b', '#4a7fb5'];

const things: Record<Season, (i: number) => ReactNode> = {
  newYear: (i) => (
    <>
      <rect x="-2.2" y="0" width="4.4" height="3.5" rx="1" fill="#6b605a" />
      <ellipse className="twinkle" style={{ animationDelay: `${(i % 4) * 0.7}s` }} cy="9" rx="4.6" ry="6.2" fill={LIGHTS[i % 4]} />
    </>
  ),
  spring: (i) => (
    <g transform="translate(0 8)">
      {petals(5, <ellipse cy="-4.6" rx="3.1" ry="4.4" fill={i % 2 ? '#e58fa3' : '#f0b7c3'} />)}
      <circle r="2.4" fill="#e8b23d" />
    </g>
  ),
  easter: (i) => (
    <g transform="translate(0 9)">
      <ellipse rx="6" ry="8" fill={EGGS[i % 4]} />
      <path d="M-5.4 -2.6 L-2.7 .2 L0 -2.6 L2.7 .2 L5.4 -2.6 M-5.4 3.4 H5.4" fill="none" stroke="#fff" strokeWidth="1.2" />
    </g>
  ),
  sunflowers: () => (
    <g transform="translate(0 9)">
      {petals(10, <ellipse cy="-6" rx="1.9" ry="3.8" fill="#eab02e" />)}
      <circle r="3.6" fill="#6b4226" />
    </g>
  ),
  scissors: (i) => i % 2 ? (
    // A comb.
    <g fill={LIGHTS[Math.floor(i / 2) % 4]}>
      <rect x="-9" y="2" width="18" height="5" rx="2" />
      {[-8.5, -5.3, -2.1, 1.1, 4.3, 7.1].map((x) => <rect key={x} x={x} y="6" width="1.5" height="9" rx="0.7" />)}
    </g>
  ) : (
    <g fill="none" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="-3.8" cy="4" r="2.8" />
      <circle cx="3.8" cy="4" r="2.8" />
      <path d="M-2.6 6.6 L4 20 M2.6 6.6 L-4 20" />
    </g>
  ),
  birthday: (i) => (
    <g>
      <path d="M0 17 q3 4 0 8" fill="none" stroke="#6b605a" strokeWidth="1" />
      <ellipse cy="9" rx="6.5" ry="8" fill={LIGHTS[i % 4]} />
      <ellipse cx="-2.2" cy="6" rx="1.4" ry="2.2" fill="#fff" opacity="0.6" />
    </g>
  ),
  autumn: (i) => (
    <g transform={`translate(0 1) rotate(${i % 2 ? 18 : -14})`}>
      <path d="M0 0 C8 5 7 13 0 18 C-7 13 -8 5 0 0Z" fill={LEAVES[i % 3]} />
      <path d="M0 0 V21" stroke="#6b4226" strokeWidth="1" />
    </g>
  ),
};

/** Seasonal garland. Pure ornament: it takes no taps and says nothing to a screen reader. */
export function Decoration({ season }: { season: Season }) {
  const string = Array.from({ length: 99 }, (_, i) => `${i ? 'L' : 'M'}${i * 4} ${sag(i * 4).toFixed(1)}`).join('');
  return (
    <svg viewBox="0 0 393 38" className="pointer-events-none -mb-1 block w-full" aria-hidden="true">
      <path d={string} fill="none" stroke="#6b605a" strokeWidth="1.2" />
      {SPOTS.map((x, i) => <g key={x} transform={`translate(${x} ${sag(x)})`}>{things[season](i)}</g>)}
    </svg>
  );
}
