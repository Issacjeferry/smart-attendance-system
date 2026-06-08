import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
  size?: number;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading...',
  size = 32,
}) => (
  <div className="flex items-center justify-center h-64">
    <Loader2 size={size} className="animate-spin text-primary-600" />
    {message && <span className="ml-3 text-gray-600">{message}</span>}
  </div>
);

export default LoadingSpinner;
