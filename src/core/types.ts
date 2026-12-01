/** Social networks / channels a piece of content can target. */
export const PLATFORMS = [
  'instagram',
  'tiktok',
  'youtube',
  'facebook',
  'linkedin',
  'x',
  'threads',
  'pinterest',
  'blog',
  'newsletter',
  'other',
] as const;
export type Platform = (typeof PLATFORMS)[number];

/** Production pipeline, in order. */
export const STATUSES = ['idea', 'pending', 'recording', 'editing', 'review', 'published'] as const;
export type Status = (typeof STATUSES)[number];

export const FORMATS = ['reel', 'short', 'post', 'carousel', 'story', 'video', 'article', 'thread', 'other'] as const;
export type Format = (typeof FORMATS)[number];

/** Calendar day in local time, formatted `YYYY-MM-DD`. */
export type ISODate = string;

export interface ContentItem {
  id: string;
  title: string;
  platform: Platform;
  status: Status;
  format: Format;
  /** Planned publication day. `null` means "unscheduled" (an idea in the backlog). */
  date: ISODate | null;
  /** Free-form notes about the idea. */
  notes: string;
  /** Video script / long-form text. */
  script: string;
  /** Caption / copy that will be published. */
  copy: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

/** Editable subset used by forms. */
export type ItemDraft = Omit<ContentItem, 'id' | 'createdAt' | 'updatedAt'>;

export interface Filters {
  /** Free text, matched against title, notes, script, copy and tags. */
  query: string;
  /** Empty array = all platforms. */
  platforms: Platform[];
  /** Empty array = all statuses. */
  statuses: Status[];
  /** Inclusive lower bound, `''` = no bound. Unscheduled items are excluded when a bound is set. */
  from: ISODate | '';
  /** Inclusive upper bound, `''` = no bound. */
  to: ISODate | '';
}

export const EMPTY_FILTERS: Filters = { query: '', platforms: [], statuses: [], from: '', to: '' };

export const isPlatform = (v: unknown): v is Platform => PLATFORMS.includes(v as Platform);
export const isStatus = (v: unknown): v is Status => STATUSES.includes(v as Status);
export const isFormat = (v: unknown): v is Format => FORMATS.includes(v as Format);
