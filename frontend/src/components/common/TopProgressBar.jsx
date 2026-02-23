import React, { useEffect, useRef, useState } from "react";
import { useLoadingIndicator } from "../../utils/loadingIndicator";

export default function TopProgressBar() {
  const { requests, routes } = useLoadingIndicator();
  const active = requests + routes > 0;
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const visibleRef = useRef(visible);

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    let interval;
    let hideTimeout;
    let scheduledStart;

    if (active) {
      scheduledStart = requestAnimationFrame(() => {
        setVisible(true);
        setProgress((prev) => Math.max(prev, 12));
      });
      interval = setInterval(() => {
        setProgress((prev) => Math.min(prev + Math.random() * 6 + 2, 95));
      }, 220);
    } else if (visibleRef.current) {
      Promise.resolve().then(() => setProgress(100));
      hideTimeout = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 400);
    }

    return () => {
      if (interval) clearInterval(interval);
      if (hideTimeout) clearTimeout(hideTimeout);
      if (scheduledStart) cancelAnimationFrame(scheduledStart);
    };
  }, [active]);

  if (!visible) return null;

  return (
    <div className="top-progress__container">
      <div className="top-progress__bar" style={{ width: `${progress}%` }} />
    </div>
  );
}
