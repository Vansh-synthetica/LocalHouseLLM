import logoMark from '@/assets/brand/localhousellm-logo.png';

const BrandMark = ({ className = 'h-full w-full' }: { className?: string }) => (
  <img
    src={logoMark}
    className={className}
    alt=""
    draggable={false}
  />
);

export default BrandMark;
