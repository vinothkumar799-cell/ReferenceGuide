'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import ChapterNavigation from './ChapterNavigation';
import { cn } from '@/lib/utils';

export default function MainLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLandingPage = pathname === '/' || pathname === '/zero-to-prod';

  return (
    <>
      {!isLandingPage && <ChapterNavigation />}
      <main className={cn("min-h-screen transition-all duration-300", !isLandingPage ? "lg:pl-64" : "")}>
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
      </main>
    </>
  );
}
