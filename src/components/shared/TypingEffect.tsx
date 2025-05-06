
import React, { useState, useEffect } from 'react';

interface TypingEffectProps {
  phrases?: string[];
  texts?: string[]; // Add backward compatibility for texts prop
  typingSpeed?: number;
  deletingSpeed?: number;
  delayBetweenTexts?: number;
  delayBetween?: number; // Add backward compatibility for delayBetween prop
  className?: string;
}

const TypingEffect = ({
  phrases,
  texts,
  typingSpeed = 100,
  deletingSpeed = 50,
  delayBetweenTexts = 1000,
  delayBetween,
  className = '',
}: TypingEffectProps) => {
  const [displayText, setDisplayText] = useState('');
  const [index, setIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  
  // Use texts or phrases prop (for backward compatibility)
  const textItems = phrases || texts || [];
  const delay = delayBetween || delayBetweenTexts;
  
  useEffect(() => {
    if (textItems.length === 0) return;
    
    let timeout: NodeJS.Timeout;
    
    if (isWaiting) {
      timeout = setTimeout(() => {
        setIsWaiting(false);
        setIsDeleting(true);
      }, delay);
      return () => clearTimeout(timeout);
    }
    
    const currentText = textItems[index];
    
    if (isDeleting) {
      if (displayText === '') {
        setIsDeleting(false);
        setIndex((prevIndex) => (prevIndex + 1) % textItems.length);
      } else {
        timeout = setTimeout(() => {
          setDisplayText(currentText.substring(0, displayText.length - 1));
        }, deletingSpeed);
      }
    } else {
      if (displayText === currentText) {
        setIsWaiting(true);
      } else {
        timeout = setTimeout(() => {
          setDisplayText(currentText.substring(0, displayText.length + 1));
        }, typingSpeed);
      }
    }
    
    return () => clearTimeout(timeout);
  }, [displayText, delay, deletingSpeed, index, isDeleting, isWaiting, textItems, typingSpeed]);
  
  return (
    <span className={className}>
      {displayText}
      <span className="animate-pulse">|</span>
    </span>
  );
};

export default TypingEffect;
