import { isSiteEventsProduction, siteEventsConfig } from "../config/site-events";

type EventPropValue = string | number | boolean;
type EventProps = Record<string, EventPropValue>;

interface SiteEventPayload {
  name: string;
  path: string;
  props: EventProps;
  sid: string;
}

const EVENT_NAME_PATTERN = /^[a-z][a-z0-9_]{1,39}$/;
const PROP_KEY_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;
const MAX_STRING_PROP_LENGTH = 80;
const RESULT_SELECTOR = '.result-panel, #result, #results, [id*="result"]';
const TOOL_CONTROL_SELECTOR = 'select, input[type="number"], input[type="text"], input[type="range"]';
const TASK_TRIGGER_SELECTOR = 'button[type="submit"], input[type="submit"], [data-shipsite-task-start]';
const EXPORT_SELECTOR = 'a[download], [data-shipsite-export]';
const TASK_BUTTON_TEXT = /^(calculate|compute|convert|generate|compare|search|find|check|run|start)\b/i;

let initialized = false;
let pageViewSent = false;
let taskState: "idle" | "working" | "completed" = "idle";
let taskStarts = 0;

function sanitizeProps(props: EventProps): EventProps {
  const sanitized: EventProps = {};
  for (const [key, value] of Object.entries(props)) {
    if (!PROP_KEY_PATTERN.test(key)) continue;
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed.length > 0 && trimmed.length <= MAX_STRING_PROP_LENGTH) {
        sanitized[key] = trimmed;
      }
      continue;
    }
    if (typeof value === "number") {
      if (Number.isFinite(value)) sanitized[key] = value;
      continue;
    }
    if (typeof value === "boolean") {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

function postEvent(payload: SiteEventPayload): void {
  const endpoint = siteEventsConfig.endpoint || "/api/_site/events";
  try {
    void fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "omit",
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Measurement must never affect the visitor's task.
  }
}

export function track(name: string, props: EventProps = {}): void {
  if (!isSiteEventsProduction()) return;
  if (!EVENT_NAME_PATTERN.test(name)) return;

  if (name === "page_view") {
    if (pageViewSent) return;
    pageViewSent = true;
  }

  postEvent({
    name,
    path: window.location.pathname || "/",
    props: sanitizeProps(props),
    sid: "",
  });
}

function getNavigationType(): string {
  try {
    const entries = performance.getEntriesByType("navigation");
    const navigation = entries[0] as PerformanceNavigationTiming | undefined;
    return navigation?.type ?? "";
  } catch {
    return "";
  }
}

function getReferrerInfo(): { isExternal: boolean; host: string } {
  if (!document.referrer) return { isExternal: false, host: "" };
  try {
    const referrerHost = new URL(document.referrer).hostname.toLowerCase();
    if (!referrerHost) return { isExternal: false, host: "" };
    return {
      isExternal: referrerHost !== window.location.hostname.toLowerCase(),
      host: referrerHost,
    };
  } catch {
    return { isExternal: false, host: "" };
  }
}

function reportPageView(): void {
  if (pageViewSent) return;

  const props: EventProps = {};
  const navigationType = getNavigationType();
  const referrer = getReferrerInfo();
  const isReload = navigationType === "reload";
  const isEntrance = !isReload && (!document.referrer || referrer.isExternal);

  if (isEntrance) {
    props.entrance = true;
    if (referrer.isExternal && referrer.host) {
      props.referrer = referrer.host;
    }

    const params = new URLSearchParams(window.location.search);
    const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
    for (const key of utmKeys) {
      const value = params.get(key)?.trim();
      if (value && value.length <= MAX_STRING_PROP_LENGTH) {
        props[key] = value;
      }
    }
  }

  track("page_view", props);
}

function startTask(): void {
  if (taskState === "working") return;
  const retry = taskStarts > 0;
  taskStarts += 1;
  taskState = "working";
  track("task_start", retry ? { retry: true } : {});
}

function completeTask(): void {
  if (taskState !== "working") return;
  taskState = "completed";
  track("task_complete", {});
}

function isToolControl(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const control = target.closest(TOOL_CONTROL_SELECTOR);
  if (!control) return false;
  return !control.closest("header, footer");
}

function onToolInteraction(event: Event): void {
  if (event.isTrusted === false) return;
  if (!isToolControl(event.target)) return;
  startTask();
}

function onSubmit(event: Event): void {
  if (event.isTrusted === false) return;
  if (!(event.target instanceof HTMLFormElement)) return;
  if (event.target.closest("header, footer")) return;
  startTask();
}

function onDocumentClick(event: MouseEvent): void {
  if (event.isTrusted === false) return;
  const target = event.target;
  if (!(target instanceof Element)) return;

  const exportTrigger = target.closest(EXPORT_SELECTOR);
  if (exportTrigger) {
    track("export", {});
  }

  const taskTrigger = target.closest(TASK_TRIGGER_SELECTOR);
  if (taskTrigger && !taskTrigger.closest("header, footer")) {
    startTask();
    return;
  }

  const button = target.closest("button");
  if (button && !button.closest("header, footer")) {
    const label = (button.textContent ?? "").trim();
    if (TASK_BUTTON_TEXT.test(label)) {
      startTask();
    }
  }
}

function isInsideResult(node: Node): boolean {
  const element = node instanceof Element ? node : node.parentElement;
  return Boolean(element?.closest(RESULT_SELECTOR));
}

function mutationShowsResult(mutation: MutationRecord): boolean {
  if (mutation.type === "characterData") {
    return isInsideResult(mutation.target);
  }
  if (mutation.type === "attributes") {
    return mutation.target instanceof Element && mutation.target.matches(RESULT_SELECTOR);
  }
  if (mutation.type === "childList") {
    if (isInsideResult(mutation.target)) return true;
    for (const node of Array.from(mutation.addedNodes)) {
      if (!(node instanceof Element)) continue;
      if (node.matches(RESULT_SELECTOR) || node.querySelector(RESULT_SELECTOR)) {
        return true;
      }
    }
  }
  return false;
}

function observeResults(): void {
  if (typeof MutationObserver === "undefined") return;
  const root = document.body ?? document.documentElement;
  if (!root) return;

  const observer = new MutationObserver((mutations) => {
    if (taskState !== "working") return;
    for (const mutation of mutations) {
      if (mutationShowsResult(mutation)) {
        completeTask();
        break;
      }
    }
  });

  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["hidden", "aria-hidden", "class", "style"],
  });
}

export function initSiteEvents(): void {
  if (!isSiteEventsProduction()) return;
  if (initialized) return;
  initialized = true;

  reportPageView();

  document.addEventListener("change", onToolInteraction, true);
  document.addEventListener("input", onToolInteraction, true);
  document.addEventListener("submit", onSubmit, true);
  document.addEventListener("click", onDocumentClick, true);
  observeResults();
}
