// The app icon artwork, drawn in code so no image files are needed.
// Full-bleed background with the mark inside the central "safe zone", so it
// also works as a maskable icon (Android crops it into circles and squircles).
export function AppIconArtwork({ size }: { size: number }) {
  const mark = Math.round(size * 0.5);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #6366f1 0%, #4338ca 100%)",
      }}
    >
      <svg width={mark} height={mark} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4.5" width="18" height="16" rx="3" />
        <path d="M3 9.5h18" />
        <path d="M8 2.5v4M16 2.5v4" />
        <path d="M8.5 14.5l2.5 2.5 4.5-4.5" />
      </svg>
    </div>
  );
}
