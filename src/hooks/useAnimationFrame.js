import { useEffect } from 'react';

export const useAnimationFrame = (setCurrentTime, words) => {
  useEffect(() => {
    let animationFrame;
    let lastTime = 0;
    const totalDuration = Math.max(...words.map(word => word.end));
    
    const animate = (timestamp) => {
      if (!lastTime) lastTime = timestamp;
      const delta = (timestamp - lastTime) / 1000;
      lastTime = timestamp;
      
      setCurrentTime(time => {
        const newTime = time + delta;
        return newTime > totalDuration ? 0 : newTime;
      });
      
      animationFrame = requestAnimationFrame(animate);
    };
    
    animationFrame = requestAnimationFrame(animate);
    
    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [setCurrentTime, words]);
};

