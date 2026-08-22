"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export default function Modal({
  children,
  open = true,
  onClose,
  ariaLabel,
  ariaLabelledby,
  role = "dialog",
  className = "",
  contentClassName = "",
  backdropClassName = "bg-ink/40",
  zIndex = "z-50",
}) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={`fixed inset-0 ${zIndex} grid place-items-center p-4 ${backdropClassName}`}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          role={role}
          aria-modal="true"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
        >
          <motion.div
            className={`max-h-[85vh] w-full overflow-y-auto rounded-card border border-line bg-surface shadow-card ${contentClassName} ${className}`}
            initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
