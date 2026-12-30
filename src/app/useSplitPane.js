import { useState, useCallback } from 'react';

export function useSplitPane({
  initial = 50,
  min = 25,
  max = 75,
  axis = 'x',
  reversed = false,
}) {
  const [ratio, setRatio] = useState(initial);

  const startDrag = useCallback(
    (containerRef) => (e) => {
      e.preventDefault();
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const bodyClass = axis === 'x' ? 'resizing-col' : 'resizing-row';

      const onMove = (ev) => {
        const raw =
          axis === 'x'
            ? ((ev.clientX - rect.left) / rect.width) * 100
            : ((ev.clientY - rect.top) / rect.height) * 100;
        const pct = reversed ? 100 - raw : raw;
        setRatio(Math.max(min, Math.min(max, pct)));
      };

      const onUp = () => {
        document.body.classList.remove(bodyClass);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };

      document.body.classList.add(bodyClass);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [axis, min, max, reversed]
  );

  return [ratio, startDrag];
}
