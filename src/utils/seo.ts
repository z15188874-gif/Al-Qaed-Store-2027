import { SITE_URL } from "../data/products";

export interface PageSeoOptions {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  noindex?: boolean;
}

const DEFAULT_OG_IMAGE = `${SITE_URL.replace(/\/$/, "")}/images/og-cover.jpg`;

function ensureMeta(
  selector: string,
  attrName: "name" | "property",
  attrValue: string,
  content: string
) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function ensureCanonical(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function ensureHreflang(hreflang: string, href: string) {
  let link = document.querySelector<HTMLLinkElement>(
    `link[rel="alternate"][hreflang="${hreflang}"]`
  );
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "alternate");
    link.setAttribute("hreflang", hreflang);
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function setPageSeo({
  title,
  description,
  path,
  ogImage,
  noindex = false,
}: PageSeoOptions) {
  const base = SITE_URL.replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${base}${normalizedPath}`;
  const imageUrl = ogImage
    ? ogImage.startsWith("http")
      ? ogImage
      : `${base}${ogImage.startsWith("/") ? ogImage : `/${ogImage}`}`
    : DEFAULT_OG_IMAGE;

  document.title = title;
  ensureMeta('meta[name="description"]', "name", "description", description);
  ensureMeta(
    'meta[name="robots"]',
    "name",
    "robots",
    noindex ? "noindex, nofollow" : "index, follow"
  );

  ensureCanonical(canonicalUrl);
  ensureHreflang("ar", canonicalUrl);
  ensureHreflang("en", canonicalUrl);
  ensureHreflang("x-default", canonicalUrl);

  ensureMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
  ensureMeta('meta[property="og:title"]', "property", "og:title", title);
  ensureMeta(
    'meta[property="og:description"]',
    "property",
    "og:description",
    description
  );
  ensureMeta('meta[property="og:image"]', "property", "og:image", imageUrl);

  ensureMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
  ensureMeta(
    'meta[name="twitter:description"]',
    "name",
    "twitter:description",
    description
  );
  ensureMeta('meta[name="twitter:image"]', "name", "twitter:image", imageUrl);
}
