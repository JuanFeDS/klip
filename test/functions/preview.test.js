import { describe, it, expect } from 'vitest';
import { findImage, imageFromHtml, isPrivateAddress } from '../../supabase/functions/preview/preview';

const html = body => new Response(body, { headers: { 'content-type': 'text/html' } });

describe('vista previa', () => {
  it('reconoce las redes internas', () => {
    for (const ip of ['127.0.0.1', '10.1.2.3', '169.254.169.254', '192.168.0.1', '::1', 'fd00::1', '::ffff:127.0.0.1']) {
      expect(isPrivateAddress(ip)).toBe(true);
    }
    expect(isPrivateAddress('93.184.216.34')).toBe(false);
    expect(isPrivateAddress('2606:2800:220:1::1')).toBe(false);
  });

  it('saca og:image y resuelve rutas relativas', () => {
    const page = '<meta content="/a.jpg?x=1&amp;y=2" property="og:image">';
    expect(imageFromHtml(page, new URL('https://sitio.com/p'))).toBe('https://sitio.com/a.jpg?x=1&y=2');
    expect(imageFromHtml('<meta property="og:image" content="http://sitio.com/a.jpg">', 'https://sitio.com')).toBe('');
  });

  it('no sigue una redirección hacia la red interna', async () => {
    const calls = [];
    const fetcher = async url => {
      calls.push(url.href);
      return new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/' } });
    };
    expect(await findImage('https://sitio.com', { fetcher, resolve: async () => ['93.184.216.34'] })).toBe('');
    expect(calls).toEqual(['https://sitio.com/']);
  });

  it('un fallo pasajero no se confunde con "sin imagen"', async () => {
    const fetcher = async () => new Response('', { status: 503 });
    await expect(findImage('https://sitio.com', { fetcher, resolve: async () => ['93.184.216.34'] })).rejects.toThrow();
  });

  it('devuelve la imagen de una página pública', async () => {
    const fetcher = async () => html('<head><meta property="og:image" content="https://cdn.com/a.png"></head>');
    expect(await findImage('https://sitio.com', { fetcher, resolve: async () => ['93.184.216.34'] })).toBe('https://cdn.com/a.png');
  });
});
