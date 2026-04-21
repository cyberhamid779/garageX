import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', hover = false, onClick }: CardProps) {
  if (hover) {
    return (
      <motion.div
        whileHover={{ scale: 1.01, boxShadow: '0 8px 30px rgba(0,0,0,0.3)' }}
        transition={{ duration: 0.2 }}
        onClick={onClick}
        className={`bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl shadow-lg shadow-black/20 p-6 ${className}`}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div onClick={onClick} className={`bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl shadow-lg shadow-black/20 p-6 ${className}`}>
      {children}
    </div>
  );
}
