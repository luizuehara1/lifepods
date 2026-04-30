import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingCart, Star, Zap, ShieldCheck, Truck } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (p: Product, flavor?: string) => void;
}

export default function ProductDetailsModal({ product, onClose, onAddToCart }: ProductDetailsModalProps) {
  const [selectedFlavor, setSelectedFlavor] = React.useState<string>('');

  React.useEffect(() => {
    if (product?.flavor) {
      const flavors = product.flavor.split(',').map(f => f.trim()).filter(Boolean);
      if (flavors.length > 0) {
        setSelectedFlavor(flavors[0]);
      }
    } else {
      setSelectedFlavor('');
    }
  }, [product]);

  if (!product) return null;

  const flavors = product.flavor ? product.flavor.split(',').map(f => f.trim()).filter(Boolean) : [];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-10">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/90 backdrop-blur-sm md:backdrop-blur-xl"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="glass-card max-w-5xl w-full rounded-3xl md:rounded-[2.5rem] relative z-10 border border-white/5 overflow-hidden flex flex-col md:flex-row max-h-[90vh] bg-[#0d0d0d]"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 md:top-6 md:right-6 z-20 w-10 h-10 md:w-12 md:h-12 bg-black/50 hover:bg-white hover:text-black rounded-full flex items-center justify-center transition-all backdrop-blur-md"
          >
            <X size={20} />
          </button>

          <div className="h-[25%] md:h-auto md:w-1/2 relative bg-[#111] flex items-center justify-center p-4 md:p-8">
            <img 
              src={product.imageUrl} 
              alt={product.name}
              className="max-w-[70%] md:max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="flex-1 md:w-1/2 p-4 md:p-12 overflow-y-auto custom-scrollbar flex flex-col">
            <div className="flex items-center gap-2 mb-1 md:mb-4">
              <span className="text-purple-500 font-orbitron font-black text-[7px] md:text-[10px] tracking-[0.4em] uppercase">{product.category}</span>
              {product.isHot && <span className="bg-purple-600 text-white text-[6px] md:text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-widest">PREMIUM</span>}
            </div>

            <h2 className="text-xl md:text-4xl font-orbitron font-black tracking-tighter mb-2 md:mb-4 text-white leading-tight uppercase">
              {product.name}
            </h2>

            <div className="flex items-center gap-3 md:gap-4 mb-3 md:mb-8">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-2.5 h-2.5 md:w-4 md:h-4 ${i < Math.floor(product.rating || 5) ? 'text-purple-500 fill-current' : 'text-white/20'}`} 
                  />
                ))}
              </div>
              <span className="text-white/30 text-[10px] md:sm font-medium">({product.rating || "5.0"} Reviews)</span>
            </div>

            <div className="flex items-baseline gap-2 mb-3 md:mb-10">
              <span className="text-sm md:text-xl font-orbitron text-purple-500/50 italic">R$</span>
              <span className="text-2xl md:text-6xl font-orbitron font-black text-white italic tracking-tighter">
                {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="space-y-3 md:space-y-6 text-white/50 text-xs md:text-base leading-relaxed mb-4 md:mb-10">
              <div className="bg-white/5 p-3 md:p-6 rounded-xl md:rounded-2xl border border-white/5 italic">
                {product.description || "Design superior e performance incomparável. A linha Life Pods oferece o que há de mais moderno em tecnologia vaper."}
              </div>
              
              {flavors.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-white/40 uppercase font-orbitron text-[8px] md:text-[9px] tracking-widest">
                    <Zap size={12} className="text-purple-500" />
                    Selecione o Sabor:
                  </div>
                  <div className="flex flex-wrap gap-1.5 md:gap-2">
                    {flavors.map((f) => (
                      <button
                        key={f}
                        onClick={() => setSelectedFlavor(f)}
                        className={`px-3 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl font-orbitron text-[8px] md:text-[10px] font-bold tracking-widest uppercase transition-all ${selectedFlavor === f ? 'bg-purple-600 text-white' : 'bg-white/5 text-white/40 hover:bg-white/10'}`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4 md:mb-10">
              <div className="flex items-center gap-2 md:gap-3 text-[7px] md:text-[10px] uppercase font-bold tracking-widest text-white/40">
                <ShieldCheck className="text-purple-500" size={14} />
                <span>Originalidade<br/>Garantida</span>
              </div>
              <div className="flex items-center gap-2 md:gap-3 text-[7px] md:text-[10px] uppercase font-bold tracking-widest text-white/40">
                <Truck className="text-purple-500" size={14} />
                <span>Pronta Entrega<br/>Imediata</span>
              </div>
            </div>

            <button 
              onClick={() => {
                onAddToCart(product, selectedFlavor || undefined);
                onClose();
              }}
              className="w-full mt-auto bg-purple-600 hover:bg-purple-700 text-white py-3.5 md:py-6 rounded-xl md:rounded-2xl font-orbitron font-black text-[9px] md:text-[12px] tracking-[0.4em] transition-all flex items-center justify-center gap-2 md:gap-4 neon-glow-purple shadow-2xl active:scale-95"
            >
              ADICIONAR AO CARRINHO
              <ShoppingCart size={16} />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
