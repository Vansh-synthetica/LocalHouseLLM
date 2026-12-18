import logoMark from '@/assets/brand/localhousellm-logo.png';

const BrandMark = ({ className = 'block h-full w-auto' }: { className?: string }) => (
  <img
    src={logoMark}
    className={className}
    alt=""
    draggable={false}
  />
);

export default BrandMark;
