/**
 * Static public configuration for the browser site_events tag.
 *
 * This site has no lib/site-config.json, so the tag's public ids and endpoint
 * come from build-time PUBLIC_* environment values with safe empty defaults.
 * No live ids are invented here, and nothing in this module reads an API,
 * a config file, or database availability at config time.
 */

export interface SiteEventsPublicConfig {
  /** First-party event intake route on this site's own origin. */
  readonly endpoint: string;
  /** Optional GA4 measurement id; empty when not provided at build time. */
  readonly ga4Id: string;
  /** Optional GTM container id; empty when not provided at build time. */
  readonly gtmId: string;
}

const DEFAULT_ENDPOINT = "/api/_site/events";

function readPublicValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function readEndpoint(value: unknown): string {
  const trimmed = readPublicValue(value);
  return trimmed || DEFAULT_ENDPOINT;
}

/**
 * Public ids/settings for the site_events tag. Shipped as static build-time
 * values; a missing PUBLIC_* variable stays empty rather than becoming an
 * invented live id.
 */
export const siteEventsConfig: SiteEventsPublicConfig = Object.freeze({
  endpoint: readEndpoint(import.meta.env.PUBLIC_SITE_EVENTS_ENDPOINT),
  ga4Id: readPublicValue(import.meta.env.PUBLIC_SITE_EVENTS_GA4_ID),
  gtmId: readPublicValue(import.meta.env.PUBLIC_SITE_EVENTS_GTM_ID),
});

/** The only host where production measurement may run. */
export const SITE_EVENTS_PRODUCTION_HOST = "bearingcalculators.com";

/**
 * The single production-only gate for site_events. True only in a production
 * build served from the production host; false in dev, preview builds, and
 * any other host. Evaluated at call time so it never depends on where the
 * module was first imported.
 */
export function isSiteEventsProduction(): boolean {
  if (import.meta.env.PROD !== true) return false;
  if (typeof window === "undefined") return false;
  const hostname = window.location?.hostname?.toLowerCase() ?? "";
  return hostname === SITE_EVENTS_PRODUCTION_HOST;
}

export default siteEventsConfig;
