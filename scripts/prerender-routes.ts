import fs from "node:fs";
import path from "node:path";
import { CATEGORIES, PRODUCTS, SITE_URL } from "../src/data/products";

const DIST_DIR = path.resolve(process.cwd(), "dist");
const BASE_URL = SITE_URL.replace(/\/$/, "");
const DEFAULT_OG_IMAGE = `${BASE_URL}/images/og-cover.jpg`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

interface RouteMeta {
  routePath: string;
  outFile: string;
  title: string;
  description: string;
  ogImage?: string;
  noindex?: boolean;
  omitCanonical?: boolean;
}

function applySeoToHtml(template: string, meta: RouteMeta): string {
  const canonicalUrl = `${BASE_URL}${meta.routePath.startsWith("/") ? meta.routePath : `/${meta.routePath}`}`;
  const ogImageUrl = meta.ogImage
    ? meta.ogImage.startsWith("http")
      ? meta.ogImage
      : `${BASE_URL}${meta.ogImage.startsWith("/") ? meta.ogImage : `/${meta.ogImage}`}`
    : DEFAULT_OG_IMAGE;

  let html = template;

  // Title
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);

  // Description
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`
  );

  // Canonical & hreflang alternates
  if (meta.omitCanonical) {
    html = html.replace(/\s*<link\s+rel="canonical"[\s\S]*?\/>/i, "");
    html = html.replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]+"[\s\S]*?\/>/gi, "");
  } else {
    html = html.replace(
      /<link\s+rel="canonical"[\s\S]*?\/>/i,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
    );
    html = html.replace(
      /<link\s+rel="alternate"\s+hreflang="(ar|en|x-default)"[\s\S]*?\/>/gi,
      (_match, lang) =>
        `<link rel="alternate" hreflang="${lang}" href="${escapeHtml(canonicalUrl)}" />`
    );
  }

  // Open Graph tags
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/i,
    `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`
  );

  // Twitter Card tags
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`
  );

  // Robots meta tag
  const robotsTag = `<meta name="robots" content="${meta.noindex ? "noindex, nofollow" : "index, follow"}" />`;
  if (/<meta\s+name="robots"/i.test(html)) {
    html = html.replace(/<meta\s+name="robots"[\s\S]*?\/>/i, robotsTag);
  } else {
    html = html.replace("</head>", `    ${robotsTag}\n  </head>`);
  }

  return html;
}

function writeRoute(template: string, meta: RouteMeta) {
  const fullPath = path.join(DIST_DIR, meta.outFile);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, applySeoToHtml(template, meta), "utf-8");
}

function main() {
  const indexHtmlPath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error("dist/index.html not found — run vite build first.");
  }

  const template = fs.readFileSync(indexHtmlPath, "utf-8");

  const routes: RouteMeta[] = [
    {
      routePath: "/",
      outFile: "index.html",
      title: "القائد ستور | إلكترونيات وساعات وإكسسوارات وأزياء",
      description:
        "تصفح تشكيلة القائد ستور من الإلكترونيات والساعات والإكسسوارات والأزياء. أضف منتجاتك للسلة واطلب بسهولة بنظام الدفع عند الاستلام.",
    },
    {
      routePath: "/cart",
      outFile: "cart/index.html",
      title: "سلة التسوق | القائد ستور",
      description: "راجع منتجاتك في سلة التسوق وأكمل طلبك بنظام الدفع عند الاستلام.",
    },
    {
      routePath: "/checkout",
      outFile: "checkout/index.html",
      title: "إتمام الطلب | القائد ستور",
      description: "أدخل بيانات التوصيل لتجهيز طلب الدفع عند الاستلام من القائد ستور.",
    },
    ...CATEGORIES.map((cat) => ({
      routePath: `/category/${cat.slug}`,
      outFile: `category/${cat.slug}/index.html`,
      title: `${cat.labelAr} | القائد ستور`,
      description: cat.descriptionAr,
    })),
    ...PRODUCTS.filter((p) => p.status !== "hidden").map((product) => ({
      routePath: `/product/${product.slug}`,
      outFile: `product/${product.slug}/index.html`,
      title: `${product.nameAr} | القائد ستور`,
      description: product.descriptionAr,
      ogImage: product.image,
    })),
    {
      routePath: "/404",
      outFile: "404.html",
      title: "الصفحة غير موجودة (404) | القائد ستور",
      description: "الرابط الذي تحاول الوصول إليه غير متاح حالياً.",
      noindex: true,
      omitCanonical: true,
    },
  ];

  for (const route of routes) {
    writeRoute(template, route);
  }

  console.log(`Pre-rendered SEO HTML shells for ${routes.length} routes (including 404.html).`);
}

main();
