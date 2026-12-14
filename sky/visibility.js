/* Pause a guided practice when its document leaves the foreground.
   Returning to the document deliberately does not resume it. */
export function bindGuidedAutoPause(doc, onPause) {
  if (!doc || typeof onPause !== "function") return () => {};
  const onVisibilityChange = () => {
    if (doc.hidden) onPause();
  };
  const onPageHide = () => onPause();
  doc.addEventListener("visibilitychange", onVisibilityChange);
  doc.addEventListener("pagehide", onPageHide);
  return () => {
    doc.removeEventListener("visibilitychange", onVisibilityChange);
    doc.removeEventListener("pagehide", onPageHide);
  };
}
