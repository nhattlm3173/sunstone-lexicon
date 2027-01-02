import { appRoutes } from './app-config';

export const searchEvents = ['landing', 'demo_start', 'demo_complete'] as const;
type SearchEvent = (typeof searchEvents)[number];
const storagePrefix = 'sunstone:organic-search:';

function isPaidSearchEntry() {
  const navigationEntry = performance.getEntriesByType('navigation')[0];
  const entryUrl = navigationEntry?.name || window.location.href;
  const query = new URL(entryUrl, window.location.href).searchParams;
  return (
    ['gclid', 'gbraid', 'wbraid', 'dclid'].some((key) => query.has(key)) ||
    /^(cpc|ppc|paid[ _-]?search)$/i.test(query.get('utm_medium') ?? '')
  );
}

export function isSearchEvent(value: string): value is SearchEvent {
  return searchEvents.some((event) => event === value);
}

export function recordSearchEvent(event: SearchEvent) {
  try {
    // sessionStorage survives a document reload, so an earlier organic landing
    // must not allow attribution from a later paid document in the same tab.
    if (isPaidSearchEntry()) return;
    if (
      event !== 'landing' &&
      !sessionStorage.getItem(storagePrefix + 'landing')
    )
      return;
    if (event === 'landing') {
      const referrer = new URL(document.referrer);
      const host = referrer.hostname.replace(/^www\./, '');
      if (host !== 'google.com' && host !== 'google.com.vn') return;
    }
    const key = storagePrefix + event;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    void fetch(`${appRoutes.searchMeasurementApi}/${event}`, {
      method: 'POST',
      credentials: 'omit',
      keepalive: true,
      referrerPolicy: 'no-referrer',
    }).catch(() => {});
  } catch {
    // Calls without a referrer or browser storage cannot be attributed.
  }
}
