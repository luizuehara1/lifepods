import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Plus, Minus, Trash2, MessageCircle, Zap } from 'lucide-react';
import { CartItem } from '../types';
import { toast } from 'sonner';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number, flavor?: string) => void;
  onRemove: (id: string, flavor?: string) => void;
  total: number;
}

export default function CartDrawer({ isOpen, onClose, items, onUpdateQuantity, onRemove, total }: CartDrawerProps) {
  
  const [isCheckoutLoading, setIsCheckoutLoading] = React.useState(false);

  const handleCheckout = async () => {
    try {
      setIsCheckoutLoading(true);
      
      toast.info('Redirecionando para WhatsApp...', {
        style: {
          background: '#111',
          border: '1px solid rgba(168,85,247,0.2)',
          color: '#fff',
          fontFamily: 'Orbitron, sans-serif'
        },
        icon: <MessageCircle size={18} className="text-green-500" />
      });

      // Formatação da mensagem conforme solicitado
      const itemsText = items.map(item => 
        `• ${item.name}${item.selectedFlavor ? ` (${item.selectedFlavor})` : ''} - ${item.quantity}x R$ ${item.price.toFixed(2)}`
      ).join('\n');

      const message = `Pedido LIFE PODS:\n\n${itemsText}\n\nTotal: R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n\nQuero finalizar o pedido.`;
      
      const whatsappNumber = import.meta.env.VITE_STORE_WHATSAPP || '5515996964037';
      const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      
      // Simula um pequeno delay para o UX do loading
      setTimeout(() => {
        window.open(url, '_blank');
        setIsCheckoutLoading(false);
      }, 1000);

    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Erro ao redirecionar. Tente novamente.');
      setIsCheckoutLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0D0D0D] z-[101] shadow-2xl flex flex-col border-l border-white/5"
          >
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-[#111]">
              <div className="flex items-center gap-3">
                <ShoppingBag className="text-purple-500" size={20} />
                <h2 className="text-xl font-orbitron font-black tracking-widest text-white uppercase italic">Sua Sacola</h2>
              </div>
              <button onClick={onClose} className="p-2 text-white/30 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-white/20 space-y-4">
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center">
                    <ShoppingBag size={40} strokeWidth={1} />
                  </div>
                  <p className="font-orbitron text-[10px] tracking-[0.4em] uppercase text-center">Nenhum item<br/>selecionado por enquanto</p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {items.map((item, index) => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: index * 0.05 }}
                      key={`${item.id}-${item.selectedFlavor}`} 
                      className="flex gap-5 group items-center"
                    >
                      <div className="w-24 h-24 rounded-2xl overflow-hidden border border-white/5 shrink-0 bg-white/5">
                        <img src={item.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm tracking-tight mb-1 truncate text-white">{item.name}</h4>
                        {item.selectedFlavor && (
                          <div className="flex items-center gap-1 mb-1 text-[9px] font-orbitron font-bold text-purple-400 uppercase tracking-widest">
                            <Zap size={10} />
                            {item.selectedFlavor}
                          </div>
                        )}
                        <p className="text-purple-500 font-bold text-sm font-orbitron">
                          <span className="text-[10px] opacity-60 mr-1">R$</span>
                          {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                        
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                            <button 
                              onClick={() => onUpdateQuantity(item.id, -1, item.selectedFlavor)} 
                              className="p-2 hover:bg-white/10 text-white/40 hover:text-purple-500 transition-all"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-xs font-bold font-orbitron">{item.quantity}</span>
                            <button 
                              onClick={() => onUpdateQuantity(item.id, 1, item.selectedFlavor)} 
                              className="p-2 hover:bg-white/10 text-white/40 hover:text-purple-500 transition-all"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <button 
                            onClick={() => onRemove(item.id, item.selectedFlavor)}
                            className="p-2 text-white/20 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-8 border-t border-white/5 bg-[#111]">
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center text-white/40 font-orbitron text-[10px] tracking-[0.2em] uppercase">
                    <span>Subtotal</span>
                    <span>R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center text-white/40 font-orbitron text-[10px] tracking-[0.2em] uppercase">
                    <span>Taxa de Entrega</span>
                    <span className="text-green-500">GRÁTIS</span>
                  </div>
                  <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                    <span className="text-white/60 font-orbitron text-xs tracking-widest uppercase">VALOR TOTAL</span>
                    <span className="text-3xl font-orbitron font-black text-white italic">R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
                
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={handleCheckout}
                    disabled={isCheckoutLoading}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-6 rounded-2xl font-orbitron font-black tracking-[0.3em] text-xs transition-all flex items-center justify-center gap-4 group shadow-[0_0_30px_rgba(34,197,94,0.2)] disabled:opacity-50 disabled:cursor-not-allowed uppercase italic scale-100 hover:scale-[1.02] active:scale-95"
                  >
                    {isCheckoutLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>AGUARDE...</span>
                      </div>
                    ) : (
                      <>
                        <MessageCircle size={22} className="group-hover:rotate-12 transition-transform" />
                        FINALIZAR VIA WHATSAPP
                      </>
                    )}
                  </button>
                  
                  <p className="text-[8px] text-center text-white/20 font-orbitron uppercase tracking-[0.2em] px-4">
                    Ao clicar em finalizar, você será redirecionado para o nosso canal de atendimento oficial para concluir o pagamento e dados de entrega.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
