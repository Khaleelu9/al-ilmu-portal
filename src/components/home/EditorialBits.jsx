import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

import { useLang } from '../../context/LanguageContext.jsx';

/** Reduced-motion-aware scroll reveal. Renders fully visible when motion is reduced. */
export function Reveal({ children, as: Tag = 'div', className = '', delay = 0, ...rest }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq || mq.matches) {
      setReduced(true);
      setVisible(true);
      return undefined;
    }
    setReduced(false);
    const node = ref.current;
    if (!node) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`${reduced ? '' : 'ed-reveal'} ${visible ? 'ed-visible' : ''} ${className}`}
      style={delay && !reduced ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Numbered editorial section heading shared by every homepage section. */
export function FolioHeading({ index, title, lead, dark = false, titleClassName = '' }) {
  const { isRtl } = useLang();
  return (
    <Reveal className="max-w-[68ch]">
      <p className={`ed-folio-index ${dark ? 'ed-eyebrow-dark' : ''}`}>{index}</p>
      <h2
        className={`ed-display mt-3 text-[30px] sm:text-[40px] lg:text-[46px] ${dark ? 'text-[#F7F5F0]' : ''} ${titleClassName}`}
        dir={isRtl ? 'rtl' : undefined}
      >
        {title}
      </h2>
      {lead && (
        <p
          className={`ed-body mt-4 max-w-[60ch] text-[15px] sm:text-base ${dark ? 'ed-on-dark-muted' : 'ed-muted'}`}
        >
          {lead}
        </p>
      )}
    </Reveal>
  );
}

/** Arrow that mirrors correctly in RTL. */
export function ForwardArrow({ size = 17, className = '' }) {
  return <ArrowRight size={size} className={`ed-arrow-flip ${className}`} aria-hidden="true" />;
}
