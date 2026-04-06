import { cn } from '../utils/classes';

function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn('skeleton', className)} />;
}

export default Skeleton;
