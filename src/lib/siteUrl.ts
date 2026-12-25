/** Where email links return to. Set VITE_SITE_URL to the deployed address. */
export const siteUrl = () => (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() || window.location.origin;