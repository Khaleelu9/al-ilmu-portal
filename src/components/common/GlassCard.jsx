/**
 * Frosted card. Two skins:
 *  - "glass"       → over light / colourful sections (default)
 *  - "onBlue"      → over the deep-blue hero and dashboard shell
 */
export default function GlassCard({
  as: Tag = 'div',
  tone = 'glass',
  className = '',
  children,
  ...rest
}) {
  const toneClass = tone === 'onBlue' ? 'glass-on-blue' : 'glass';
  return (
    <Tag className={`${toneClass} rounded-2xl ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
