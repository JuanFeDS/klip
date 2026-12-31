export function isHttpUrl(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function domainOf(url) {
  return isHttpUrl(url) ? new URL(url).hostname.replace(/^www\./, '') : url;
}

export function titleFromUrl(url) {
  const { pathname } = new URL(url);
  const path = pathname.replace(/\/$/, '');
  return `${domainOf(url)}${path}`.slice(0, 300);
}

/** Limpia lo escrito a mano y añade https:// si falta el esquema. */
export function normalizeUrl(text) {
  const clean = text.trim();
  return !clean || /^[a-z][a-z0-9+.-]*:/i.test(clean) ? clean : `https://${clean}`;
}

/** Separa un texto pegado en URLs válidas y líneas descartadas. */
export function parseUrlList(text) {
  const urls = [];
  const rejected = [];
  for (const line of text.split(/\r?\n/).map(item => item.trim()).filter(Boolean)) {
    const candidate = /^[a-z][a-z0-9+.-]*:/i.test(line) ? line : `https://${line}`;
    if (isHttpUrl(candidate) && new URL(candidate).hostname.includes('.') && !/\s/.test(line)) {
      urls.push(candidate);
    } else {
      rejected.push(line);
    }
  }
  return { urls, rejected };
}
