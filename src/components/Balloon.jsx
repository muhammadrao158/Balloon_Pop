import { useState, useEffect, useRef } from 'react';
import './Balloon.css';

const BALLOON_COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan'];

// Ease-out: fast start (rising within ~2s), gentle slowdown near top
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const Balloon = ({ answer, isCorrect, index, totalBalloons, duration, startDelay, onPop, disabled, greyedOut, paused }) => {
  const [state, setState] = useState('floating');
  const [color] = useState(() => BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)]);
  const [bottomPosition, setBottomPosition] = useState(0);
  const rafRef = useRef(null);
  const timeoutRef = useRef(null);
  const startTimeRef = useRef(null);

  // Fixed horizontal position based on index
  const leftPosition = 10 + (index * (80 / totalBalloons)) + (40 / totalBalloons);

  // Smooth floating animation: requestAnimationFrame + ease-out (rise quickly, slow at top)
  useEffect(() => {
    if (state !== 'floating' || greyedOut || disabled || paused) {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      return;
    }

    const totalDistance = 100;
    const durationMs = duration * 1000;
    const delay = startDelay ?? 0;

    const runAnimation = () => {
      startTimeRef.current = performance.now();
      const tick = (now) => {
        const elapsed = now - startTimeRef.current;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = easeOutCubic(progress);
        const newPos = totalDistance * eased;
        setBottomPosition(newPos);
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    if (delay > 0) {
      timeoutRef.current = setTimeout(runAnimation, delay);
    } else {
      runAnimation();
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [state, greyedOut, disabled, paused, duration, startDelay]);

  const handleClick = (e) => {
    if (disabled || greyedOut || paused || state !== 'floating') return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (isCorrect) {
      setState('popping');
      onPop(true, answer, e);
    } else {
      setState('shake');
      onPop(false, answer, e);
    }
  };

  return (
    <div
      className={`balloon ${color} ${state} ${greyedOut ? 'greyed-out' : ''}`}
      data-correct={isCorrect}
      style={{
        left: `${leftPosition}%`,
        bottom: `${bottomPosition}%`
      }}
      onClick={handleClick}
    >
      <div className="balloon-body">
        <div className="balloon-shape">
          <span className="balloon-answer">{answer}</span>
        </div>
        <div className="balloon-string"></div>
      </div>
    </div>
  );
};

export default Balloon;
