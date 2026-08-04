interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const COLORS = [
  'bg-violet-500', 'bg-blue-500', 'bg-green-500', 'bg-pink-500',
  'bg-orange-500', 'bg-teal-500', 'bg-cyan-500', 'bg-indigo-500',
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');
}

function getColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

const sizeMap = {
  sm: 'h-8  w-8  text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-xl',
};

const Avatar = ({ name, size = 'md', className = '' }: AvatarProps) => (
  <div
    className={`${sizeMap[size]} ${getColor(name)} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 select-none ${className}`}
    title={name}
  >
    {getInitials(name)}
  </div>
);

export default Avatar;
