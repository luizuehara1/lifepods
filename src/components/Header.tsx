import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Zap, User, Lock, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  searchTerm: string;
  setSearchTerm: (s: string) => void;
}

export default function Header({ cartCount, onOpenCart, searchTerm, setSearchTerm }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-[#0D0D0D]/40 backdrop-blur-md md:backdrop-blur-3xl border-b border-white/5 py-3 md:py-4 transition-all duration-500">
      <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center gap-4 md:gap-8">
        <Link to="/" className="flex items-center gap-3 shrink-0 group">
          <div className="relative">
            <div className="absolute inset-0 bg-purple-500/20 blur-md rounded-full group-hover:bg-purple-500/40 transition-colors" />
            <img 
              src="https://i.postimg.cc/fbbCXVfY/Whats-App-Image-2026-04-29-at-14-19-01.jpg" 
              alt="Life Pods Logo" 
              className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover border border-purple-500/30 relative z-10 transition-transform group-hover:rotate-12"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="hidden xs:block text-xl md:text-2xl font-orbitron font-black tracking-widest text-white group-hover:text-purple-400 transition-colors">
            LIFE<span className="text-purple-500 group-hover:text-white transition-colors">PODS</span>
          </span>
        </Link>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 w-4 h-4" />
          <input 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar produtos..."
            className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 md:gap-6">
          <nav className="hidden lg:flex items-center gap-8 font-orbitron text-[10px] uppercase font-bold tracking-[0.2em] text-white/50">
            <Link to="/" className="hover:text-purple-400 transition-colors">Início</Link>
            <a href="#produtos" className="hover:text-purple-400 transition-colors">Produtos</a>
          </nav>

          <div className="flex items-center gap-2 md:gap-4 border-l border-white/10 pl-2 md:pl-6">
            <button 
              onClick={onOpenCart}
              className="relative p-2 text-white/70 hover:text-white transition-colors group"
            >
              <ShoppingBag className="w-6 h-6 group-hover:text-purple-400 transition-colors" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span 
                    key={cartCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                    className="absolute -top-1 -right-1 bg-purple-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center neon-glow-purple"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            
            <Link 
              to="/admin/login" 
              className="p-2 text-white/30 hover:text-purple-500 transition-colors"
              title="Admin Panel"
            >
              <Lock className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
