const paths = {
  book: "M12 7v13m0-13C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 2Z",
  sound: "M3 10v4h4l5 4V6l-5 4H3Zm13-1a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12",
  conversation: "M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 6h8m-8 4h5",
  bookmark: "M6 4h12v17l-6-4-6 4V4Z",
  settings: "M4 7h16M4 17h16M8 4v6m8 4v6",
  home: "m3 10 9-7 9 7v10h-6v-6H9v6H3V10Z",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  back: "M20 12H5m6-6-6 6 6 6",
  offline: "M3 8a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0m-9 4a5 5 0 0 1 6 0m-3 4h.01M3 3l18 18",
} as const;

export function SiteIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" className="site-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
