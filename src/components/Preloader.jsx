import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Preloader() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem('3ct_intro_seen');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem('3ct_intro_seen', '1');
      } catch {
        // ignore
      }
    }, 950);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut' } }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-navy"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="flex flex-col items-center text-center"
          >
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-gold/60 bg-navy-700/60 shadow-gold">
              <span className="font-display text-2xl font-bold text-gold-light">3C</span>
            </div>
            <p className="font-display text-2xl tracking-[0.22em] text-white uppercase">
              3 Ceylon Tours
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.35em] text-gold-light/85">
              Galle · Sri Lanka
            </p>
            <div className="mt-6 h-0.5 w-36 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
                className="h-full w-full bg-gradient-to-r from-gold-dark via-gold-light to-gold"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
