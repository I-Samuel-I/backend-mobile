import type { CSSProperties } from "react";

const paths: Record<string, React.ReactNode> = {
  back: <path d="M19 12H5m7-7-7 7 7 7" />,
  user: <><circle cx="12" cy="7" r="4" /><path d="M4 22v-3a8 8 0 0 1 16 0v3" /></>,
  pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  card: <><rect x="2" y="4" width="20" height="16" rx="3" /><path d="M2 9h20M6 15h4" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  shield: <path d="m12 2 8 3v6c0 6-8 11-8 11S4 17 4 11V5Z" />,
  help: <><circle cx="12" cy="12" r="10" /><path d="M9 8a3 3 0 1 1 5 3c-2 1-2 2-2 3m0 3h.01" /></>,
  ticket: <><path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4Z" /><path d="M15 5v3m0 3v2m0 3v3" /></>,
  wallet: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 8V5l15-3v3m3 7h-7v5h7m-4-2.5h.01" /></>,
  reward: <><circle cx="12" cy="8" r="6" /><path d="m7 13-2 9 7-4 7 4-2-9" /></>,
  camera: <><path d="m8 5 2-3h4l2 3h5v16H3V5Z" /><circle cx="12" cy="12" r="4" /></>,
  logout: <><path d="M9 3H3v18h6m5-15 6 6-6 6m-6-6h12" /></>,
  search: <><circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" /></>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m3 6 9 7 9-7" /></>,
  lock: <><rect x="4" y="10" width="16" height="12" rx="3" /><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v3" /></>,
  eye: <><path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  bag: <><path d="M4 7h16l1 15H3ZM8 8V6a4 4 0 0 1 8 0v2" /></>,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
  chevron: <path d="m9 5 7 7-7 7" />,
};

export default function Icon({ name, size = 20, style }: { name: string; size?: number; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>{paths[name] ?? paths.help}</svg>;
}
