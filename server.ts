import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type NewsTopic = 'hospital' | 'fremantle' | 'perth';

interface NewsArticle {
  id: string;
  title: string;
  source: string;
  link: string;
  publishedAt: string;
  topic: NewsTopic;
  topicLabel: string;
}

interface NewsFeedConfig {
  topic: NewsTopic;
  topicLabel: string;
  url: string;
}

// Strictly allowlisted free public RSS feeds (Australian English locale)
const ALLOWED_RSS_FEEDS: NewsFeedConfig[] = [
  {
    topic: 'hospital',
    topicLabel: 'Fremantle Hospital & Health',
    url: 'https://news.google.com/rss/search?q=%22Fremantle+Hospital%22+OR+%22Fiona+Stanley+Hospital%22+OR+%22South+Metropolitan+Health+Service%22+OR+%22WA+Health%22+Perth&hl=en-AU&gl=AU&ceid=AU:en',
  },
  {
    topic: 'fremantle',
    topicLabel: 'Fremantle Local',
    url: 'https://news.google.com/rss/search?q=Fremantle+Western+Australia&hl=en-AU&gl=AU&ceid=AU:en',
  },
  {
    topic: 'perth',
    topicLabel: 'Perth & WA',
    url: 'https://news.google.com/rss/search?q=Perth+Western+Australia+news&hl=en-AU&gl=AU&ceid=AU:en',
  },
];

const CACHE_TTL_MS = 10 * 60 * 1000; // Auto-refresh every 10 minutes
const MANUAL_REFRESH_COOLDOWN_MS = 60 * 1000; // Prevent upstream hammering
const MAX_XML_BYTES = 1_500_000;

let cachedPayload: {
  articles: NewsArticle[];
  updatedAt: string;
  fetchedAtMs: number;
} | null = null;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#8217;|&#x2019;/g, '’')
    .replace(/&#8216;|&#x2018;/g, '‘')
    .replace(/&#8220;|&#x201C;/g, '“')
    .replace(/&#8221;|&#x201D;/g, '”')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8212;|&mdash;/g, '—')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeExternalUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function extractTag(block: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? match[1].trim() : '';
}

function parseRssXml(xml: string, feed: NewsFeedConfig): NewsArticle[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  const results: NewsArticle[] = [];

  for (let i = 0; i < Math.min(items.length, 15); i++) {
    const itemXml = items[i];
    const rawTitle = decodeHtmlEntities(extractTag(itemXml, 'title'));
    const rawLink = decodeHtmlEntities(extractTag(itemXml, 'link'));
    const rawPubDate = decodeHtmlEntities(extractTag(itemXml, 'pubDate'));
    const rawSource = decodeHtmlEntities(extractTag(itemXml, 'source'));

    const safeLink = sanitizeExternalUrl(rawLink);
    if (!rawTitle || !safeLink) continue;

    // Google News appends " - Source Name" to titles; strip duplicate trailing source
    let cleanTitle = rawTitle;
    let sourceName = rawSource || 'WA News';

    const lastDashIdx = rawTitle.lastIndexOf(' - ');
    if (lastDashIdx > 20) {
      const possibleSource = rawTitle.slice(lastDashIdx + 3).trim();
      if (possibleSource.length > 1 && possibleSource.length <= 65) {
        cleanTitle = rawTitle.slice(0, lastDashIdx).trim();
        if (!rawSource) {
          sourceName = possibleSource;
        }
      }
    }

    // Simplify verbose ABC News source labels
    if (sourceName.includes('Australian Broadcasting Corporation')) {
      sourceName = 'ABC News';
    }

    const parsedDate = Date.parse(rawPubDate);
    const isoDate = Number.isNaN(parsedDate)
      ? new Date().toISOString()
      : new Date(parsedDate).toISOString();

    results.push({
      id: `${feed.topic}-${i}-${cleanTitle.slice(0, 24).toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      title: cleanTitle,
      source: sourceName,
      link: safeLink,
      publishedAt: isoDate,
      topic: feed.topic,
      topicLabel: feed.topicLabel,
    });
  }

  return results;
}

async function fetchFeed(feed: NewsFeedConfig): Promise<NewsArticle[]> {
  try {
    const response = await fetch(feed.url, {
      signal: AbortSignal.timeout(7500),
      headers: {
        'User-Agent': 'EverydayPerthDashboard/1.0 (RSS Reader)',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9',
      },
    });
    if (!response.ok) return [];
    const text = await response.text();
    if (text.length > MAX_XML_BYTES) {
      return parseRssXml(text.slice(0, MAX_XML_BYTES), feed);
    }
    return parseRssXml(text, feed);
  } catch {
    return [];
  }
}

async function getLatestPerthNews(forceRefresh: boolean): Promise<{
  articles: NewsArticle[];
  updatedAt: string;
}> {
  const now = Date.now();
  if (cachedPayload) {
    const age = now - cachedPayload.fetchedAtMs;
    if (!forceRefresh && age < CACHE_TTL_MS) {
      return {
        articles: cachedPayload.articles,
        updatedAt: cachedPayload.updatedAt,
      };
    }
    if (forceRefresh && age < MANUAL_REFRESH_COOLDOWN_MS) {
      return {
        articles: cachedPayload.articles,
        updatedAt: cachedPayload.updatedAt,
      };
    }
  }

  const settled = await Promise.all(ALLOWED_RSS_FEEDS.map((f) => fetchFeed(f)));
  const combined = settled.flat();

  // Deduplicate by normalized title while preserving priority order (hospital -> fremantle -> perth)
  const seen = new Set<string>();
  const deduped: NewsArticle[] = [];

  for (const article of combined) {
    const key = article.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(article);
  }

  // Sort newest first within each topic and overall
  deduped.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  if (deduped.length > 0) {
    cachedPayload = {
      articles: deduped.slice(0, 36),
      updatedAt: new Date().toISOString(),
      fetchedAtMs: now,
    };
  }

  if (cachedPayload) {
    return {
      articles: cachedPayload.articles,
      updatedAt: cachedPayload.updatedAt,
    };
  }

  return {
    articles: [],
    updatedAt: new Date().toISOString(),
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');

  // Live Perth, Fremantle & Fremantle Hospital RSS news endpoint
  app.get('/api/perth-news', async (req, res) => {
    const rawTopic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
    const validTopics = new Set(['all', 'hospital', 'fremantle', 'perth']);
    const topicFilter = validTopics.has(rawTopic) ? rawTopic : 'all';
    const forceRefresh = req.query.refresh === '1';

    try {
      const data = await getLatestPerthNews(forceRefresh);
      const articles =
        topicFilter === 'all'
          ? data.articles
          : data.articles.filter((a) => a.topic === topicFilter);

      res.setHeader('Cache-Control', 'public, max-age=120');
      res.json({
        articles,
        updatedAt: data.updatedAt,
        totalCount: data.articles.length,
      });
    } catch {
      res.status(502).json({
        articles: [],
        updatedAt: new Date().toISOString(),
        error: 'Unable to fetch live Perth news right now.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Everyday Perth server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
