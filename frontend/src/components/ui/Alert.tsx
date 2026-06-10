import React from 'react';
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react';

interface AlertProps {
  type?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  message: string;
  onClose?: () => void;
  className?: string;
}

const styles = {
  info: { bg: 'bg-blue-50 border-blue-200', icon: <Info className="text-blue-500" size={18} />, text: 'text-blue-800' },
  success: { bg: 'bg-green-50 border-green-200', icon: <CheckCircle className="text-green-500" size={18} />, text: 'text-green-800' },
  warning: { bg: 'bg-yellow-50 border-yellow-200', icon: <AlertCircle className="text-yellow-500" size={18} />, text: 'text-yellow-800' },
  error: { bg: 'bg-red-50 border-red-200', icon: <XCircle className="text-red-500" size={18} />, text: 'text-red-800' },
};

const Alert: React.FC<AlertProps> = ({ type = 'info', title, message, onClose, className = '' }) => {
  const s = styles[type];
  return (
    <div className={`border rounded-lg p-4 flex items-start gap-3 ${s.bg} ${className}`}>
      <span className="flex-shrink-0 mt-0.5">{s.icon}</span>
      <div className="flex-1">
        {title && <p className={`font-semibold text-sm ${s.text}`}>{title}</p>}
        <p className={`text-sm ${s.text} ${title ? 'mt-0.5' : ''}`}>{message}</p>
      </div>
      {onClose && (
        <button onClick={onClose} className={`flex-shrink-0 ${s.text} hover:opacity-70`}>
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default Alert;
