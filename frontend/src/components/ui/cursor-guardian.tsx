"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useScroll, AnimatePresence } from "framer-motion";
import { ShieldCheck } from "lucide-react";

interface TrailDot {
  id: number;
  x: number;
  y: number;
  size: number;
  gold: boolean;
}

/**
 * CursorGuardianFollower:
 * Minimal, surreal, text-free cursor follower:
 * - Subtle compact rose-quartz spotlight
 * - Small rotating burgundy/gold halo circle (w-6 h-6)
 * - Tiny trailing frosted-glass ShieldCheck icon orb (no text)
 * - Delicate fading stardust trail
 */
export function CursorGuardianFollower() {
  const [active, setActive] = useState(false);
  const [isPointerTarget, setIsPointerTarget] = useState(false);
  const [trail, setTrail] = useState<TrailDot[]>([]);
  const lastDotTimeRef = useRef<number>(0);
  const dotIdRef = useRef<number>(0);

  const cursorX = useMotionValue(-200);
  const cursorY = useMotionValue(-200);

  const ringX = useSpring(cursorX, { stiffness: 240, damping: 22, mass: 0.4 });
  const ringY = useSpring(cursorY, { stiffness: 240, damping: 22, mass: 0.4 });

  const gemX = useSpring(cursorX, { stiffness: 320, damping: 24, mass: 0.3 });
  const gemY = useSpring(cursorY, { stiffness: 320, damping: 24, mass: 0.3 });

  useEffect(() => {
    const updatePosition = (clientX: number, clientY: number, target: EventTarget | null) => {
      setActive(true);
      cursorX.set(clientX);
      cursorY.set(clientY);

      if (target instanceof HTMLElement) {
        const interactive = target.closest("a, button, select, input, textarea, [role='button']");
        setIsPointerTarget(Boolean(interactive));
      }

      const now = Date.now();
      if (now - lastDotTimeRef.current > 40) {
        lastDotTimeRef.current = now;
        const id = ++dotIdRef.current;
        const dot: TrailDot = {
          id,
          x: clientX + (Math.random() * 10 - 5),
          y: clientY + (Math.random() * 10 - 5),
          size: 4 + Math.random() * 3,
          gold: id % 2 === 0,
        };
        setTrail((prev) => [...prev.slice(-8), dot]);
        setTimeout(() => {
          setTrail((prev) => prev.filter((item) => item.id !== id));
        }, 500);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      updatePosition(e.clientX, e.clientY, e.target);
    };

    const onMouseMove = (e: MouseEvent) => {
      updatePosition(e.clientX, e.clientY, e.target);
    };

    const onMouseLeave = () => setActive(false);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [cursorX, cursorY]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden transition-opacity duration-200"
      style={{ opacity: active ? 1 : 0 }}
    >
      {/* 1. Delicate Stardust Trail */}
      <AnimatePresence>
        {trail.map((dot) => (
          <motion.span
            key={dot.id}
            initial={{ opacity: 0.8, scale: 1 }}
            animate={{ opacity: 0, scale: 0.15, y: -6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{
              left: dot.x,
              top: dot.y,
              width: dot.size,
              height: dot.size,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
              dot.gold
                ? "bg-gold-antique shadow-[0_0_8px_rgba(200,157,86,0.85)]"
                : "bg-burgundy-500 shadow-[0_0_8px_rgba(161,52,87,0.75)]"
            }`}
          />
        ))}
      </AnimatePresence>

      {/* 2. Small Luminous Aura + Compact Rotating Circle centered on cursor */}
      <motion.div style={{ x: ringX, y: ringY }} className="absolute top-0 left-0">
        <div className="-translate-x-1/2 -translate-y-1/2 relative flex items-center justify-center">
          <div className="w-28 h-28 rounded-full bg-[radial-gradient(circle,rgba(201,125,141,0.26)_0%,rgba(200,157,86,0.14)_45%,transparent_72%)] blur-md" />
          <motion.div
            animate={{
              scale: isPointerTarget ? 1.25 : 1,
              rotate: 360,
            }}
            transition={{
              scale: { duration: 0.2 },
              rotate: { duration: 10, repeat: Infinity, ease: "linear" },
            }}
            className="absolute w-6 h-6 rounded-full border border-burgundy-700/60 bg-white/15 backdrop-blur-[1px] flex items-center justify-center shadow-[0_0_12px_rgba(74,21,37,0.18)]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gold-antique absolute -top-[3px]" />
          </motion.div>
        </div>
      </motion.div>

      {/* 3. Tiny Text-Free Women's Safety Shield Gem beside cursor */}
      <motion.div style={{ x: gemX, y: gemY }} className="absolute top-0 left-0">
        <motion.div
          animate={{ scale: isPointerTarget ? 1.15 : 1 }}
          transition={{ duration: 0.18 }}
          className="translate-x-3 translate-y-3 w-5 h-5 rounded-full bg-gradient-to-br from-burgundy-800 to-rose-dark border border-gold-champagne/80 shadow-[0_4px_12px_rgba(74,21,37,0.25)] flex items-center justify-center"
        >
          <ShieldCheck className="w-3 h-3 text-gold-champagne" />
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * ScrollSilkProgress:
 * Sleek scroll-linked progress ribbon at the top of the viewport.
 */
export function ScrollSilkProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-burgundy-700 via-rose-muted to-gold-antique origin-left z-50 pointer-events-none"
    />
  );
}
