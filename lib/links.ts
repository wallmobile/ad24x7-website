/** On pages other than home, "#section" links must point back to the home page ("/#section"). */
export const homeLink = (href: string, isHome: boolean) => (!isHome && href.startsWith("#") ? `/${href}` : href);

/**
 * For links to "/": already on the home page, scroll back to the top instead of reloading,
 * and drop any "#section" from the address bar so the URL stays a clean "/".
 */
export function scrollHomeToTop(e: React.MouseEvent, isHome: boolean) {
  if (!isHome) return;
  e.preventDefault();
  window.scrollTo({ top: 0 }); // smooth via `scroll-behavior` in globals.css (off for reduced motion)
  if (window.location.hash) history.replaceState(history.state, "", "/");
}
