import logoMark from '@/assets/brand/localhousellm-wordmark.png';

const BrandMark = ({ className = 'block h-6 w-auto' }: { className?: string }) => (
  <img
    src={logoMark}
    className={className}
    alt="\ocalhousellm"
    draggable={false}
  />
);

export default BrandMark;
