// Generate the bilingual journal (blog) and the homepage teaser from the content modules.
// Run after changing shared homepage markup: node scripts/build-blog.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { blogPosts as blogPostsEn, blogIntro as blogIntroEn } from '../content/blog-posts.mjs';
import { blogPosts as blogPostsAr, blogIntro as blogIntroAr } from '../content/blog-posts.ar.mjs';
import {
  alternateLinks, escapeHtml, extractChrome, localPath, localUrl, locales, origin, publicDir, readHtml, switchLanguage
} from './build-helpers.mjs';

const content = {
  en: { posts: blogPostsEn, intro: blogIntroEn },
  ar: { posts: blogPostsAr, intro: blogIntroAr }
};

const copy = {
  en: {
    home: 'Home', blog: 'Blog', hubHeading: 'The Lash & Laid Journal',
    journalEyebrow: 'The Lash & Laid blog', journalHeading: 'Notes for your<br>next look.',
    allGuides: 'Explore all guides', readGuide: 'Read guide', minRead: 'min read',
    keyTakeaways: 'Key takeaways', inThisGuide: 'In this guide',
    more: 'More from the journal', browseAll: 'Browse all guides',
    openMenu: 'Blog menu'
  },
  ar: {
    home: 'الرئيسية', blog: 'المدونة', hubHeading: 'مدونة Lash & Laid',
    journalEyebrow: 'مدونة Lash & Laid', journalHeading: 'قبل ما تحجزي،<br>اقري شوية.',
    allGuides: 'شوفي كل المقالات', readGuide: 'اقري الدليل', minRead: 'دقايق قراءة',
    keyTakeaways: 'أهم النقط', inThisGuide: 'في المقال ده',
    more: 'اقري كمان من المدونة', browseAll: 'شوفي كل المقالات',
    openMenu: 'قائمة المدونة'
  }
};

const stripMarkup = html => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const wordCount = html => stripMarkup(html).split(' ').filter(Boolean).length;
const readMinutes = html => Math.max(1, Math.round(wordCount(html) / 200));
const formatDate = (locale, value) => new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB',
  { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T00:00:00Z`));
const assetUrl = filename => `${origin}/assets/${filename}`;

function heroImage(post, eager = true) {
  const small = post.image.replace(/\.webp$/, '-480.webp');
  const srcset = existsSync(join(publicDir, 'assets', small))
    ? ` srcset="/assets/${small} 480w, /assets/${post.image} 787w" sizes="(max-width: 900px) 92vw, 420px"` : '';
  return `<img src="/assets/${post.image}"${srcset} alt="${escapeHtml(post.imageAlt)}" width="787" height="1400"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}

function postCard(locale, post, heading = 'h3') {
  const labels = copy[locale];
  const level = heading === 'h2' ? 'h2' : 'h3';
  return `<article class="post-card"><a href="${localPath(locale, `/blog/${post.slug}/`)}">
<div class="post-card-media">${heroImage(post, false)}</div>
<div class="post-card-body"><p class="post-card-meta">${escapeHtml(post.category)}<span aria-hidden="true"> · </span><time datetime="${post.publishedAt}">${formatDate(locale, post.publishedAt)}</time></p><${level} class="post-card-title">${escapeHtml(post.title)}</${level}><p class="post-card-excerpt">${escapeHtml(post.excerpt)}</p><span class="post-card-read">${escapeHtml(labels.readGuide)}</span></div>
</a></article>`;
}

function breadcrumbs(locale, post) {
  const labels = copy[locale];
  const blogPath = localPath(locale, '/blog/');
  return `<nav class="breadcrumbs" aria-label="${locale === 'ar' ? 'مسار التنقل' : 'Breadcrumb'}"><a href="${localPath(locale, '/')}">${labels.home}</a><span aria-hidden="true">/</span><a href="${blogPath}">${labels.blog}</a>${post ? `<span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(post.title)}</span>` : ''}</nav>`;
}

function head(locale, route, { title, description, image = 'lash-laid-hero.webp', type = 'website', schema, scripts, article = null }) {
  const lang = locales[locale];
  const url = localUrl(locale, route);
  const imageUrl = assetUrl(image);
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta name="robots" content="index, follow, max-image-preview:large"><meta name="theme-color" content="#450c2e">
<link rel="canonical" href="${url}">
${alternateLinks(route)}
<link rel="icon" type="image/svg+xml" href="/assets/lash-laid-icon-plum.svg"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/service-pages.css">${locale === 'ar' ? '<link rel="stylesheet" href="/rtl.css">' : ''}
<meta property="og:type" content="${type}"><meta property="og:site_name" content="Lash &amp; Laid"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${imageUrl}"><meta property="og:locale" content="${lang.ogLocale}"><meta property="og:locale:alternate" content="${lang.alternateOgLocale}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${imageUrl}">
${article ? `<meta property="article:published_time" content="${article.publishedAt}"><meta property="article:modified_time" content="${article.updatedAt}"><meta property="article:section" content="${escapeHtml(article.category)}">` : ''}
<script type="application/ld+json">${JSON.stringify(schema)}</script>
${scripts}`;
}

function blogIndexSchema(locale) {
  const url = localUrl(locale, '/blog/');
  const { posts, intro } = content[locale];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog', '@id': `${url}#blog`, url, name: copy[locale].hubHeading, description: intro.description,
        publisher: { '@id': `${origin}/#business` }, isPartOf: { '@id': `${origin}/#website` }, inLanguage: locale === 'ar' ? 'ar' : 'en',
        blogPost: posts.map(post => {
          const postUrl = localUrl(locale, `/blog/${post.slug}/`);
          return { '@type': 'BlogPosting', '@id': `${postUrl}#article`, url: postUrl, headline: post.title,
            datePublished: post.publishedAt, dateModified: post.updatedAt, image: assetUrl(post.image), inLanguage: locale === 'ar' ? 'ar' : 'en' };
        })
      },
      {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
          { '@type': 'ListItem', position: 1, name: copy[locale].home, item: localUrl(locale, '/') },
          { '@type': 'ListItem', position: 2, name: copy[locale].blog, item: url }
        ]
      }
    ]
  };
}

function articleSchema(locale, post) {
  const url = localUrl(locale, `/blog/${post.slug}/`);
  const language = locale === 'ar' ? 'ar' : 'en';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting', '@id': `${url}#article`, url, headline: post.title, description: post.description,
        image: { '@type': 'ImageObject', url: assetUrl(post.image), width: 787, height: 1400 },
        datePublished: post.publishedAt, dateModified: post.updatedAt,
        author: { '@type': 'Organization', name: 'Lash & Laid', url: origin },
        publisher: { '@type': 'Organization', '@id': `${origin}/#business`, name: 'Lash & Laid', url: origin,
          logo: { '@type': 'ImageObject', url: assetUrl('lash-laid-logo-plum.svg') } },
        mainEntityOfPage: { '@id': `${url}#webpage` }, isPartOf: { '@id': `${origin}/#website` },
        articleSection: post.category, inLanguage: language, wordCount: wordCount(post.body)
      },
      {
        '@type': 'WebPage', '@id': `${url}#webpage`, url, name: post.seoTitle, description: post.description,
        isPartOf: { '@id': `${origin}/#website` }, about: { '@id': `${origin}/#business` }, inLanguage: language,
        primaryImageOfPage: { '@type': 'ImageObject', url: assetUrl(post.image) }
      },
      {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
          { '@type': 'ListItem', position: 1, name: copy[locale].home, item: localUrl(locale, '/') },
          { '@type': 'ListItem', position: 2, name: copy[locale].blog, item: localUrl(locale, '/blog/') },
          { '@type': 'ListItem', position: 3, name: post.title, item: url }
        ]
      }
    ]
  };
}

function renderBlogIndex(locale, chrome) {
  const labels = copy[locale];
  const { posts, intro } = content[locale];
  const route = '/blog/';
  const hubHeadingHtml = locale === 'ar'
    ? 'مدونة <span class="brand-inline" dir="ltr">Lash &amp; Laid</span>'
    : 'The <span class="brand-inline" dir="ltr">Lash &amp; Laid</span> Journal';
  const header = switchLanguage(chrome.header, locale, route);
  const footer = chrome.footer;
  const schema = blogIndexSchema(locale);
  return `<!doctype html>
<!-- Generated by scripts/build-blog.mjs. Edit content/blog-posts.mjs, content/blog-posts.ar.mjs or scripts/build-blog.mjs. -->
<html lang="${locales[locale].htmlLang}"${locale === 'ar' ? ' dir="rtl"' : ''}><head>
${head(locale, route, { title: intro.title, description: intro.description, image: posts[0]?.image, schema, scripts: chrome.scripts })}
</head><body><a class="skip-link" href="#main">${locale === 'ar' ? 'روحي للمحتوى' : 'Skip to content'}</a><div class="site" id="top">${header}
<main class="detail-page blog-page" id="main">
${breadcrumbs(locale)}
<header class="blog-hero"><p class="eyebrow">${escapeHtml(locale === 'ar' ? 'Lash & Laid · القاهرة الجديدة' : 'Lash & Laid · New Cairo')}</p><h1>${hubHeadingHtml}</h1><p>${escapeHtml(intro.description)}</p></header>
<div class="post-grid">
${posts.map(post => postCard(locale, post, 'h2')).join('\n')}
</div>
</main>${footer}</div>${chrome.dialog}${chrome.consent}</body></html>\n`;
}

function renderArticle(locale, chrome, post) {
  const labels = copy[locale];
  const route = `/blog/${post.slug}/`;
  const url = localUrl(locale, route);
  const header = switchLanguage(chrome.header, locale, route);
  const footer = chrome.footer;
  const schema = articleSchema(locale, post);
  const headings = [...post.body.matchAll(/<h2\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)]
    .map(match => ({ id: match[1], text: stripMarkup(match[2]) }));
  const toc = headings.length ? `<nav class="article-toc" aria-labelledby="article-toc-title"><h2 id="article-toc-title">${labels.inThisGuide}</h2><ol>${headings.map(h => `<li><a href="#${escapeHtml(h.id)}">${escapeHtml(h.text)}</a></li>`).join('')}</ol></nav>` : '';
  const others = content[locale].posts.filter(item => item.slug !== post.slug).slice(0, 3);
  const articleHead = head(locale, route, {
    title: post.seoTitle, description: post.description, image: post.image, type: 'article', schema, scripts: chrome.scripts, article: post
  });
  return `<!doctype html>
<!-- Generated by scripts/build-blog.mjs. Edit content/blog-posts.mjs, content/blog-posts.ar.mjs or scripts/build-blog.mjs. -->
<html lang="${locales[locale].htmlLang}"${locale === 'ar' ? ' dir="rtl"' : ''}><head>
${articleHead}
</head><body><a class="skip-link" href="#main">${locale === 'ar' ? 'روحي للمحتوى' : 'Skip to content'}</a><div class="site" id="top">${header}
<main class="detail-page article-page" id="main">
${breadcrumbs(locale, post)}
<article class="article">
<header class="article-header"><div><p class="eyebrow">${escapeHtml(post.category)}</p><h1>${escapeHtml(post.title)}</h1><p class="article-dek">${escapeHtml(post.excerpt)}</p><p class="article-meta">Lash &amp; Laid<span aria-hidden="true"> · </span><time datetime="${post.publishedAt}">${formatDate(locale, post.publishedAt)}</time><span aria-hidden="true"> · </span>${readMinutes(post.body)} ${escapeHtml(labels.minRead)}</p></div>
${heroImage(post)}
</header>
<div class="article-layout">
<div class="article-aside">
<section class="article-takeaways" aria-labelledby="article-takeaways-title"><h2 id="article-takeaways-title">${labels.keyTakeaways}</h2><ul>${post.keyTakeaways.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>
${toc}
</div>
<div class="article-body">${post.body}</div>
</div>
</article>
${others.length ? `<section class="related-reading" aria-labelledby="related-reading-title"><div class="related-heading"><div><p class="eyebrow">${labels.blog}</p><h2 id="related-reading-title">${labels.more}</h2></div><a class="text-link" href="${localPath(locale, '/blog/')}">${labels.browseAll} <svg class="icon-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7v10H7"/></svg></a></div><div class="post-grid post-grid-compact">${others.map(item => postCard(locale, item, 'h3')).join('\n')}</div></section>` : ''}
</main>${footer}</div>${chrome.dialog}${chrome.consent}</body></html>\n`;
}

function homepageTeaser(locale) {
  const labels = copy[locale];
  const posts = content[locale].posts.slice(0, 3);
  return `<section class="journal" id="journal" aria-labelledby="journal-title">
<div class="section-heading journal-heading"><div><p class="eyebrow">${escapeHtml(labels.journalEyebrow)}</p><h2 id="journal-title">${labels.journalHeading}</h2></div><a class="text-link" href="${localPath(locale, '/blog/')}">${escapeHtml(labels.allGuides)} <svg class="icon-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7v10H7"/></svg></a></div>
<div class="post-grid journal-grid">${posts.map(post => postCard(locale, post, 'h3')).join('\n')}</div>
</section>`;
}

function updateHomepage(locale) {
  const file = join(publicDir, locale === 'ar' ? 'ar' : '', 'index.html');
  const pattern = /<!-- BLOG_TEASERS_START -->[\s\S]*?<!-- BLOG_TEASERS_END -->/;
  const html = readFileSync(file, 'utf8');
  if (!pattern.test(html)) throw new Error(`Missing BLOG_TEASERS markers in ${file}`);
  writeFileSync(file, html.replace(pattern, `<!-- BLOG_TEASERS_START -->\n${homepageTeaser(locale)}\n<!-- BLOG_TEASERS_END -->`));
}

for (const locale of Object.keys(content)) {
  const home = readHtml('/');
  const arabicHome = locale === 'ar' ? readFileSync(join(publicDir, 'ar', 'index.html'), 'utf8') : null;
  const chrome = extractChrome(locale === 'ar' ? arabicHome : home, locale);
  const blogDir = join(publicDir, locale === 'ar' ? 'ar' : '', 'blog');
  mkdirSync(blogDir, { recursive: true });
  writeFileSync(join(blogDir, 'index.html'), renderBlogIndex(locale, chrome));
  for (const post of content[locale].posts) {
    mkdirSync(join(blogDir, post.slug), { recursive: true });
    writeFileSync(join(blogDir, post.slug, 'index.html'), renderArticle(locale, chrome, post));
  }
  updateHomepage(locale);
  console.log(`Built ${content[locale].posts.length} ${locale} posts and the ${locale} blog index.`);
}
