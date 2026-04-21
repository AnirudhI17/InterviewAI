import { useState, useEffect } from 'react';

export default function LoadingSpinner({ size = 'md', text, messages = [] }) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  const sizeMap = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  // Rotate through messages if multiple are provided
  useEffect(() => {
    if (messages.length > 1) {
      const interval = setInterval(() => {
        setCurrentMessageIndex((prev) => (prev + 1) % messages.length);
      }, 3000); // Change message every 3 seconds

      return () => clearInterval(interval);
    }
  }, [messages.length]);

  const displayText = messages.length > 0 ? messages[currentMessageIndex] : text;

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <div
        className={`${sizeMap[size]} border-2 border-surface-50 border-t-accent rounded-full animate-spin`}
      />
      {displayText && (
        <p className="text-sm text-gray-500 animate-pulse-soft text-center max-w-md">
          {displayText}
        </p>
      )}
    </div>
  );
}
