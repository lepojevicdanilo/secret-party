"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export default function useOrderSound() {
  const audio = useRef(null);
  const enabledRef = useRef(false);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const player = new Audio("/notification.wav");
    player.preload = "auto";
    player.volume = 1;
    audio.current = player;
    return () => { player.pause(); audio.current = null; };
  }, []);

  const toggle = useCallback(async () => {
    const player = audio.current;
    if (!player) return;
    if (enabledRef.current) {
      enabledRef.current = false;
      setEnabled(false);
      player.pause();
      return;
    }
    try {
      player.currentTime = 0;
      await player.play();
      enabledRef.current = true;
      setEnabled(true);
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  const notify = useCallback(() => {
    if (!enabledRef.current || !audio.current) return;
    audio.current.currentTime = 0;
    audio.current.play().catch(() => { enabledRef.current = false; setEnabled(false); setError(true); });
  }, []);

  return { enabled, error, toggle, notify };
}
