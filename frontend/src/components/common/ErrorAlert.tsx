import { AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type AlertType = 'error' | 'success' | 'warning' | 'info';

interface ErrorAlertProps {
  message: string;
  type?: AlertType;
  className?: string;
}

const config: Record<AlertType, { bg: string; border: string; text: string; Icon: LucideIcon }> = {
  error: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-700',
    Icon: AlertCircle,
  },
  success: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-700',
    Icon: CheckCircle,
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    Icon: AlertTriangle,
  },
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-700',
    Icon: Info,
  },
};

const ErrorAlert: React.FC<ErrorAlertProps> = ({ message, type = 'error', className = '' }) => {
  const { bg, border, text, Icon } = config[type];
  return (
    <div className={`p-4 ${bg} border ${border} ${text} rounded-lg flex items-center ${className}`}>
      <Icon className="mr-2 shrink-0" size={20} />
      <span>{message}</span>
    </div>
  );
};

export default ErrorAlert;
