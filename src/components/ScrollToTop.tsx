import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/*
  A route change starts at the top, unless the URL names an anchor: then it
  scrolls to that element once it exists. Pages load lazily, so the target
  may appear a few frames after the location changes; give it a second.
*/
const scrollToHash = (hash: string) => {
  const id = decodeURIComponent(hash.slice(1));
  let frames = 60;
  const attempt = () => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ block: 'start' });
      return;
    }
    if (frames-- > 0) requestAnimationFrame(attempt);
  };
  attempt();
};

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) scrollToHash(hash);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
