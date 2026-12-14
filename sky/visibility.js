/* Pause a guided practice when its document leaves the foreground.
   Returning to the document deliberately does not resume it. */
export function bindGuidedAutoPause(doc, onPause) {
  if (!doc || typeof onPause !== "function") return () => {};
  const win = doc.defaultView;
  const onVisibilityChange = () => {
    if (doc.hidden) onPause();
  };
  const onPageHide = () => onPause();
  doc.addEventListener("visibilitychange", onVisibilityChange);
  /* pagehide is a Window lifecycle event, not a Document event. */
  if (win && typeof win.addEventListener === "function") {
    win.addEventListener("pagehide", onPageHide);
  }
  return () => {
    doc.removeEventListener("visibilitychange", onVisibilityChange);
    if (win && typeof win.removeEventListener === "function") {
      win.removeEventListener("pagehide", onPageHide);
    }
  };
}
