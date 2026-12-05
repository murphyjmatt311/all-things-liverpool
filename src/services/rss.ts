import { FALLBACK_IMAGE_URL } from '../constants';
import { decodeHtmlEntities, parseRssDate } from '../utils/formatters';

export interface NewsItem {
    title: string;
    link: string;
    pubDate: string;
    contentSnippet?: string;
    content?: string;
    source: string;
    isoDate?: string;
    enclosure?: {
        url: string;
        type?: string;
    };
    tags: string[];
    type?: 'podcast' | 'news';
}

interface RawRSSItem {
    title: string;
    link: string;
    pubDate: string;
    description: string;
    content: string;
    thumbnail: string;
    enclosure?: {
        link: string;
    };
}

interface SourceConfig {
    name: string;
    url: string;
    type?: 'podcast' | 'news';
}

const SOURCES: SourceConfig[] = [
    { name: 'Liverpool.com', url: 'https://www.liverpool.com/?service=rss' },
    { name: 'The Guardian', url: 'https://www.theguardian.com/football/liverpool/rss' },
    { name: 'Reddit', url: 'https://www.reddit.com/r/LiverpoolFC/top/.rss?t=day' },
    { name: 'Anfield Watch', url: 'https://www.anfieldwatch.co.uk/feed' },
    { name: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/football/teams/liverpool/rss.xml' },
    { name: 'Liverpool Echo', url: 'https://www.liverpoolecho.co.uk/liverpool-fc/?service=rss' },
    { name: 'This Is Anfield', url: 'https://www.thisisanfield.com/feed/' },
    { name: 'Empire of the Kop', url: 'https://www.empireofthekop.com/feed/' },
    // Podcasts
    { name: 'Walk On', url: 'https://feeds.acast.com/public/shows/walk-on-the-athletic-fcs-liverpool-show', type: 'podcast' },
    { name: 'The Anfield Wrap', url: 'https://feeds.megaphone.fm/COMG6516013185', type: 'podcast' },
];

const RSS2JSON_API = 'https://api.rss2json.com/v1/api.json?rss_url=';

// Keywords for auto-tagging
const TAG_KEYWORDS: Record<string, string[]> = {
    // Players
    'Arne Slot': ['slot', 'head coach', 'manager'],
    'Mohamed Salah': ['salah', 'mo salah', 'egyptian king'],
    'Virgil van Dijk': ['van dijk', 'virgil', 'vvd'],
    'Trent Alexander-Arnold': ['trent', 'alexander-arnold', 'taa'],
    'Darwin Nunez': ['nunez', 'darwin'],
    'Luis Diaz': ['diaz', 'lucho'],
    'Dominik Szoboszlai': ['szoboszlai', 'dom'],
    'Alexis Mac Allister': ['mac allister', 'macca'],
    'Alisson Becker': ['alisson', 'becker'],
    'Ryan Gravenberch': ['gravenberch'],
    'Ibrahima Konate': ['konate', 'ibou'],
    'Diogo Jota': ['jota', 'diogo'],
    'Cody Gakpo': ['gakpo', 'cody'],
    'Andy Robertson': ['robertson', 'robbo'],
    'Curtis Jones': ['curtis jones', 'curtis'],
    'Harvey Elliott': ['elliott', 'harvey'],
    'Caoimhin Kelleher': ['kelleher', 'caoimhin'],
    'Wataru Endo': ['endo', 'wataru'],
    'Jarell Quansah': ['quansah'],
    'Conor Bradley': ['bradley'],
    'Kostas Tsimikas': ['tsimikas', 'kostas'],
    'Joe Gomez': ['gomez', 'joe'],
    'Federico Chiesa': ['chiesa'],
    'Alexander Isak': ['isak', 'alexander isak'],

    // Topics
    'Transfers': ['transfer', 'signing', 'bid', 'target', 'rumour', 'gossip', 'deal'],
    'Premier League': ['premier league', 'pl', 'league table'],
    'Champions League': ['champions league', 'ucl', 'europe'],
    'Carabao Cup': ['carabao cup', 'league cup'],
    'FA Cup': ['fa cup'],
    'Academy': ['academy', 'u21', 'u18', 'youth', 'nyoni', 'danns'],
    'Injuries': ['injury', 'injured', 'fitness', 'sidelined'],
    'FSG': ['fsg', 'fenway', 'henry', 'owners', 'edwards', 'hughes'],
    'Match Report': ['match report', 'player ratings', 'verdict', 'analysis'],
    'Interviews': ['interview', 'quotes', 'spoke to'],
};

const generateTags = (title: string, content: string): string[] => {
    const text = `${title} ${content}`.toLowerCase();
    const tags = new Set<string>();

    Object.entries(TAG_KEYWORDS).forEach(([tag, keywords]) => {
        if (keywords.some(keyword => text.includes(keyword))) {
            tags.add(tag);
        }
    });

    // Limit to 4 tags
    return Array.from(tags).slice(0, 4);
};

export const fetchNews = async (): Promise<NewsItem[]> => {
    const promises = SOURCES.map(async (source) => {
        try {
            // CRITICAL: Put the timestamp INSIDE the rss_url to force rss2json to fetch fresh data
            const targetUrl = source.url + (source.url.includes('?') ? '&' : '?') + '_t=' + Date.now();
            const response = await fetch(`${RSS2JSON_API}${encodeURIComponent(targetUrl)}`);
            const data = await response.json();

            if (data.status !== 'ok') {
                return [];
            }

            return (data.items as RawRSSItem[]).map((item) => {
                let imageUrl = item.thumbnail || item.enclosure?.link;

                // Enhance image quality for Reach PLC sites (Liverpool.com, Echo)
                if (imageUrl && (imageUrl.includes('i2-prod.liverpool.com') || imageUrl.includes('i2-prod.liverpoolecho.co.uk'))) {
                    imageUrl = imageUrl.replace(/\/s\d+\//, '/s1200/');
                }

                // Enhance image quality for The Guardian
                if (imageUrl && imageUrl.includes('i.guim.co.uk')) {
                    imageUrl = imageUrl.split('?')[0];
                }

                // Fallback for Anfield Watch
                if (!imageUrl && source.name === 'Anfield Watch') {
                    imageUrl = FALLBACK_IMAGE_URL;
                }

                // Handle Reddit thumbnails
                if (source.name === 'Reddit') {
                    if (!imageUrl || ['self', 'default', 'nsfw'].includes(imageUrl)) {
                        imageUrl = FALLBACK_IMAGE_URL;
                    }
                }

                const cleanTitle = decodeHtmlEntities(item.title || '');
                const tags = generateTags(cleanTitle, item.description || '');

                return {
                    title: cleanTitle,
                    link: item.link || item.enclosure?.link || '',
                    pubDate: item.pubDate,
                    contentSnippet: item.description,
                    content: item.content,
                    source: source.name,
                    isoDate: item.pubDate,
                    enclosure: imageUrl ? { url: imageUrl } : undefined,
                    tags,
                    type: source.type || 'news',
                };
            });
        } catch (error) {
            console.error(`Error fetching ${source.name}:`, error);
            return [];
        }
    });

    const results = await Promise.all(promises);
    const allItems = results.flat();

    const nonRedditItems = allItems
        .filter((item) => item.source !== 'Reddit')
        .sort((a, b) => {
            const dateB = parseRssDate(b.isoDate || b.pubDate)?.getTime() ?? 0;
            const dateA = parseRssDate(a.isoDate || a.pubDate)?.getTime() ?? 0;
            return dateB - dateA;
        });

    // Preserve Reddit's native "top today" ranking rather than re-sorting by timestamp
    const redditItems = allItems.filter((item) => item.source === 'Reddit');

    return [...nonRedditItems, ...redditItems];
};
