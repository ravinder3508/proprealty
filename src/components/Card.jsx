import { cn } from '../utils/classes';

const toneClasses = {
  light: 'surface-card',
  dark: 'surface-card-dark',
  muted: 'surface-card-muted',
};

function Card({
  as: Component = 'section',
  children,
  className,
  interactive = true,
  tone = 'light',
}) {
  return (
    <Component
      className={cn(
        toneClasses[tone] || toneClasses.light,
        interactive && 'surface-card-hover',
        className,
      )}
    >
      {children}
    </Component>
  );
}

export default Card;
