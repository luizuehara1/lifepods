import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  getDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { 
  LayoutDashboard, 
  Package, 
  LogOut, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff,
  Zap,
  X,
  Upload,
  FileDown,
  ChevronRight,
  TrendingUp,
  Box,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toast, Toaster } from 'sonner';

export default function AdminPanel() {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [view, setView] = useState<'dashboard' | 'products'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newFlavor, setNewFlavor] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    description: '',
    category: 'Todos',
    flavor: '',
    imageUrl: '',
    stock: 0,
    status: 'active' as 'active' | 'inactive'
  });

  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && user.email) {
        const normalizedEmail = user.email.trim().toLowerCase();
        const adminDoc = await getDoc(doc(db, 'administradores', normalizedEmail));
        
        const isHardcodedAdmin = [
          'marthielonascimento@gmail.com',
          'luiz.uehara1@gmail.com'
        ].includes(normalizedEmail);

        if (adminDoc.exists() || isHardcodedAdmin) {
          setUser(user);
          setIsAdmin(true);
        } else {
          navigate('/admin/login');
        }
      } else {
        navigate('/admin/login');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (isAdmin) {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const pData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(pData);
      }, (error) => {
        console.error("Admin products error:", error);
        toast.error("Erro ao sincronizar estoque.");
      });
      return () => unsubscribe();
    }
  }, [isAdmin]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin/login');
  };

  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const data = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        updatedAt: serverTimestamp()
      };

      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), data);
        toast.success('Produto atualizado com sucesso!', {
          style: { background: '#111', color: '#fff', border: '1px solid rgba(168,85,247,0.2)' }
        });
      } else {
        await addDoc(collection(db, 'products'), {
          ...data,
          createdAt: serverTimestamp()
        });
        toast.success('Produto cadastrado e sincronizado!', {
          style: { background: '#111', color: '#fff', border: '1px solid rgba(168,85,247,0.2)' }
        });
      }
      closeModal();
    } catch (err) {
      console.error(err);
      toast.error('Erro ao salvar no banco de dados.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir este produto?')) {
      await deleteDoc(doc(db, 'products', id));
    }
  };

  const toggleStatus = async (product: Product) => {
    const newStatus = product.status === 'active' ? 'inactive' : 'active';
    await updateDoc(doc(db, 'products', product.id), { status: newStatus, updatedAt: serverTimestamp() });
  };

  const openModal = (product: Product | null = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        price: product.price,
        description: product.description,
        category: product.category,
        flavor: product.flavor || '',
        imageUrl: product.imageUrl,
        stock: product.stock,
        status: product.status
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        price: 0,
        description: '',
        category: 'Todos',
        flavor: '',
        imageUrl: '',
        stock: 0,
        status: 'active'
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setNewFlavor('');
  };

  const handleAddFlavor = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (newFlavor.trim()) {
      const currentFlavors = formData.flavor ? formData.flavor.split(',').map(f => f.trim()).filter(Boolean) : [];
      if (!currentFlavors.includes(newFlavor.trim())) {
        const updatedFlavors = [...currentFlavors, newFlavor.trim()].join(', ');
        setFormData({ ...formData, flavor: updatedFlavors });
      }
      setNewFlavor('');
    }
  };

  const handleRemoveFlavor = (flavorToRemove: string) => {
    const currentFlavors = formData.flavor.split(',').map(f => f.trim()).filter(Boolean);
    const updatedFlavors = currentFlavors.filter(f => f !== flavorToRemove).join(', ');
    setFormData({ ...formData, flavor: updatedFlavors });
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Relatório de Estoque - LIFE PODS', 14, 15);
    
    const tableData = products.map(p => [
      p.name,
      p.category,
      `R$ ${p.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      p.stock,
      p.status === 'active' ? 'Ativo' : 'Inativo'
    ]);

    const totalEstoque = products.reduce((acc, curr) => acc + (curr.price * curr.stock), 0);

    autoTable(doc, {
      startY: 20,
      head: [['Nome', 'Categoria', 'Preço', 'Estoque', 'Status']],
      body: tableData,
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.text(`VALOR TOTAL EM ESTOQUE: R$ ${totalEstoque.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 14, finalY);

    doc.save('relatorio-vendas-lifepods.pdf');
  };

  if (loading) return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: products.length,
    active: products.filter(p => p.status === 'active').length,
    outOfStock: products.filter(p => p.stock <= 0).length,
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col lg:flex-row">
      <Toaster position="bottom-right" theme="dark" />
      
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#0d0d0d] border-b border-white/5 p-4 flex items-center justify-between sticky top-0 z-[50]">
        <div className="flex items-center gap-3">
          <img 
            src="https://i.postimg.cc/fbbCXVfY/Whats-App-Image-2026-04-29-at-14-19-01.jpg" 
            alt="Logo" 
            className="w-6 h-6 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
          <span className="text-sm font-orbitron font-black tracking-widest text-white">ADMIN</span>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 text-white bg-white/5 rounded-lg"
        >
          {isSidebarOpen ? <X size={20} /> : <LayoutDashboard size={20} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`w-64 bg-[#0d0d0d] border-r border-white/5 flex flex-col fixed lg:sticky top-0 h-full z-40 transition-transform duration-300 lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-8 flex items-center gap-3">
          <img 
            src="https://i.postimg.cc/fbbCXVfY/Whats-App-Image-2026-04-29-at-14-19-01.jpg" 
            alt="Logo" 
            className="w-8 h-8 rounded-full object-cover border border-purple-500/30 neon-glow-purple"
            referrerPolicy="no-referrer"
          />
          <span className="text-xl font-orbitron font-black tracking-widest text-white">ADMIN</span>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          <button 
            onClick={() => setView('dashboard')}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${view === 'dashboard' ? 'bg-purple-600 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
          >
            <LayoutDashboard size={20} />
            <span className="font-orbitron text-[10px] tracking-[0.2em] font-bold uppercase">Início</span>
          </button>
          <button 
            onClick={() => setView('products')}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${view === 'products' ? 'bg-purple-600 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
          >
            <Package size={20} />
            <span className="font-orbitron text-[10px] tracking-[0.2em] font-bold uppercase">Produtos</span>
          </button>

          <button 
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-white/40 hover:text-white hover:bg-white/5 transition-all"
          >
            <X size={20} />
            <span className="font-orbitron text-[10px] tracking-[0.2em] font-bold uppercase">Sair do Painel</span>
          </button>
          
          <div className="pt-6 pb-2 px-6 opacity-30 text-[8px] font-orbitron tracking-widest uppercase">Exportação</div>
          <button 
            onClick={exportPDF}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-white/40 hover:text-white hover:bg-white/5 transition-all"
          >
            <FileDown size={20} />
            <span className="font-orbitron text-[10px] tracking-[0.2em] font-bold uppercase">Exportar PDF</span>
          </button>
        </nav>

        <div className="p-8 border-t border-white/5">
          <div className="flex items-center gap-3 mb-6 px-2">
            <div className="w-10 h-10 rounded-full bg-purple-600/20 flex items-center justify-center border border-purple-500/30 overflow-hidden text-purple-400 font-bold uppercase italic">
              {user?.photoURL ? <img src={user.photoURL} alt="User" /> : user?.email?.[0]}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold truncate text-white">{user?.email}</p>
              <p className="text-[9px] text-purple-500/60 uppercase tracking-widest font-black italic">Gerente Sênior</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-red-500 bg-red-500/5 hover:bg-red-500/10 transition-all font-orbitron text-[10px] tracking-[0.2em] font-bold uppercase border border-red-500/10"
          >
            <LogOut size={20} />
            SAIR
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full p-4 md:p-12 transition-all">
        <AnimatePresence mode="wait">
          {view === 'dashboard' ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-8 md:mb-12">
                <div>
                  <h2 className="text-2xl md:text-4xl font-orbitron font-black tracking-tighter mb-1 md:mb-2 uppercase italic">PAINEL DE CONTROLE</h2>
                  <p className="text-white/30 font-orbitron text-[8px] md:text-[10px] tracking-[0.4em] uppercase">Life Pods Control Center v2.0</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-8 mb-8 md:mb-12">
                <div className="glass-card p-6 md:p-10 rounded-3xl md:rounded-[2rem] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 md:p-8 opacity-5 group-hover:scale-110 transition-transform">
                    <Box size={40} className="md:w-[60px] md:h-[60px]" />
                  </div>
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-purple-600/10 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 text-purple-500 border border-purple-500/20">
                    <TrendingUp size={20} className="md:w-6 md:h-6" />
                  </div>
                  <p className="text-[9px] md:text-[10px] font-orbitron tracking-[0.4em] font-bold text-white/30 uppercase mb-1 md:mb-2">Total de Produtos</p>
                  <p className="text-3xl md:text-5xl font-orbitron font-black text-white italic">{stats.total}</p>
                </div>

                <div className="glass-card p-6 md:p-10 rounded-3xl md:rounded-[2rem] relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-4 md:p-8 opacity-5 group-hover:scale-110 transition-transform">
                    <CheckCircle2 size={40} className="md:w-[60px] md:h-[60px]" />
                  </div>
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-green-500/10 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 text-green-500 border border-green-500/20">
                    <Eye size={20} className="md:w-6 md:h-6" />
                  </div>
                  <p className="text-[9px] md:text-[10px] font-orbitron tracking-[0.4em] font-bold text-white/30 uppercase mb-1 md:mb-2 text-green-500/60">Ativos</p>
                  <p className="text-3xl md:text-5xl font-orbitron font-black text-white italic">{stats.active}</p>
                </div>

                <div className="glass-card p-6 md:p-10 rounded-3xl md:rounded-[2rem] relative overflow-hidden group border-red-500/10">
                   <div className="absolute top-0 right-0 p-4 md:p-8 opacity-5 group-hover:scale-110 transition-transform">
                    <AlertCircle size={40} className="md:w-[60px] md:h-[60px]" />
                  </div>
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-red-500/10 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 text-red-500 border border-red-500/20">
                    <Zap size={20} className="md:w-6 md:h-6" />
                  </div>
                  <p className="text-[9px] md:text-[10px] font-orbitron tracking-[0.3em] font-bold text-red-500/30 uppercase mb-1 md:mb-2">Sem Estoque</p>
                  <p className="text-3xl md:text-5xl font-orbitron font-black text-red-500 italic">{stats.outOfStock}</p>
                </div>
              </div>

              <div className="glass-card rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 border border-white/5 relative overflow-hidden">
                <div className="flex items-center justify-between mb-8 md:mb-10">
                  <div>
                    <h3 className="text-xl md:text-2xl font-orbitron font-black uppercase tracking-tighter italic">Resumo do Inventário</h3>
                    <p className="text-white/20 text-[8px] md:text-[9px] font-orbitron tracking-[0.4em] mt-1 uppercase">Monitoramento em tempo real</p>
                  </div>
                  <button onClick={() => setView('products')} className="text-[9px] md:text-[10px] font-bold font-orbitron text-purple-500 tracking-widest hover:underline uppercase">Ver Todos</button>
                </div>
                <div className="space-y-4 md:space-y-6">
                  {products.slice(0, 5).map(p => (
                    <div key={p.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 md:p-6 bg-white/[0.02] border border-white/5 rounded-2xl md:rounded-3xl group hover:border-purple-500/30 transition-all duration-300 gap-4">
                      <div className="flex items-center gap-4 md:gap-6">
                        <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl overflow-hidden border border-white/10 shrink-0">
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="text-[8px] md:text-[9px] text-purple-500 font-black uppercase tracking-[0.3em] mb-1 italic font-orbitron">{p.category}</p>
                          <h4 className="font-bold text-sm md:text-lg tracking-tight uppercase group-hover:text-purple-400 transition-colors line-clamp-1">{p.name}</h4>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-6 md:gap-10 border-t border-white/5 sm:border-none pt-4 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <p className="text-[8px] md:text-[9px] text-white/20 font-orbitron font-bold uppercase tracking-widest mb-1">Preço</p>
                          <p className="font-black text-sm md:text-xl font-orbitron italic">R$ {p.price.toFixed(2)}</p>
                        </div>
                        <div className="text-right w-16 md:w-24">
                          <p className="text-[8px] md:text-[9px] text-white/20 font-orbitron font-bold uppercase tracking-widest mb-1">Estoque</p>
                          <p className={`font-black text-sm md:text-xl font-orbitron italic ${p.stock < 5 ? 'text-red-500' : 'text-white'}`}>{p.stock}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="products"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-12">
                <div>
                  <h2 className="text-2xl md:text-4xl font-orbitron font-black tracking-tighter mb-1 md:mb-2 uppercase italic">CATÁLOGO DE PRODUTOS</h2>
                  <p className="text-white/40 uppercase font-orbitron text-[8px] md:text-[9px] tracking-[0.4em]">Base de Ativos Life Pods</p>
                </div>
                <button 
                  onClick={() => openModal()}
                  className="w-full md:w-auto bg-purple-600 hover:bg-purple-700 text-white px-6 md:px-8 py-4 md:py-5 rounded-xl md:rounded-2xl font-orbitron font-black text-[10px] md:text-xs tracking-widest transition-all flex items-center justify-center gap-2 md:gap-3 shadow-[0_0_20px_rgba(168,85,247,0.3)] active:scale-95 uppercase italic"
                >
                  <Plus size={18} />
                  Novo Produto
                </button>
              </div>

              <div className="mb-8 md:mb-10 relative">
                <Search className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-white/20" size={20} />
                <input 
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="BUSCAR NO INVENTÁRIO..."
                  className="w-full bg-white/5 border border-white/5 rounded-2xl md:rounded-3xl py-4 md:py-6 pl-12 md:pl-16 pr-6 text-sm font-semibold focus:outline-none focus:border-purple-500/50 transition-all font-orbitron tracking-widest placeholder:text-white/10"
                />
              </div>

              <div className="glass-card rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden border border-white/5">
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[800px]">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/5 text-[10px] font-orbitron font-black tracking-[0.3em] uppercase text-white/30">
                        <th className="px-6 md:px-10 py-6 md:py-8">Produto</th>
                        <th className="px-6 md:px-10 py-6 md:py-8">Categoria</th>
                        <th className="px-6 md:px-10 py-6 md:py-8 text-center">Unidades</th>
                        <th className="px-6 md:px-10 py-6 md:py-8 text-center">Valor</th>
                        <th className="px-6 md:px-10 py-6 md:py-8 text-center">Status</th>
                        <th className="px-6 md:px-10 py-6 md:py-8 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredProducts.map(p => (
                        <tr key={p.id} className="group hover:bg-white/[0.02] transition-colors duration-300">
                          <td className="px-6 md:px-10 py-6 md:py-8">
                            <div className="flex items-center gap-4 md:gap-6">
                              <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl overflow-hidden border border-white/10 shrink-0">
                                 <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                              </div>
                              <div className="max-w-[150px] md:max-w-none">
                                <p className="font-black text-sm md:text-lg italic uppercase tracking-tight mb-1 truncate">{p.name}</p>
                                <p className="text-[8px] md:text-[10px] text-white/30 font-orbitron font-bold uppercase tracking-widest truncate">{p.flavor || 'Sem Sabor'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 md:px-10 py-6 md:py-8">
                            <span className="text-[8px] md:text-[9px] font-orbitron tracking-[0.2em] bg-purple-600/10 px-3 py-1 rounded-lg font-black text-purple-400 border border-purple-500/20 uppercase italic whitespace-nowrap">{p.category}</span>
                          </td>
                          <td className="px-6 md:px-10 py-6 md:py-8 text-center font-black text-sm md:text-xl font-orbitron italic">{p.stock}</td>
                          <td className="px-6 md:px-10 py-6 md:py-8 text-center font-black text-sm md:text-xl text-purple-500 font-orbitron italic whitespace-nowrap">R$ {p.price.toFixed(2)}</td>
                          <td className="px-6 md:px-10 py-6 md:py-8 text-center">
                            <button 
                              onClick={() => toggleStatus(p)}
                              className={`inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full font-orbitron text-[8px] md:text-[9px] font-black tracking-widest uppercase transition-all duration-300 ${p.status === 'active' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}
                            >
                              {p.status === 'active' ? <Eye size={12} /> : <EyeOff size={12} />}
                              <span className="hidden md:inline">{p.status === 'active' ? 'Ativo' : 'Pausado'}</span>
                            </button>
                          </td>
                          <td className="px-6 md:px-10 py-6 md:py-8 text-right">
                            <div className="flex justify-end gap-2 md:gap-3">
                              <button onClick={() => openModal(p)} className="p-2 md:p-3 bg-white/5 hover:bg-purple-600 rounded-lg md:rounded-xl transition-all shadow-lg hover:shadow-purple-900/40"><Edit3 size={16} /></button>
                              <button onClick={() => handleDelete(p.id)} className="p-2 md:p-3 bg-white/5 hover:bg-red-600 rounded-lg md:rounded-xl transition-all shadow-lg hover:shadow-red-900/40"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal / Form */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-card max-w-5xl w-full rounded-3xl md:rounded-[4rem] relative z-10 border border-white/5 overflow-hidden flex flex-col max-h-[95vh] md:max-h-[90vh]"
            >
              <div className="p-6 md:p-10 border-b border-white/5 flex justify-between items-center bg-[#0d0d0d]">
                <div>
                  <h3 className="text-xl md:text-3xl font-orbitron font-black tracking-tighter uppercase italic">{editingProduct ? 'Editar Produto' : 'Cadastrar novo produto'}</h3>
                  <p className="text-white/30 font-orbitron text-[8px] md:text-[9px] tracking-[0.4em] uppercase mt-1 md:mt-2">Módulo de Registro de Ativos</p>
                </div>
                <button onClick={closeModal} className="w-10 h-10 md:w-12 md:h-12 bg-white/5 hover:bg-white hover:text-black rounded-xl md:rounded-2xl flex items-center justify-center transition-all active:scale-90"><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 md:p-12 custom-scrollbar bg-[#0d0d0d]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
                  <div className="space-y-6 md:space-y-8">
                    <div className="space-y-2 md:space-y-3">
                      <label className="font-orbitron font-black text-[9px] md:text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Nome do Produto</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        required
                        className="w-full bg-white/[0.03] border border-white/5 rounded-xl md:rounded-2xl py-4 md:py-5 px-6 focus:border-purple-500/50 outline-none transition-all font-orbitron font-bold italic text-sm md:text-base" 
                        placeholder="Ex: Life Pod XR-5000"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 md:gap-6">
                      <div className="space-y-2 md:space-y-3">
                        <label className="font-orbitron font-black text-[9px] md:text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Preço (R$)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={formData.price}
                          onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                          required
                          className="w-full bg-white/[0.03] border border-white/5 rounded-xl md:rounded-2xl py-4 md:py-5 px-6 focus:border-purple-500/50 outline-none transition-all font-orbitron font-black italic text-sm md:text-base" 
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2 md:space-y-3">
                        <label className="font-orbitron font-black text-[9px] md:text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Estoque</label>
                        <input 
                          type="number" 
                          value={formData.stock}
                          onChange={e => setFormData({...formData, stock: Number(e.target.value)})}
                          required
                          className="w-full bg-white/[0.03] border border-white/5 rounded-xl md:rounded-2xl py-4 md:py-5 px-6 focus:border-purple-500/50 outline-none transition-all font-orbitron font-black italic text-sm md:text-base" 
                          placeholder="0"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 md:space-y-3">
                      <label className="font-orbitron font-black text-[9px] md:text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Categoria</label>
                      <select 
                        value={formData.category}
                        onChange={e => setFormData({...formData, category: e.target.value})}
                        className="w-full bg-white/[0.03] border border-white/5 rounded-xl md:rounded-2xl py-4 md:py-5 px-6 focus:border-purple-500/50 outline-none transition-all appearance-none font-orbitron font-bold italic text-purple-400 text-sm md:text-base"
                      >
                        <option value="Todos">Todos (Padrão)</option>
                        <option value="Pod Descartável">Pod Descartável</option>
                        <option value="Pod Recarregável">Pod Recarregável</option>
                        <option value="E-Liquid / Juice">E-Liquid / Juice</option>
                        <option value="Mods / Kits">Mods / Kits</option>
                        <option value="Acessórios">Acessórios</option>
                      </select>
                    </div>

                    <div className="space-y-4">
                      <label className="font-orbitron font-black text-[9px] md:text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2 block">Gerenciar Sabores</label>
                      <div className="flex gap-3">
                        <input 
                          type="text" 
                          value={newFlavor}
                          onChange={e => setNewFlavor(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddFlavor())}
                          className="flex-1 bg-white/[0.03] border border-white/5 rounded-xl md:rounded-2xl py-4 px-6 focus:border-purple-500/50 outline-none transition-all font-orbitron font-bold italic text-sm" 
                          placeholder="Digite um sabor..."
                        />
                        <button 
                          type="button"
                          onClick={() => handleAddFlavor()}
                          className="px-6 bg-purple-600 hover:bg-purple-700 text-white rounded-xl md:rounded-2xl font-orbitron font-black text-[10px] uppercase italic transition-all active:scale-95 flex items-center justify-center"
                        >
                          <Plus size={18} />
                        </button>
                      </div>

                      {formData.flavor && (
                        <div className="flex flex-wrap gap-2 p-4 bg-white/[0.02] border border-white/5 rounded-2xl min-h-[60px]">
                          {formData.flavor.split(',').map(f => f.trim()).filter(Boolean).map((f, i) => (
                            <div key={i} className="flex items-center gap-2 bg-purple-600/20 text-purple-400 px-3 py-2 rounded-lg border border-purple-500/20 font-orbitron text-[9px] font-bold tracking-widest uppercase italic group">
                              {f}
                              <button 
                                type="button"
                                onClick={() => handleRemoveFlavor(f)}
                                className="hover:text-red-400 transition-colors"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-6 md:space-y-8">
                    <div className="space-y-2 md:space-y-3">
                      <label className="font-orbitron font-black text-[9px] md:text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">URL da Imagem</label>
                      <input 
                        type="text" 
                        value={formData.imageUrl}
                        onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                        required
                        className="w-full bg-white/[0.03] border border-white/5 rounded-xl md:rounded-2xl py-4 md:py-5 px-6 focus:border-purple-500/50 outline-none transition-all font-bold italic text-sm md:text-base mb-2" 
                        placeholder="https://..."
                      />
                      <div className="aspect-video md:aspect-square bg-black border border-white/5 rounded-2xl md:rounded-[2.5rem] flex items-center justify-center relative overflow-hidden group/img">
                        {formData.imageUrl ? (
                          <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        ) : (
                          <div className="text-center text-white/5 flex flex-col items-center gap-2">
                            <Upload className="w-8 h-8 md:w-16 md:h-16 opacity-10" />
                            <p className="text-[5px] md:text-[8px] font-orbitron font-black tracking-widest uppercase border-t border-white/5 pt-2 md:pt-4">Sem Imagem</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 md:space-y-3">
                      <label className="font-orbitron font-black text-[9px] md:text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Descrição</label>
                      <textarea 
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                        required
                        className="w-full bg-white/[0.03] border border-white/5 rounded-xl md:rounded-2xl py-4 md:py-6 px-6 md:px-8 focus:border-purple-500/50 outline-none transition-all min-h-[100px] md:min-h-[140px] resize-none font-medium italic text-white/70 text-sm" 
                        placeholder="Especificações..."
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 md:mt-16 flex flex-col md:flex-row gap-4 md:gap-6">
                  <button 
                    type="submit" 
                    disabled={isSaving}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white py-5 md:py-6 rounded-2xl md:rounded-3xl font-orbitron font-black text-[10px] md:text-xs tracking-widest transition-all shadow-[0_0_30px_rgba(168,85,247,0.3)] uppercase italic"
                  >
                    {isSaving ? 'Sincronizando...' : 'Confirmar Ativo e Sincronizar'}
                  </button>
                  <button 
                    type="button"
                    onClick={closeModal}
                    className="px-8 md:px-12 py-5 md:py-6 border border-white/10 hover:bg-white/5 rounded-2xl md:rounded-3xl font-orbitron font-bold text-xs tracking-widest transition-all uppercase italic"
                  >
                    Abortar
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
