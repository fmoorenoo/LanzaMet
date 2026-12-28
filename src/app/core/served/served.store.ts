import { DOCUMENT } from '@angular/common';
import { inject, Service } from '@angular/core';

/** The element the Worker leaves at the end of the page (server/pages.ts). */
export const SERVED_ID = 'served-today';

/**
 * Today's data as the Worker wrote it into this page: the texts by their slot
 * (see `Served`), and the description of the page they were written for.
 */
export interface ServedPage {
  readonly path: string;
  readonly description: string | null;
  readonly texts: Readonly<Record<string, string>>;
}

function parse(text: string | null | undefined): ServedPage | null {
  try {
    const data = JSON.parse(text ?? '') as Partial<ServedPage> | null;
    return data && typeof data.path === 'string' && data.texts
      ? { path: data.path, description: data.description ?? null, texts: data.texts }
      : null;
  } catch {
    return null;
  }
}

/**
 * The page arrives with today's data already in its HTML, but the app draws
 * itself anew when it starts. This keeps those words within reach, so they
 * stay on screen until the live forecast takes over, instead of blinking back
 * to a grey box. Without the Worker (development, offline) there are none.
 */
@Service()
export class ServedStore {
  private readonly page = parse(inject(DOCUMENT).getElementById(SERVED_ID)?.textContent);

  text(slot: string): string {
    return this.page?.texts[slot] ?? '';
  }

  /** The description written for that very address, if it is the one that was served. */
  description(url: string): string | null {
    const path = url.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
    return this.page?.path === path ? this.page.description : null;
  }
}
