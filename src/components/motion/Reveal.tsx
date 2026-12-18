import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

type RevealProps = HTMLMotionProps<"div"> & {
  /** Stagger index: each step adds 90ms of delay. */
  index?: number;
  /** Extra delay in seconds. */
  delay?: number;
  as?: "div" | "li" | "section" | "article" | "span";
};

/**
 * Calm scroll reveal: 14px rise + fade over 640ms on the out curve.
 * Renders instantly when the user prefers reduced motion.
 */
export function Reveal({ index = 0, delay = 0, as = "div", children, ...rest }: RevealProps) {
  const reduce = useReducedMotion();
  const Tag = motion[as] as typeof motion.div;

  if (reduce) {
    return <Tag {...rest}>{children}</Tag>;
  }

  return (
    <Tag
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px", amount: 0.05 }}
      transition={{ duration: 0.64, ease: EASE_OUT, delay: delay + index * 0.09 }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
