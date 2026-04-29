import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingCart, Star, Zap, ShieldCheck, Truck } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (p: Product) => void;
}

export default function ProductDetailsModal({ product, onClose, onAddToCart }: ProductDetailsModalProps) {
  if (!product) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-10">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/90 backdrop-blur-xl"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="glass-card max-w-5xl w-full rounded-[2.5rem] relative z-10 border border-white/5 overflow-hidden flex flex-col md:flex-row max-h-[90vh] bg-[#0d0d0d]"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 z-20 w-12 h-12 bg-black/50 hover:bg-white hover:text-black rounded-full flex items-center justify-center transition-all backdrop-blur-md"
          >
            <X />
          </button>

          <div className="md:w-1/2 relative bg-[#111] flex items-center justify-center p-8">
            <img 
              src={product.imageUrl} 
              alt={product.name}
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="md:w-1/2 p-8 sm:p-12 overflow-y-auto custom-scrollbar flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-purple-500 font-orbitron font-black text-[10px] tracking-[0.4em] uppercase">{product.category}</span>
              {product.isHot && <span className="bg-purple-600 text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">PREMIUM</span>}
            </div>

            <h2 className="text-4xl font-orbitron font-black tracking-tighter mb-4 text-white leading-tight uppercase">
              {product.name}
            </h2>

            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < Math.floor(product.rating || 5) ? 'text-purple-500 fill-current' : 'text-white/20'}`} 
                  />
                ))}
              </div>
              <span className="text-white/30 text-sm font-medium">({product.rating || "5.0"} Customer Rating)</span>
            </div>

            <div className="flex items-baseline gap-2 mb-10">
              <span className="text-xl font-orbitron text-purple-500/50 italic">R$</span>
              <span className="text-6xl font-orbitron font-black text-white italic tracking-tighter">
                {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="space-y-6 text-white/50 text-base leading-relaxed mb-10">
              <div className="bg-white/5 p-6 rounded-2xl border border-white/5 italic">
                {product.description || "Design superior e performance incomparável. A linha Life Pods oferece o que há de mais moderno em tecnologia vaper, garantindo durabilidade e sabor intenso em cada puff."}
              </div>
              
              {product.flavor && (
                <div className="flex items-center gap-3 bg-purple-600/10 p-4 rounded-xl border border-purple-500/20">
                  <Zap className="text-purple-400 w-5 h-5" />
                  <span className="text-purple-300 font-bold text-sm tracking-widest uppercase">Sabor: {product.flavor}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-10">
              <div className="flex items-center gap-3 text-[10px] uppercase font-bold tracking-widest text-white/40">
                <ShieldCheck className="text-purple-500" size={18} />
                <span>Originalidade<br/>Garantida</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] uppercase font-bold tracking-widest text-white/40">
                <Truck className="text-purple-500" size={18} />
                <span>Pronta Entrega<br/>Imediata</span>
              </div>
            </div>

            <button 
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 rounded-2xl font-orbitron font-black text-[12px] tracking-[0.4em] transition-all flex items-center justify-center gap-4 neon-glow-purple shadow-2xl active:scale-95"
            >
              ADICIONAR AO CARRINHO
              <ShoppingCart size={20} />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
