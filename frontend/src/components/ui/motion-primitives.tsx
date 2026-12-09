"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  glare?: boolean;
}

export function Tilt3DCard({
  children,
  className = "",
  intensity = 10,
  glare = true,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [isHovered, setIsHovered] = useState(false);

  const springConfig = { damping: 22, stiffness: 220, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [intensity, -intensity]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-intensity, intensity]), springConfig);
  const glareX = useSpring(useTransform(mouseX, [-0.5, 0.5], [0, 100]), springConfig);
  const glareY = useSpring(useTransform(mouseY, [-0.5, 0.5], [0, 100]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="perspective-1200">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileHover={{ scale: 1.015 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className={`relative transition-shadow duration-300 ${className}`}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
            style={{
              opacity: isHovered ? 0.55 : 0,
              background: useTransform(
                [glareX, glareY],
                ([x, y]) =>
                  `radial-gradient(circle at ${x}% ${y}%, rgba(255, 255, 255, 0.65), rgba(242, 213, 220, 0.14) 45%, transparent 75%)`
              ),
            }}
          />
        )}
      </motion.div>
    </div>
  );
}

export function GlassReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * AuraBackground:
 * Surreal, cartoon-free cursor-reactive atmospheric silk & glass sphere parallax.
 */
export function AuraBackground() {
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const springFast = { stiffness: 90, damping: 20, mass: 0.7 };
  const springSlow = { stiffness: 55, damping: 24, mass: 1.1 };

  const orb1X = useSpring(useTransform(normX, [-0.5, 0.5], [-45, 45]), springSlow);
  const orb1Y = useSpring(useTransform(normY, [-0.5, 0.5], [-35, 35]), springSlow);

  const orb2X = useSpring(useTransform(normX, [-0.5, 0.5], [55, -55]), springFast);
  const orb2Y = useSpring(useTransform(normY, [-0.5, 0.5], [40, -40]), springFast);

  const sphereX = useSpring(useTransform(normX, [-0.5, 0.5], [-60, 60]), springFast);
  const sphereY = useSpring(useTransform(normY, [-0.5, 0.5], [-45, 45]), springFast);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      normX.set(e.clientX / window.innerWidth - 0.5);
      normY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [normX, normY]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
    >
      <motion.div
        style={{ x: orb1X, y: orb1Y }}
        className="absolute -top-32 -left-32 w-[540px] h-[540px] rounded-full bg-gradient-to-br from-rose-blush/40 via-rose-quartz/25 to-transparent blur-3xl"
      />
      <motion.div
        style={{ x: orb2X, y: orb2Y }}
        className="absolute top-12 -right-32 w-[500px] h-[500px] rounded-full bg-gradient-to-bl from-gold-champagne/45 via-rose-light/30 to-transparent blur-3xl"
      />
      <motion.div
        style={{ x: orb1X, y: orb2Y }}
        className="absolute -bottom-40 left-1/3 w-[600px] h-[420px] rounded-full bg-gradient-to-tr from-burgundy-200/30 via-rose-quartz/20 to-transparent blur-3xl"
      />

      {/* Surreal Glass Pearl Sphere (Cursor-Parallax) */}
      <motion.div
        style={{ x: sphereX, y: sphereY }}
        className="hidden sm:block absolute bottom-20 right-12 w-24 h-24 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.9),rgba(242,213,220,0.45)_55%,rgba(200,157,86,0.2)_100%)] backdrop-blur-md border border-white/80 shadow-glass opacity-75"
      />
    </div>
  );
}
