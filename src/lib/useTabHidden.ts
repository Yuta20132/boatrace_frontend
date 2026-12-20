import { useEffect, useState } from 'react';

export function useTabHidden(): boolean {
  const [hidden, setHidden] = useState(
    typeof document === 'undefined' ? false : document.hidden,
  );

  useEffect(() => {
    function onVisibilityChange() {
      setHidden(document.hidden);
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return hidden;
}
