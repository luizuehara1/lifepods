import React from 'react';
import { motion } from 'motion/react';

export function ProductSkeleton() {
  return (
    <div className="bg-[#111111] border border-white/5 rounded-3xl overflow-hidden shadow-xl animate-pulse">
      <div className="aspect-[4/5] bg-white/5" />
      <div className="p-6 space-y-4">
        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-2.5 h-2.5 rounded-full bg-white/5" />
          ))}
        </div>
        <div className="h-2 w-16 bg-purple-500/20 rounded" />
        <div className="h-6 w-3/4 bg-white/5 rounded" />
        <div className="flex justify-between items-center pt-4">
          <div className="h-8 w-24 bg-white/5 rounded-xl" />
          <div className="h-12 w-12 bg-white/5 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
