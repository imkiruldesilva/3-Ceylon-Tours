import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { buildWhatsAppUrl } from '../lib/api';

export function FloatingWhatsApp() {
  const { settings } = useSite();
  const url = buildWhatsAppUrl(
    settings?.whatsapp_number || '94764029705',
    'Hello 3 Ceylon Tours! I am interested in planning a trip to Sri Lanka.'
  );

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with 3 Ceylon Tours on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className="group fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-full border border-emerald-300/40 bg-[#1B8A4E] p-3.5 text-white shadow-[0_14px_35px_rgba(27,138,78,0.45)] transition hover:bg-[#167340] sm:px-5 sm:py-3.5"
    >
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span className="marker-pulse-ring absolute inset-0 rounded-full bg-emerald-300/60" />
        <MessageCircle className="relative h-5 w-5 fill-white/15" />
      </span>
      <span className="hidden text-xs font-bold uppercase tracking-wider sm:inline">
        WhatsApp
      </span>
    </motion.a>
  );
}
