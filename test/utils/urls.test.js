import { describe, it, expect } from 'vitest';
import { isHttpUrl, parseUrlList, titleFromUrl } from '../../src/utils/urls';

describe('urls', () => {
  it('solo acepta http y https', () => {
    expect(isHttpUrl('https://ejemplo.com')).toBe(true);
    expect(isHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpUrl('nada')).toBe(false);
  });

  it('separa las líneas válidas de las descartadas', () => {
    const result = parseUrlList('ejemplo.com/a\n\nhttps://otro.org\r\nftp://x.com\nhola mundo\njavascript:alert(1)');
    expect(result.urls).toEqual(['https://ejemplo.com/a', 'https://otro.org']);
    expect(result.rejected).toEqual(['ftp://x.com', 'hola mundo', 'javascript:alert(1)']);
  });

  it('saca un título legible de la dirección', () => {
    expect(titleFromUrl('https://www.ejemplo.com/guia/')).toBe('ejemplo.com/guia');
  });
});
