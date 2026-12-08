import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

const SPRING_CONFIG = { stiffness: 460, damping: 28, mass: 0.45 };
const CURSOR_SPRING = { stiffness: 220, damping: 26, mass: 0.5 };

interface Interactive3DSurfaceProps {
  children: React.ReactNode;
  className?: string;
  tiltStrength?: number;
  liftZ?: number;
  pressScale?: number;
  glare?: boolean;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

/**
 * Perspective 3D tilt container driven by pointer position with on-hover specular glare.
 * Uses GPU-composited transforms and only activates the glare layer while hovered.
 */
export const Interactive3DSurface: React.FC<Interactive3DSurfaceProps> = ({
  children,
  className = '',
  tiltStrength = 6,
  liftZ = 6,
  pressScale = 0.985,
  glare = true,
  onClick,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const rotateX = useSpring(
    useTransform(py, [0, 1], [tiltStrength, -tiltStrength]),
    SPRING_CONFIG,
  );
  const rotateY = useSpring(
    useTransform(px, [0, 1], [-tiltStrength, tiltStrength]),
    SPRING_CONFIG,
  );
  const glareX = useSpring(useTransform(px, [0, 1], [0, 100]), SPRING_CONFIG);
  const glareY = useSpring(useTransform(py, [0, 1], [0, 100]), SPRING_CONFIG);
  const glareBackground = useMotionTemplate`radial-gradient(220px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.44), rgba(47, 128, 237, 0.08) 45%, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseEnter = () => {
    if (!reducedMotion) setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    px.set(0.5);
    py.set(0.5);
  };

  if (reducedMotion) {
    return (
      <div onClick={onClick} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transformPerspective: 900,
        rotateX,
        rotateY,
      }}
      whileHover={{ y: -2, z: liftZ }}
      whileTap={{ scale: pressScale, y: 0 }}
      transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className={`relative ${className}`}
    >
      {children}
      {glare && hovered && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ background: glareBackground }}
        />
      )}
    </motion.div>
  );
};

interface Icon3DProps {
  children: React.ReactNode;
  className?: string;
  depth?: number;
}

/**
 * 3D elevated icon container that tilts and lifts on hover.
 */
export const Icon3D: React.FC<Icon3DProps> = ({
  children,
  className = '',
  depth = 14,
}) => {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <span className={className}>{children}</span>;
  }

  return (
    <motion.span
      style={{ transformPerspective: 600 }}
      whileHover={{
        rotateX: -10,
        rotateY: 12,
        z: depth,
        scale: 1.08,
      }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 460, damping: 22 }}
      className={`inline-flex items-center justify-center ${className}`}
    >
      {children}
    </motion.span>
  );
};

interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

/**
 * Tactile magnetic 3D button with perspective tilt on hover and press depth.
 */
export const Button3D: React.FC<Button3DProps> = ({
  children,
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...rest
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), SPRING_CONFIG);
  const rotateY = useSpring(useTransform(px, [0, 1], [-5, 5]), SPRING_CONFIG);
  const magneticX = useSpring(useTransform(px, [0, 1], [-2.5, 2.5]), SPRING_CONFIG);
  const magneticY = useSpring(useTransform(py, [0, 1], [-2, 2]), SPRING_CONFIG);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  if (reducedMotion) {
    return (
      <button type={type} disabled={disabled} onClick={onClick} className={className} {...rest}>
        {children}
      </button>
    );
  }

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformPerspective: 750,
        rotateX: disabled ? 0 : rotateX,
        rotateY: disabled ? 0 : rotateY,
        x: disabled ? 0 : magneticX,
        y: disabled ? 0 : magneticY,
      }}
      whileHover={disabled ? undefined : { scale: 1.018 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.11, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
};

/**
 * Pure GPU-transform pointer halo rendered under translucent surfaces (zero gradient repaints per frame).
 */
export const CursorGlassField: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);

  const smoothX = useSpring(mouseX, CURSOR_SPRING);
  const smoothY = useSpring(mouseY, CURSOR_SPRING);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;
    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mouseX, mouseY, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-0 h-[560px] w-[560px] -ml-[280px] -mt-[280px] rounded-full will-change-transform"
      style={{
        x: smoothX,
        y: smoothY,
        background:
          'radial-gradient(circle, rgba(47, 128, 237, 0.28) 0%, rgba(96, 165, 250, 0.16) 40%, rgba(191, 219, 254, 0.08) 64%, transparent 76%)',
      }}
    />
  );
};
