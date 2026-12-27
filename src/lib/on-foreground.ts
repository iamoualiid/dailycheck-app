/** Calls back whenever the app returns to the foreground. Returns the cleanup function. */
export function onForeground(callback: () => void): () => void {
  const handleChange = () => {
    if (document.visibilityState === "visible") callback();
  };
  document.addEventListener("visibilitychange", handleChange);
  return () => document.removeEventListener("visibilitychange", handleChange);
}
