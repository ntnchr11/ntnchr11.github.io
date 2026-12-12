type Figlio = Node | string | number | null | undefined | false;

/** Piccolo helper per costruire elementi DOM in modo sicuro (nessun innerHTML). */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, any> = {},
  ...figli: (Figlio | Figlio[])[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'for') (el as any).htmlFor = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style' || k === 'list' || k === 'form' || k.startsWith('aria-') || k.startsWith('data-')) el.setAttribute(k, String(v));
    else if (k in el) (el as any)[k] = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const f of figli.flat()) {
    if (f == null || f === false) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return el;
}

export function svuota(el: Element) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

export function dataOra(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Date(iso).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' });
}
