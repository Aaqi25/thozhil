import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Layers,
  Briefcase,
  Terminal,
  FileCheck2,
  Video,
  Code2,
  Compass,
  ShieldCheck,
  Zap,
  UserCheck,
  Send,
  Lock,
  Mail,
  User,
  Search,
  MapPin,
  ArrowRight,
  GraduationCap,
  Building2,
} from 'lucide-react';

export type AnimatedEmojiName =
  | 'sparkles'
  | 'rocket'
  | 'briefcase'
  | 'laptop'
  | 'camera'
  | 'memo'
  | 'target'
  | 'shield'
  | 'bolt'
  | 'wave'
  | 'sandbox'
  | 'jobs'
  | 'lock'
  | 'mail'
  | 'user'
  | 'search'
  | 'map'
  | 'arrow'
  | 'candidate'
  | 'building';

interface AnimatedEmojiProps {
  name: AnimatedEmojiName;
  size?: number;
  className?: string;
  active?: boolean;
}

const ICON_MAP: Record<AnimatedEmojiName, React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> = {
  sparkles: Layers,
  rocket: Send,
  briefcase: Briefcase,
  jobs: Briefcase,
  sandbox: Terminal,
  laptop: Code2,
  camera: Video,
  memo: FileCheck2,
  target: Compass,
  shield: ShieldCheck,
  bolt: Zap,
  wave: UserCheck,
  lock: Lock,
  mail: Mail,
  user: User,
  search: Search,
  map: MapPin,
  arrow: ArrowRight,
  candidate: GraduationCap,
  building: Building2,
};

const HOVER_REACTION: Partial<Record<AnimatedEmojiName, { rotate?: number; x?: number; y?: number; scale?: number }>> = {
  sparkles: { scale: 1.18, rotate: -10, y: -1.5 },
  rocket: { x: 2.5, y: -2, scale: 1.15 },
  arrow: { x: 2.5, scale: 1.14 },
  target: { rotate: 24, scale: 1.16 },
  sandbox: { scale: 1.16, y: -1.5 },
  jobs: { scale: 1.16, rotate: -6, y: -1.5 },
  briefcase: { scale: 1.16, rotate: -6, y: -1.5 },
};

/**
 * Uniform THOZHIL animated icon component.
 * Every icon uses matching crisp Lucide line geometry paired with fast hover/active Framer Motion springs.
 */
export const AnimatedEmoji: React.FC<AnimatedEmojiProps> = ({
  name,
  size = 18,
  className = '',
  active = false,
}) => {
  const reducedMotion = useReducedMotion();
  const Icon = ICON_MAP[name] || Layers;
  const hoverPose = HOVER_REACTION[name] || { scale: 1.16, rotate: -6, y: -1.5 };

  if (reducedMotion) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center ${className}`}
      >
        <Icon size={size} strokeWidth={2} />
      </span>
    );
  }

  return (
    <motion.span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center select-none ${className}`}
      animate={active ? { scale: [1, 1.18, 1], rotate: [0, -6, 0] } : { scale: 1, rotate: 0 }}
      whileHover={hoverPose}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 560, damping: 22, mass: 0.4 }}
    >
      <Icon size={size} strokeWidth={2} />
    </motion.span>
  );
};

export const AnimatedIcon = AnimatedEmoji;

export default AnimatedEmoji;
