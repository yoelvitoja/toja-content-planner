import { addDays, toISODate } from './dates';
import type { ContentItem, ItemDraft } from './types';

type Seed = Omit<ItemDraft, 'date'> & { offset: number | null };

/**
 * Fictional demo content for a made-up coffee shop ("Café Ejemplo / Example Café").
 * It contains no real brands, people or customer data. Dates are relative to
 * "today" so the demo always looks alive.
 */
const SEEDS: Seed[] = [
  { offset: -9, platform: 'instagram', format: 'reel', status: 'published', title: 'Behind the bar: how we pull a perfect espresso',
    notes: 'Close-up shots, no voice-over, ASMR style.', script: '0-3s: hook — "Why is your espresso bitter?"\n3-15s: dose, tamp, pull.\n15-20s: result + CTA.',
    copy: 'Dose. Tamp. Pull. ☕ Save this for your next brew.', tags: ['coffee', 'behind-the-scenes'] },
  { offset: -4, platform: 'tiktok', format: 'short', status: 'published', title: '3 mistakes with your home coffee grinder',
    notes: 'Talking head + B-roll.', script: 'Hook: "Your grinder is ruining your coffee."\n1) Stale beans\n2) Wrong grind size\n3) Never cleaning it.', copy: '3 grinder mistakes ☕ #coffeetips', tags: ['education', 'tips'] },
  { offset: -1, platform: 'linkedin', format: 'article', status: 'review', title: 'What a small café learned from 12 months of consistent content',
    notes: 'Fictional case study. Needs a final read-through.', script: '', copy: 'A year of posting consistently taught us three things…', tags: ['storytelling'] },
  { offset: 0, platform: 'instagram', format: 'carousel', status: 'editing', title: 'Menu spotlight: seasonal drinks',
    notes: 'Six slides. Brand colours only.', script: 'Slide 1: cover\nSlides 2-5: one drink each\nSlide 6: where to find us', copy: 'Autumn is here 🍂 Which one are you trying first?', tags: ['menu', 'seasonal'] },
  { offset: 1, platform: 'tiktok', format: 'short', status: 'recording', title: 'POV: first customer of the morning',
    notes: 'Film at opening time, natural light.', script: 'POV style, no talking. On-screen text only.', copy: 'POV: you are first in line ☀️', tags: ['pov', 'trend'] },
  { offset: 2, platform: 'youtube', format: 'video', status: 'pending', title: 'Cold brew at home: full tutorial',
    notes: '8-10 min. Ingredient list in the description.', script: 'Intro (30s)\nEquipment\nRecipe\nCommon mistakes\nOutro + CTA', copy: 'Make cafe-quality cold brew at home. Recipe below ⬇️', tags: ['tutorial', 'cold-brew'] },
  { offset: 3, platform: 'facebook', format: 'post', status: 'pending', title: 'Weekend opening hours announcement',
    notes: 'Include the map link.', script: '', copy: 'This weekend we open 9:00–15:00. See you there!', tags: ['announcement'] },
  { offset: 5, platform: 'instagram', format: 'story', status: 'idea', title: 'Poll: oat, soy or almond?',
    notes: 'Quick interactive story, results shared next day.', script: '', copy: '', tags: ['engagement', 'poll'] },
  { offset: 7, platform: 'newsletter', format: 'article', status: 'idea', title: 'Monthly newsletter: new beans + recipes',
    notes: 'Three sections + one discount code (fictional).', script: '', copy: '', tags: ['email'] },
  { offset: 10, platform: 'pinterest', format: 'post', status: 'idea', title: 'Pin series: latte art patterns',
    notes: 'Vertical 2:3 images.', script: '', copy: '', tags: ['latte-art'] },
  { offset: null, platform: 'tiktok', format: 'short', status: 'idea', title: 'Trend idea: "things only baristas notice"',
    notes: 'Unscheduled — waiting for a good slot.', script: '', copy: '', tags: ['trend'] },
  { offset: null, platform: 'blog', format: 'article', status: 'idea', title: 'Guide: choosing coffee beans by roast level',
    notes: 'SEO piece. Target keyword: "light vs dark roast".', script: '', copy: '', tags: ['seo', 'guide'] },
  { offset: null, platform: 'youtube', format: 'video', status: 'idea', title: 'Day in the life of a café owner',
    notes: 'Vlog format, 6-8 min.', script: '', copy: '', tags: ['vlog'] },
];

export function buildDemoItems(today: Date = new Date()): ContentItem[] {
  const base = toISODate(today);
  const now = today.toISOString();
  return SEEDS.map(({ offset, ...rest }, i) => ({
    ...rest,
    id: `demo-${String(i + 1).padStart(2, '0')}`,
    date: offset === null ? null : addDays(base, offset),
    createdAt: now,
    updatedAt: now,
  }));
}
