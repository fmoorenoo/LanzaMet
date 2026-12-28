/*
 * The site's pages with today's data in their HTML. The build prerenders each
 * page without weather (it would be old by the time someone read it) and marks
 * the places it belongs in with `data-served`. For the addresses listed in
 * wrangler.jsonc (run_worker_first) the Worker takes the page's file, writes
 * today's words into those places and into its description, and leaves them in
 * a data block for the app to keep on screen while it starts
 * (src/app/core/served). Search engines and link readers then find the day in
 * the page itself, without running the app.
 *
 * The page never depends on the data: if they can't be had in time, the file
 * goes out as it was built.
 */
import { LOCATIONS } from '../src/app/core/data/locations';
import type {
  AirQualityDto,
  ForecastDto,
  MarineDto,
} from '../src/app/core/data/http/open-meteo.dto';
import {
  toSeaForecast,
  toTideForecast,
  toWeatherForecast,
} from '../src/app/core/data/http/open-meteo.mappers';
import { samePoint } from '../src/app/core/data/http/open-meteo.queries';
import { LANGS, type Lang } from '../src/app/core/i18n/i18n.model';
import { langOfPath, readPath } from '../src/app/core/i18n/localized-paths';
import { servedTides } from '../src/app/served/served-tides';
import { servedToday, type ServedToday, type ServedZone } from '../src/app/served/served-today';
import type { GeoPoint, LocationId } from '../src/app/core/models';
import { islandDateKey } from '../src/app/core/utils/time';
import type { Env } from './api.ts';
import { remember, rememberAhead } from './edge-cache.ts';
import { keptText, TIDES_LIFE_S, turnAt, WORDS_LIFE_S, type WordStore } from './kept.ts';

/*
 * The part of Cloudflare's HTMLRewriter used here (developers.cloudflare.com/workers/runtime-apis/html-rewriter),
 * a streaming parser: the page is changed as it goes by, never held whole.
 */
interface RewrittenElement {
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  /** As text: whatever it holds is escaped. */
  setInnerContent(text: string): void;
  onEndTag(handler: (end: { before(html: string, options: { html: true }): void }) => void): void;
}
declare const HTMLRewriter: new () => {
  on(
    selector: string,
    handler: { element(element: RewrittenElement): void },
  ): InstanceType<typeof HTMLRewriter>;
  transform(response: Response): Response;
};

const MINUTE = 60_000;
/** The day's words are written again at most this often; the data under them is cached apart. */
const WORDS = { ttlMs: 10 * MINUTE, staleMs: 50 * MINUTE };
/** How long a page waits for its words when nobody has asked for them in the last hour. */
const PATIENCE_MS = 1_200;
/** Same name as in src/app/core/served/served.store.ts, which reads it. */
const SERVED_ID = 'served-today';

/** What the runtime lends a request: work that may outlive its answer. */
export interface Context {
  waitUntil(work: Promise<unknown>): void;
}

export interface IslandAnswers {
  readonly forecasts: readonly ForecastDto[];
  readonly dust: readonly AirQualityDto[] | null;
  readonly marine: readonly MarineDto[] | null;
  readonly seaPoints: readonly GeoPoint[];
}

/**
 * The answer's hours up to two days from now. The words speak of today, and
 * reading the other five for nine places would spend the Worker's CPU time
 * (10 ms a request on the free plan) on hours nobody uses.
 */
function nearHours<T extends { readonly hourly: { readonly time: readonly number[] } }>(
  dto: T,
  now: Date,
): T {
  const limit = now.getTime() / 1000 + 48 * 3600;
  const found = dto.hourly.time.findIndex((t) => t > limit);
  const count = found < 0 ? dto.hourly.time.length : found;
  const hourly = Object.fromEntries(
    Object.entries(dto.hourly).map(([name, values]) => [
      name,
      (values as readonly unknown[]).slice(0, count),
    ]),
  );
  return { ...dto, hourly };
}

/** Every place, read with the web's own mappers. */
export function servedZones(answers: IslandAnswers, now: Date): ServedZone[] {
  return LOCATIONS.flatMap((location, index) => {
    const forecast = answers.forecasts[index];
    if (!forecast) return [];
    const point = location.coverage.sea;
    const seaIndex = point ? answers.seaPoints.findIndex((p) => samePoint(p, point)) : -1;
    const sea = answers.marine?.[seaIndex];
    const marine = sea ? nearHours(sea, now) : null;
    const dust = answers.dust?.[index];
    return [
      {
        location,
        weather: toWeatherForecast(
          location.id,
          nearHours(forecast, now),
          dust ? nearHours(dust, now) : null,
          now,
          now,
        ),
        sea: marine ? toSeaForecast(location.id, marine, now, now) : null,
        tides: marine ? toTideForecast(location.id, marine) : null,
      },
    ];
  });
}

const wordsKey = (lang: Lang) => `served|${lang}`;

/** Today's words in a language, worked out now. */
async function writeWords(lang: Lang, load: () => Promise<IslandAnswers>): Promise<string> {
  const now = new Date();
  return JSON.stringify(servedToday(servedZones(await load(), now), now, lang));
}

/**
 * Today's words in a language, or null when they can't be had in time. With a
 * store, a visit only reads: it never does the runs' work, so it can't fail
 * for it. Without one (Node), the visit writes the shared copy itself.
 */
async function wordsFor(
  lang: Lang,
  load: () => Promise<IslandAnswers>,
  context: Context,
  store: WordStore | undefined,
): Promise<ServedToday | null> {
  const text = store
    ? keptText(store, wordsKey(lang))
    : rememberAhead(
        wordsKey(lang),
        WORDS,
        () => writeWords(lang, load),
        (work) => context.waitUntil(work),
      ).then((copy) => copy.text);
  const words = text.then((found) => {
    if (found === null) return null;
    const today = JSON.parse(found) as ServedToday;
    // Just after midnight the copy still speaks of yesterday: its "tomorrow" is today.
    return today.day === islandDateKey(new Date()) ? today : null;
  });
  // A page that gives up waiting still lets the work end, for the next one.
  context.waitUntil(words.catch(() => undefined));
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), PATIENCE_MS);
  });
  try {
    return await Promise.race([words, late]);
  } catch (error) {
    console.error('[pages]', lang, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** A day's tides don't change: each table is worked out once a day, wherever it is asked for. */
const TIDES = { ttlMs: 24 * 60 * MINUTE, staleMs: 0 };

const tidesKey = (day: Date, zone: LocationId | null, lang: Lang) =>
  `tides|${islandDateKey(day)}|${zone ?? ''}|${lang}`;

/** The words of a page of tides, or null for any other page. */
function tidesFor(path: string, store: WordStore | undefined): Promise<ServedToday | null> | null {
  const address = readPath(path);
  if (!address) return null;
  const isTides = 'view' in address ? address.view === 'tides' : address.page === 'tides';
  if (!isTides) return null;
  const zone = 'view' in address ? address.zone : null;
  const now = new Date();
  const key = tidesKey(now, zone, address.lang);
  return remember(
    key,
    TIDES,
    async () =>
      (store ? await keptText(store, key) : null) ??
      JSON.stringify(servedTides(zone, now, address.lang)),
  ).then(
    ({ text }) => JSON.parse(text) as ServedToday,
    (error: unknown) => {
      console.error('[pages]', path, error);
      return null;
    },
  );
}

/** Every page of tides: the island's and each place's, in each language. */
const TIDE_PAGES = LANGS.flatMap((lang) =>
  [null, ...LOCATIONS.map((l) => l.id)].map((zone) => ({ zone, lang })),
);

/** A scheduled run: one turn's words into the store. A failure is left to show in Cloudflare's log. */
export async function keepWords(
  store: WordStore,
  at: number,
  load: () => Promise<IslandAnswers>,
): Promise<void> {
  const turn = turnAt(at);
  if (turn.kind === 'words') {
    const text = await writeWords(turn.lang, load);
    await store.put(wordsKey(turn.lang), text, { expirationTtl: WORDS_LIFE_S });
    return;
  }
  const { zone, lang } = TIDE_PAGES[turn.nth % TIDE_PAGES.length];
  // Today's only if it is missing; then tomorrow's, ready before midnight.
  for (const day of [new Date(at), new Date(at + 24 * 60 * MINUTE)]) {
    const key = tidesKey(day, zone, lang);
    if ((await store.get(key, { type: 'text' })) !== null) continue;
    const text = JSON.stringify(servedTides(zone, day, lang));
    await store.put(key, text, { expirationTtl: TIDES_LIFE_S });
    return;
  }
}

/** Text for a <script type="application/json">: "<" can't close it. */
const dataBlock = (data: object) =>
  `<script id="${SERVED_ID}" type="application/json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** Writes the words into the page. Only the texts the page has a place for travel with it. */
export function withToday(page: Response, path: string, today: ServedToday): Response {
  const description = today.descriptions[path] ?? null;
  const used: Record<string, string> = {};
  const headers = new Headers(page.headers);
  // The page now changes with the weather: the file's validators would vouch for an old one.
  headers.delete('etag');
  headers.delete('last-modified');
  headers.delete('content-length');
  headers.set('cache-control', 'no-cache');
  return new HTMLRewriter()
    .on('meta[name="description"]', {
      element(meta) {
        if (description) meta.setAttribute('content', description);
      },
    })
    .on('[data-served]', {
      element(place) {
        const slot = place.getAttribute('data-served') ?? '';
        const text: string | undefined = today.texts[slot];
        if (text === undefined) return;
        // The app works the tables out itself, at once: nothing to hand over.
        if (!slot.startsWith('tides.')) used[slot] = text;
        place.setInnerContent(text);
      },
    })
    .on('body', {
      element(body) {
        body.onEndTag((end) => {
          end.before(dataBlock({ path, description, texts: used }), { html: true });
        });
      },
    })
    .transform(new Response(page.body, { status: page.status, headers }));
}

/** The page at this address with today's data; as it was built when there are none for it. */
export async function servePage(
  request: Request,
  assets: NonNullable<Env['ASSETS']>,
  load: () => Promise<IslandAnswers>,
  context: Context,
  store?: WordStore,
): Promise<Response> {
  const url = new URL(request.url);
  // A HEAD has no body to write in.
  if (request.method !== 'GET') return assets.fetch(request);

  // Asked without the browser's validators, so the file comes whole and never as a 304.
  const headers = new Headers(request.headers);
  headers.delete('if-none-match');
  headers.delete('if-modified-since');
  const [page, today] = await Promise.all([
    assets.fetch(new Request(request, { headers })),
    // The month of tides comes from the calendar alone; the rest, from the forecast.
    tidesFor(url.pathname, store) ?? wordsFor(langOfPath(url.pathname), load, context, store),
  ]);
  const isPage = page.status === 200 && /^text\/html/.test(page.headers.get('content-type') ?? '');
  return isPage && today ? withToday(page, url.pathname, today) : page;
}
