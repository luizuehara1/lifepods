import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Plus, ShoppingCart, Check } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (p: Product, flavor?: string) => void;
  onClick: (p: Product) => void;
  key?: any;
}

export default function ProductCard({ product, onAddToCart, onClick }: ProductCardProps) {
  const [isAdded, setIsAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const flavors = product.flavor ? product.flavor.split(',').map(f => f.trim()).filter(Boolean) : [];
    const defaultFlavor = flavors.length > 0 ? flavors[0] : undefined;
    onAddToCart(product, defaultFlavor);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      whileHover={{ y: -12, transition: { type: "spring", stiffness: 300 } }}
      className="group relative bg-[#111111]/40 md:backdrop-blur-sm border border-white/5 rounded-3xl overflow-hidden hover:border-purple-500/30 transition-all duration-500 shadow-2xl hover:shadow-purple-900/10"
    >
      <div 
        className="aspect-[4/5] overflow-hidden relative cursor-pointer"
        onClick={() => onClick(product)}
      >
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <motion.img 
          src={product.imageUrl} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-1000 ease-out"
          whileHover={{ scale: 1.15 }}
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-transparent to-transparent opacity-60 transition-opacity" />
        
        {product.isHot && (
          <div className="absolute top-4 left-4 z-10 bg-purple-600 text-white text-[9px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest neon-glow-purple shadow-lg">
            PREMIUM
          </div>
        )}

        <div className="absolute bottom-4 left-6 right-6 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
           <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
        </div>
      </div>

      <div className="p-4 md:p-6 flex flex-col h-full bg-[#111111]">
        <div className="hidden md:flex items-center gap-1 mb-3 opacity-50">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              className={`w-2.5 h-2.5 ${i < Math.floor(product.rating || 5) ? 'text-purple-500 fill-current' : 'text-white/20'}`} 
            />
          ))}
        </div>
        
        <p className="text-purple-500 text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] mb-1 font-orbitron">{product.category}</p>
        <h3 
          className="text-sm md:text-lg font-bold text-white mb-2 md:mb-4 group-hover:text-purple-400 transition-colors cursor-pointer line-clamp-1 font-orbitron"
          onClick={() => onClick(product)}
        >
          {product.name}
        </h3>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 mt-auto">
          <div>
            <p className="text-lg md:text-2xl font-orbitron font-black text-white">
              <span className="text-[10px] md:text-sm font-normal text-white/30 mr-1">R$</span>
              {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
          
          <motion.button 
            onClick={handleAdd}
            whileTap={{ scale: 0.9 }}
            className={`flex items-center justify-center gap-2 w-full md:w-auto px-4 py-2.5 md:py-3 rounded-xl md:rounded-2xl transition-all duration-300 group/btn relative overflow-hidden ${
              isAdded ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'bg-white text-black hover:bg-purple-600 hover:text-white'
            }`}
          >
            <AnimatePresence mode="wait">
              {isAdded ? (
                <motion.div
                  key="check"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  <Check className="w-4 h-4 md:w-5 md:h-5 relative z-10" />
                </motion.div>
              ) : (
                <motion.div
                  key="cart"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  <ShoppingCart className="w-4 h-4 md:w-5 md:h-5 relative z-10" />
                </motion.div>
              )}
            </AnimatePresence>
            <span className="text-[9px] md:text-[10px] font-orbitron font-bold tracking-tighter relative z-10">
              {isAdded ? 'OK' : 'ADD'}
            </span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
