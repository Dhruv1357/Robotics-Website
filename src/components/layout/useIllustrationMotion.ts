"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PICKUP_DURATION } from "@/lib/robot-pickup";

/** Single bounded animation. Re-entering while it is running never snaps the machine. */
export function useIllustrationMotion(delay: number, duration = PICKUP_DURATION) {
  const [progress,setProgress] = useState(0);
  const running = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frame = useRef<number | null>(null);
  const start = useCallback(() => {
    if (running.current || window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches) return;
    if (timer.current !== null) { clearTimeout(timer.current); timer.current=null; }
    running.current=true;
    const begin=performance.now();
    function step(now: number) {
      const t=Math.min(1,(now-begin)/duration);
      setProgress(t);
      if (t<1) frame.current=requestAnimationFrame(step);
      else { running.current=false; frame.current=null; }
    }
    setProgress(0);
    frame.current=requestAnimationFrame(step);
  },[duration]);
  useEffect(()=>{
    const preference=window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const onPreferenceChange=()=>{
      if (!preference.matches) return;
      if (timer.current!==null) clearTimeout(timer.current);
      if (frame.current!==null) cancelAnimationFrame(frame.current);
      timer.current=null;frame.current=null;running.current=false;setProgress(0);
    };
    preference.addEventListener("change",onPreferenceChange);
    timer.current=setTimeout(()=>{timer.current=null;start();},delay);
    return ()=>{
      preference.removeEventListener("change",onPreferenceChange);
      if(timer.current!==null) clearTimeout(timer.current);
      if(frame.current!==null) cancelAnimationFrame(frame.current);
      timer.current=null;frame.current=null;running.current=false;
    };
  },[delay,start]);
  return { progress,replay:start };
}
