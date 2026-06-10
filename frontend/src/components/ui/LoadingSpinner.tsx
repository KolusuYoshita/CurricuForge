import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner: React.FC<{ size?: number; text?: string; fullPage?: boolean }> = ({
  size = 24,
  text,
  fullPage = false,
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <Loader2 size={size} className="animate-spin text-primary-600" />
      {text && <p className="text-gray-500 text-sm">{text}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-80 z-50 flex items-center justify-center">
        {content}
      </div>
    );
  }

  return <div className="flex justify-center py-8">{content}</div>;
};

export default LoadingSpinner;
