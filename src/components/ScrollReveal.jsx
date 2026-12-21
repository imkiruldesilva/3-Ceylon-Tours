import { motion } from 'framer-motion';

export function ScrollReveal({
  children,
  delay = 0,
  y = 28,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PhotoSection({
  image,
  overlay = 'bg-navy/82',
  blur = false,
  className = '',
  id,
  children,
}) {
  return (
    <section id={id} className={`relative overflow-hidden ${className}`}>
      {image && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-cover bg-center bg-fixed ${blur ? 'scale-105 blur-[2px]' : ''}`}
          style={{ backgroundImage: `url('${image}')` }}
        />
      )}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${overlay}`} />
      <div className="relative z-10">{children}</div>
    </section>
  );
}
