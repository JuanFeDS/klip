import { useEffect, useRef } from 'react';

const PARALLEL = 3;

/** Busca en segundo plano la imagen de las pestañas que aún no la tienen. */
export function usePreviews(tabs, fetchPreview) {
  const asked = useRef(new Set());

  useEffect(() => {
    const pending = tabs.filter(tab => tab.imageUrl == null && !asked.current.has(`${tab.id} ${tab.url}`));
    pending.forEach(tab => asked.current.add(`${tab.id} ${tab.url}`));
    let next = 0;
    const worker = async () => {
      while (next < pending.length) {
        const tab = pending[next];
        next += 1;
        await fetchPreview(tab);
      }
    };
    for (let i = 0; i < PARALLEL; i += 1) worker();
  }, [tabs, fetchPreview]);
}
