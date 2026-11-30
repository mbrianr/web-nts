import { useEffect, useState } from 'react';
import PageA from '../variants/PageA';
import PageB from '../variants/PageB';
import PageC from '../variants/PageC';
import PageD from '../variants/PageD';
import PageE from '../variants/PageE';
import Switcher from '../components/Switcher';

export const VARIANTS = ['a', 'b', 'c', 'd', 'e'] as const;
export type Variant = (typeof VARIANTS)[number];

function readVariant(): Variant {
  const value = new URLSearchParams(window.location.search).get('v');
  return value && (VARIANTS as readonly string[]).includes(value) ? (value as Variant) : 'e';
}

const PAGES: Record<Variant, () => React.JSX.Element> = { a: PageA, b: PageB, c: PageC, d: PageD, e: PageE };

export default function Root() {
  const [variant, setVariant] = useState<Variant>(readVariant);

  useEffect(() => {
    const onPop = () => setVariant(readVariant());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.variant = variant;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const index = ['1', '2', '3', '4', '5'].indexOf(event.key);
      if (index === -1) return;
      const next = VARIANTS[index];
      setVariant(next);
      window.history.replaceState(null, '', `?v=${next}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const Page = PAGES[variant];

  return (
    <div className="site" data-variant={variant}>
      <Page />
      {import.meta.env.DEV && (
        <Switcher
          value={variant}
          onChange={(next) => {
            setVariant(next);
            window.history.replaceState(null, '', `?v=${next}`);
          }}
        />
      )}
    </div>
  );
}
