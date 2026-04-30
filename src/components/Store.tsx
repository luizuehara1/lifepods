import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product, CartItem } from '../types';
import Header from './Header';
import ProductCard from './ProductCard';
import CartDrawer from './CartDrawer';
import ProductDetailsModal from './ProductDetailsModal';
import { ProductSkeleton } from './Skeleton';
import { Filter, Zap, LayoutGrid, SlidersHorizontal, ChevronDown, Instagram } from 'lucide-react';
import { Toaster, toast } from 'sonner';

const LOGO_URL = "https://i.postimg.cc/fbbCXVfY/Whats-App-Image-2026-04-29-at-14-19-01.jpg";

export default function Store() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');

  // Load products
  useEffect(() => {
    setIsLoading(true);
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const pData = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Product))
        .filter(p => p.status === 'active');
      setProducts(pData);
      setIsLoading(false);
    }, (error) => {
      console.error("Firestore error:", error);
      setIsLoading(false);
      toast.error("Erro ao carregar produtos. Verifique sua conexão.");
    });
    return () => unsubscribe();
  }, []);

  // Categorias dinâmicas
  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map(p => p.category)));
    return ["Todos", ...cats.filter(c => c !== "Todos")];
  }, [products]);

  // Filter & Sort logic
  const filteredProducts = useMemo(() => {
    let result = products.filter(p => 
      (selectedCategory === "Todos" || p.category === selectedCategory) &&
      (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
       p.category.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
    
    return result;
  }, [products, selectedCategory, searchTerm, sortBy]);

  // Cart logic
  const addToCart = (product: Product, flavor?: string) => {
    const existing = cart.find(item => item.id === product.id && item.selectedFlavor === flavor);
    if (existing) {
      setCart(cart.map(item => 
        (item.id === product.id && item.selectedFlavor === flavor) 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1, selectedFlavor: flavor }]);
    }
    toast.success(`${product.name}${flavor ? ` (${flavor})` : ''} adicionado ao carrinho`, {
      style: {
        background: '#111',
        border: '1px solid rgba(168,85,247,0.2)',
        color: '#fff',
        fontFamily: 'Orbitron, sans-serif'
      }
    });
  };

  const removeFromCart = (id: string, flavor?: string) => {
    const item = cart.find(i => i.id === id && i.selectedFlavor === flavor);
    setCart(cart.filter(item => !(item.id === id && item.selectedFlavor === flavor)));
    if (item) {
      toast.error(`${item.name}${flavor ? ` (${flavor})` : ''} removido`, {
        style: {
          background: '#111',
          border: '1px solid rgba(239,68,68,0.2)',
          color: '#fff',
          fontFamily: 'Orbitron, sans-serif'
        }
      });
    }
  };

  const updateQuantity = (id: string, delta: number, flavor?: string) => {
    setCart(cart.map(item => {
      if (item.id === id && item.selectedFlavor === flavor) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white relative overflow-hidden">
      {/* Background Orbs - Hidden on mobile for performance */}
      <div className="hidden md:block fixed inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div 
          animate={{ x: [0, 100, 0], y: [0, 50, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-purple-900/10 blur-[120px] rounded-full"
        />
        <motion.div 
          animate={{ x: [0, -100, 0], y: [0, -50, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-purple-800/5 blur-[120px] rounded-full"
        />
      </div>

      <Toaster position="bottom-right" theme="dark" />
      <Header 
        cartCount={cartCount} 
        onOpenCart={() => setIsCartOpen(true)} 
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      <main className="pt-20 md:pt-24 pb-20">
        {/* Banner Section */}
        <section className="container mx-auto px-4 md:px-6 py-8 md:py-12">
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative h-[320px] md:h-[400px] rounded-[2rem] md:rounded-[3rem] overflow-hidden group shadow-2xl"
          >
            <img 
              src="https://images.unsplash.com/photo-1510133769068-090c29ed259a?auto=format&fit=crop&q=80&w=1200" 
              className="absolute inset-0 w-full h-full object-cover brightness-[0.4] group-hover:scale-105 transition-transform duration-1000"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D] via-[#0D0D0D]/40 to-transparent" />
            
            <div className="relative h-full flex flex-col justify-center px-6 md:px-20 max-w-2xl">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <span className="inline-block bg-purple-600/20 text-purple-400 font-orbitron text-[8px] md:text-[10px] tracking-[0.4em] uppercase px-3 md:px-4 py-1.5 md:py-2 rounded-full mb-4 md:mb-6 border border-purple-500/20">
                  New Arrival 2026
                </span>
                <h1 className="text-4xl md:text-7xl font-orbitron font-black leading-none mb-4 md:mb-6">
                  LIFE<br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-800">PODS</span>
                </h1>
                <p className="hidden md:block text-white/40 mb-6 md:mb-10 font-medium text-sm md:text-lg leading-relaxed max-w-xs md:max-w-md">
                  A nova geração de pods acaba de aterrissar. Potência, sabor e design industrial em uma única peça.
                </p>
                {/* Mobile Exclusive Logo/Design Element */}
                <div className="md:hidden mb-10 flex items-center gap-4">
                  <motion.div
                    animate={{ rotate: [0, 10, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative"
                  >
                    <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full scale-150" />
                    <img 
                      src={LOGO_URL} 
                      className="w-16 h-16 rounded-full border-2 border-purple-500/40 object-cover shadow-2xl relative z-10"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>
                  <div className="flex flex-col">
                    <span className="font-orbitron font-black text-xs tracking-[0.3em] text-white">LIFE</span>
                    <span className="font-orbitron text-[8px] tracking-[0.1em] text-purple-400 uppercase">PODS</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 md:gap-4">
                  <button 
                    onClick={() => {
                      const el = document.getElementById('produtos');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl md:rounded-2xl font-orbitron font-bold text-[10px] md:text-xs tracking-widest neon-glow-purple transition-all"
                  >
                    VER DETALHES
                  </button>
                  <a 
                    href="https://www.instagram.com/life_p.o.d.s" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="border border-white/10 hover:bg-white hover:text-black text-white px-6 md:px-8 py-3 md:py-4 rounded-xl md:rounded-2xl font-orbitron font-bold text-[10px] md:text-xs tracking-widest transition-all flex items-center gap-2"
                  >
                    <Instagram size={16} />
                    INSTA
                  </a>
                </div>
              </motion.div>
            </div>

            {/* Decorative Logo */}
            <div className="absolute right-0 bottom-0 p-12 hidden lg:block opacity-40">
              <motion.div
                animate={{ 
                  y: [0, -20, 0],
                  rotate: [0, 5, 0],
                  scale: [1, 1.05, 1]
                }}
                transition={{ 
                  duration: 6, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
              >
                <img 
                  src={LOGO_URL} 
                  alt="Decorative Logo" 
                  className="w-48 h-48 rounded-full object-cover border-4 border-purple-500/20 shadow-[0_0_50px_rgba(168,85,247,0.3)]"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* Store Controls */}
        <section id="produtos" className="container mx-auto px-4 md:px-6 mb-8 md:mb-12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 md:gap-8 border-y border-white/5 py-6 md:py-8">
            {/* Filter Categories */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-white/30 uppercase font-orbitron text-[9px] tracking-widest px-2">
                <Filter size={12} />
                Filtrar por Categoria:
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 mask-fade-right">
                {categories.map((cat, idx) => (
                  <motion.button
                    key={cat}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-6 py-3 rounded-xl font-orbitron text-[10px] font-bold tracking-widest uppercase transition-all whitespace-nowrap active:scale-95 ${selectedCategory === cat ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'}`}
                  >
                    {cat}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 shrink-0 px-2 lg:px-0">
              <div className="relative flex-1 lg:flex-none">
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-3 font-orbitron text-[10px] font-bold tracking-widest uppercase appearance-none pr-10 hover:bg-white/10 transition-all focus:outline-none focus:border-purple-500/50"
                >
                  <option value="newest">Lançamentos</option>
                  <option value="price-asc">Menor Preço</option>
                  <option value="price-desc">Maor Preço</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 text-white/30 pointer-events-none" />
              </div>
              <div className="h-8 w-[1px] bg-white/10 hidden md:block" />
              <button className="p-3 bg-white text-black rounded-xl hidden md:block">
                <LayoutGrid size={18} />
              </button>
            </div>
          </div>
        </section>

        {/* Product Grid */}
        <section className="container mx-auto px-4 md:px-6">
          <div className="mb-8 md:mb-12">
            <div className="flex items-end gap-3 md:gap-4 mb-2">
              <h2 className="text-2xl md:text-3xl font-orbitron font-black uppercase italic tracking-tighter">DISCOVERY BASE</h2>
              <div className="flex-1 h-[2px] bg-gradient-to-r from-purple-600/50 to-transparent mb-2" />
            </div>
            <p className="text-white/20 font-orbitron font-bold text-[8px] md:text-[9px] tracking-[0.4em] uppercase">Resultados encontrados: {filteredProducts.length}</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-10">
              {[...Array(8)].map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-20 text-center text-white/10">
              <p className="font-orbitron font-black text-4xl mb-4 italic uppercase">No Units Found</p>
              <p className="text-sm font-medium tracking-widest uppercase">Tente ajustar seus filtros de busca.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-10">
              <AnimatePresence>
                {filteredProducts.map((p) => (
                  <ProductCard 
                    key={p.id} 
                    product={p} 
                    onAddToCart={addToCart}
                    onClick={setSelectedProduct}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </main>

      {/* Cart Drawer */}
      <CartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
        total={cartTotal}
      />

      {/* Product Details Modal */}
      <ProductDetailsModal 
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
      />

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 bg-[#0D0D0D]">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-20">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <Zap className="text-purple-500 fill-current w-6 h-6" />
                <span className="text-2xl font-orbitron font-black tracking-widest text-white">LIFE PODS</span>
              </div>
              <p className="text-white/30 text-lg font-medium leading-relaxed max-w-sm mb-8">
                A marca definitiva em tecnologia de vaporização premium. Sabor, potência e design cinético.
              </p>
            </div>
            <div>
              <h4 className="font-orbitron text-xs font-black tracking-[0.2em] mb-8 uppercase italic">Explorar</h4>
              <ul className="space-y-4 text-white/40 text-sm font-medium uppercase tracking-widest">
                <li><a href="#" className="hover:text-purple-400 transition-colors">Produtos</a></li>
                <li><a href="#" className="hover:text-purple-400 transition-colors">Lançamentos</a></li>
                <li><a href="#" className="hover:text-purple-400 transition-colors">Ofertas</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-orbitron text-xs font-black tracking-[0.2em] mb-8 uppercase italic">Ajuda</h4>
              <ul className="space-y-4 text-white/40 text-sm font-medium uppercase tracking-widest">
                <li><a href="#" className="hover:text-purple-400 transition-colors">Rastreio</a></li>
                <li><a href="#" className="hover:text-purple-400 transition-colors">Suporte</a></li>
                <li><a href="#" className="hover:text-purple-400 transition-colors">Termos</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
            <p className="text-white/20 font-orbitron text-[8px] tracking-[0.4em] uppercase">© 2026 LIFE PODS INC. DESIGNED FOR PERFORMANCE.</p>
            <div className="flex gap-6 opacity-30">
              <div className="w-10 h-6 bg-white/10 rounded-md" />
              <div className="w-10 h-6 bg-white/10 rounded-md" />
              <div className="w-10 h-6 bg-white/10 rounded-md" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
