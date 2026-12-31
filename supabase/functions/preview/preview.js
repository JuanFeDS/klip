// Busca la imagen de vista previa de una página. Las dependencias se inyectan para poder probarlo.
const MAX_HOPS = 4;
const MAX_BYTES = 512 * 1024;

/** True si la IP es de una red interna: la función no debe usarse para alcanzarlas. */
export function isPrivateAddress(address) {
  const ip = address.toLowerCase().replace(/^\[|\]$/g, '');
  if (ip.includes(':')) {
    // Solo direcciones globales (2000::/3); deja fuera ::1, fc00::/7, fe80::/10 y las mapeadas.
    return !/^[23]/.test(ip);
  }
  const [a, b] = ip.split('.').map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224
    || (a === 100 && b >= 64 && b <= 127)
    || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && (b === 168 || b === 0))
    || (a === 198 && (b === 18 || b === 19));
}

async function isSafe(url, resolve) {
  if (!['http:', 'https:'].includes(url.protocol) || url.port || url.username) return false;
  const host = url.hostname;
  if (/^\[|^\d+(\.\d+){3}$/.test(host)) return !isPrivateAddress(host);
  if (!host.includes('.') || /\.(local|internal|localhost)$/.test(host)) return false;
  const addresses = await resolve(host);
  return addresses.length > 0 && !addresses.some(isPrivateAddress);
}

export function imageFromHtml(html, base) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const wanted of ['og:image:secure_url', 'og:image', 'twitter:image', 'twitter:image:src']) {
    for (const tag of tags) {
      const name = tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
      const content = tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i)?.[1];
      if (name !== wanted || !content) continue;
      try {
        const image = new URL(content.replaceAll('&amp;', '&'), base);
        if (image.protocol === 'https:' && image.href.length <= 2048) return image.href;
      } catch {
        // contenido que no es una dirección
      }
    }
  }
  return '';
}

async function readStart(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let html = '';
  for (let size = 0; size < MAX_BYTES;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    html += decoder.decode(value, { stream: true });
    if (html.includes('</head>')) break;
  }
  await reader.cancel().catch(() => {});
  return html;
}

export async function findImage(address, { fetcher, resolve }) {
  let url = new URL(address);
  for (let hop = 0; hop < MAX_HOPS; hop += 1) {
    if (!await isSafe(url, resolve)) return '';
    const response = await fetcher(url, {
      redirect: 'manual',
      headers: { accept: 'text/html', 'user-agent': 'KlipPreview/1.0' },
      signal: AbortSignal.timeout(6000),
    });
    const next = response.headers.get('location');
    if (response.status === 429 || response.status >= 500) throw new Error('Fallo pasajero');
    if (response.status >= 300 && response.status < 400 && next) {
      url = new URL(next, url);
    } else if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
      return imageFromHtml(await readStart(response), url);
    } else {
      return '';
    }
  }
  return '';
}
