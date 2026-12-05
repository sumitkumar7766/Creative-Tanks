/**
 * Injects Cloudinary automatic format (`f_auto`), automatic quality (`q_auto`),
 * and bounded width (`w_<px>,c_limit`) when the URL points to res.cloudinary.com.
 */
export function optimizeCloudinaryUrl(url?: string | null, width = 800): string {
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (url.includes("f_auto") || url.includes("q_auto")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
}
