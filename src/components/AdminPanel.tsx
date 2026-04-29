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

export default function AdminPanel() {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [view, setView] = useState<'dashboard' | 'products'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    description: '',
    category: 'Disposable Pod',
    flavor: '',
    imageUrl: '',
    stock: 0,
    status: 'active' as 'active' | 'inactive'
  });

  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && user.email) {
        const adminDoc = await getDoc(doc(db, 'administradores', user.email));
        if (adminDoc.exists()) {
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
      });
      return () => unsubscribe();
    }
  }, [isAdmin]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin/login');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        updatedAt: serverTimestamp()
      };

      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), data);
      } else {
        await addDoc(collection(db, 'products'), {
          ...data,
          createdAt: serverTimestamp()
        });
      }
      closeModal();
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar produto.');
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
        category: 'Disposable Pod',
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

    autoTable(doc, {
      startY: 20,
      head: [['Nome', 'Categoria', 'Preço', 'Estoque', 'Status']],
      body: tableData,
    });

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
    <div className="min-h-screen bg-[#0A0A0A] text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0d0d0d] border-r border-white/5 flex flex-col fixed h-full z-40">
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
      <main className="flex-1 ml-64 p-12">
        <AnimatePresence mode="wait">
          {view === 'dashboard' ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-4xl font-orbitron font-black tracking-tighter mb-2 uppercase italic">PAINEL DE CONTROLE</h2>
                  <p className="text-white/30 font-orbitron text-[10px] tracking-[0.4em] uppercase">Life Pods Control Center v2.0</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <div className="glass-card p-10 rounded-[2rem] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                    <Box size={60} />
                  </div>
                  <div className="w-12 h-12 bg-purple-600/10 rounded-2xl flex items-center justify-center mb-6 text-purple-500 border border-purple-500/20">
                    <TrendingUp size={24} />
                  </div>
                  <p className="text-[10px] font-orbitron tracking-[0.4em] font-bold text-white/30 uppercase mb-2">Total de Produtos</p>
                  <p className="text-5xl font-orbitron font-black text-white italic">{stats.total}</p>
                </div>

                <div className="glass-card p-10 rounded-[2rem] relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                    <CheckCircle2 size={60} />
                  </div>
                  <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center mb-6 text-green-500 border border-green-500/20">
                    <Eye size={24} />
                  </div>
                  <p className="text-[10px] font-orbitron tracking-[0.4em] font-bold text-white/30 uppercase mb-2">Produtos Ativos</p>
                  <p className="text-5xl font-orbitron font-black text-white italic">{stats.active}</p>
                </div>

                <div className="glass-card p-10 rounded-[2rem] relative overflow-hidden group border-red-500/10">
                   <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                    <AlertCircle size={60} />
                  </div>
                  <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center mb-6 text-red-500 border border-red-500/20">
                    <Zap size={24} />
                  </div>
                  <p className="text-[10px] font-orbitron tracking-[0.3em] font-bold text-red-500/30 uppercase mb-2">Sem Estoque</p>
                  <p className="text-5xl font-orbitron font-black text-red-500 italic">{stats.outOfStock}</p>
                </div>
              </div>

              <div className="glass-card rounded-[2.5rem] p-10 border border-white/5 relative overflow-hidden">
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h3 className="text-2xl font-orbitron font-black uppercase tracking-tighter italic">Resumo do Inventário</h3>
                    <p className="text-white/20 text-[9px] font-orbitron tracking-[0.4em] mt-1 uppercase">Monitoramento em tempo real</p>
                  </div>
                  <button onClick={() => setView('products')} className="text-[10px] font-bold font-orbitron text-purple-500 tracking-widest hover:underline uppercase">Ver Todos</button>
                </div>
                <div className="space-y-6">
                  {products.slice(0, 5).map(p => (
                    <div key={p.id} className="flex items-center justify-between p-6 bg-white/[0.02] border border-white/5 rounded-3xl group hover:border-purple-500/30 transition-all duration-300">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/10 shrink-0">
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="text-[9px] text-purple-500 font-black uppercase tracking-[0.3em] mb-1 italic font-orbitron">{p.category}</p>
                          <h4 className="font-bold text-lg tracking-tight uppercase group-hover:text-purple-400 transition-colors">{p.name}</h4>
                        </div>
                      </div>
                      <div className="flex items-center gap-10">
                        <div className="text-right">
                          <p className="text-[9px] text-white/20 font-orbitron font-bold uppercase tracking-widest mb-1">Preço</p>
                          <p className="font-black text-xl font-orbitron italic">R$ {p.price.toFixed(2)}</p>
                        </div>
                        <div className="text-right w-24">
                          <p className="text-[9px] text-white/20 font-orbitron font-bold uppercase tracking-widest mb-1">Estoque</p>
                          <p className={`font-black text-xl font-orbitron italic ${p.stock < 5 ? 'text-red-500' : 'text-white'}`}>{p.stock}</p>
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
              <div className="flex items-end justify-between mb-12">
                <div>
                  <h2 className="text-4xl font-orbitron font-black tracking-tighter mb-2 uppercase italic">CATÁLOGO DE PRODUTOS</h2>
                  <p className="text-white/40 uppercase font-orbitron text-[9px] tracking-[0.4em]">Base de Ativos Life Pods</p>
                </div>
                <button 
                  onClick={() => openModal()}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-5 rounded-2xl font-orbitron font-black text-xs tracking-widest transition-all flex items-center gap-3 shadow-[0_0_20px_rgba(168,85,247,0.3)] active:scale-95 uppercase italic"
                >
                  <Plus size={20} />
                  Novo Produto
                </button>
              </div>

              <div className="mb-10 relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20" size={24} />
                <input 
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="BUSCAR NO INVENTÁRIO POR NOME OU CATEGORIA..."
                  className="w-full bg-white/5 border border-white/5 rounded-3xl py-6 px-16 text-sm font-semibold focus:outline-none focus:border-purple-500/50 transition-all font-orbitron tracking-widest placeholder:text-white/10"
                />
              </div>

              <div className="glass-card rounded-[2.5rem] overflow-hidden border border-white/5">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/5 text-[10px] font-orbitron font-black tracking-[0.3em] uppercase text-white/30">
                      <th className="px-10 py-8">Produto</th>
                      <th className="px-10 py-8">Categoria</th>
                      <th className="px-10 py-8 text-center">Unidades</th>
                      <th className="px-10 py-8 text-center">Valor</th>
                      <th className="px-10 py-8 text-center">Status</th>
                      <th className="px-10 py-8 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredProducts.map(p => (
                      <tr key={p.id} className="group hover:bg-white/[0.02] transition-colors duration-300">
                        <td className="px-10 py-8">
                          <div className="flex items-center gap-6">
                            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/10 shrink-0">
                               <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <p className="font-black text-lg italic uppercase tracking-tight mb-1">{p.name}</p>
                              <p className="text-[10px] text-white/30 font-orbitron font-bold uppercase tracking-widest">{p.flavor || 'Sem Sabor Específico'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-10 py-8">
                          <span className="text-[9px] font-orbitron tracking-[0.2em] bg-purple-600/10 px-3 py-1.5 rounded-lg font-black text-purple-400 border border-purple-500/20 uppercase italic">{p.category}</span>
                        </td>
                        <td className="px-10 py-8 text-center font-black text-xl font-orbitron italic">{p.stock}</td>
                        <td className="px-10 py-8 text-center font-black text-xl text-purple-500 font-orbitron italic">R$ {p.price.toFixed(2)}</td>
                        <td className="px-10 py-8 text-center">
                          <button 
                            onClick={() => toggleStatus(p)}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-orbitron text-[9px] font-black tracking-widest uppercase transition-all duration-300 ${p.status === 'active' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}
                          >
                            {p.status === 'active' ? <Eye size={12} /> : <EyeOff size={12} />}
                            {p.status === 'active' ? 'Ativo' : 'Pausado'}
                          </button>
                        </td>
                        <td className="px-10 py-8 text-right">
                          <div className="flex justify-end gap-3 translate-x-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                            <button onClick={() => openModal(p)} className="p-3 bg-white/5 hover:bg-purple-600 rounded-xl transition-all shadow-lg hover:shadow-purple-900/40"><Edit3 size={18} /></button>
                            <button onClick={() => handleDelete(p.id)} className="p-3 bg-white/5 hover:bg-red-600 rounded-xl transition-all shadow-lg hover:shadow-red-900/40"><Trash2 size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
              className="glass-card max-w-5xl w-full rounded-[4rem] relative z-10 border border-white/5 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-10 border-b border-white/5 flex justify-between items-center bg-[#0d0d0d]">
                <div>
                  <h3 className="text-3xl font-orbitron font-black tracking-tighter uppercase italic">{editingProduct ? 'Editar Produto' : 'Cadastrar novo produto'}</h3>
                  <p className="text-white/30 font-orbitron text-[9px] tracking-[0.4em] uppercase mt-2">Módulo de Registro de Ativos</p>
                </div>
                <button onClick={closeModal} className="w-12 h-12 bg-white/5 hover:bg-white hover:text-black rounded-2xl flex items-center justify-center transition-all active:scale-90"><X /></button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-12 custom-scrollbar bg-[#0d0d0d]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="font-orbitron font-black text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Nome do Produto</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        required
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-5 px-6 focus:border-purple-500/50 outline-none transition-all font-orbitron font-bold italic" 
                        placeholder="Ex: Life Pod XR-5000"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="font-orbitron font-black text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Preço (R$)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={formData.price}
                          onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                          required
                          className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-5 px-6 focus:border-purple-500/50 outline-none transition-all font-orbitron font-black italic" 
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-orbitron font-black text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Qtd em Estoque</label>
                        <input 
                          type="number" 
                          value={formData.stock}
                          onChange={e => setFormData({...formData, stock: Number(e.target.value)})}
                          required
                          className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-5 px-6 focus:border-purple-500/50 outline-none transition-all font-orbitron font-black italic" 
                          placeholder="0"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="font-orbitron font-black text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Categoria</label>
                      <select 
                        value={formData.category}
                        onChange={e => setFormData({...formData, category: e.target.value})}
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-5 px-6 focus:border-purple-500/50 outline-none transition-all appearance-none font-orbitron font-bold italic text-purple-400"
                      >
                        <option value="Disposable Pod">Disposable Pod</option>
                        <option value="Refillable Pod">Refillable Pod</option>
                        <option value="E-Liquid">E-Liquid</option>
                        <option value="Vape Kit">Vape Kit</option>
                        <option value="Accessory">Accessory</option>
                      </select>
                    </div>

                    <div className="space-y-3">
                      <label className="font-orbitron font-black text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Sabor / Aroma</label>
                      <input 
                        type="text" 
                        value={formData.flavor}
                        onChange={e => setFormData({...formData, flavor: e.target.value})}
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-5 px-6 focus:border-purple-500/50 outline-none transition-all font-orbitron font-bold italic" 
                        placeholder="Ex: Grape Ice"
                      />
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="font-orbitron font-black text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">URL da Imagem</label>
                      <input 
                        type="text" 
                        value={formData.imageUrl}
                        onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                        required
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-5 px-6 focus:border-purple-500/50 outline-none transition-all font-bold italic mb-4" 
                        placeholder="https://..."
                      />
                      <div className="aspect-square bg-black border border-white/5 rounded-[2.5rem] flex items-center justify-center relative overflow-hidden group/img">
                        {formData.imageUrl ? (
                          <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        ) : (
                          <div className="text-center text-white/5 flex flex-col items-center gap-4">
                            <Upload className="w-16 h-16 opacity-10" />
                            <p className="text-[5px] font-orbitron font-black tracking-widest uppercase border-t border-white/5 pt-4">Nenhum Visual Carregado</p>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity" />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="font-orbitron font-black text-[10px] tracking-[0.3em] uppercase text-white/20 ml-2">Descrição Técnica</label>
                      <textarea 
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                        required
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-6 px-8 focus:border-purple-500/50 outline-none transition-all min-h-[140px] resize-none font-medium italic text-white/70" 
                        placeholder="Entre com as especificações técnicas..."
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-16 flex gap-6">
                  <button 
                    type="submit" 
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-6 rounded-3xl font-orbitron font-black text-xs tracking-widest transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_30px_rgba(168,85,247,0.3)] uppercase italic"
                  >
                    Confirmar Ativo e Sincronizar
                  </button>
                  <button 
                    type="button"
                    onClick={closeModal}
                    className="px-12 border border-white/10 hover:bg-white/5 rounded-3xl font-orbitron font-bold text-xs tracking-widest transition-all uppercase italic"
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
