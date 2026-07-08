import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { motion } from 'motion/react';
import { Zap, LogIn, Mail, Lock, ShieldAlert } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const checkAdminStatus = async (userEmail: string) => {
    try {
      const normalizedEmail = userEmail.trim().toLowerCase();
      const adminDocRef = doc(db, 'administradores', normalizedEmail);
      const adminDoc = await getDoc(adminDocRef);
      
      const isHardcodedAdmin = [
        'marthielonascimento@gmail.com',
        'luiz.uehara1@gmail.com'
      ].includes(normalizedEmail);

      if (adminDoc.exists()) {
        navigate('/admin');
      } else if (isHardcodedAdmin) {
        // Automatically provision their document in Firestore if it doesn't exist
        try {
          const { setDoc } = await import('firebase/firestore');
          await setDoc(adminDocRef, {
            email: normalizedEmail,
            role: 'Gerente Sênior',
            createdAt: new Date().toISOString()
          });
        } catch (provisionErr) {
          console.error("Error auto-provisioning admin doc (rules might not be updated yet):", provisionErr);
        }
        navigate('/admin');
      } else {
        console.warn(`Tentativa de acesso negada para: ${userEmail}`);
        await auth.signOut();
        setError(`Acesso Negado: O e-mail ${userEmail} não está autorizado como administrador.`);
      }
    } catch (err: any) {
      console.error("Login verification error:", err);
      setError(`Erro ao verificar permissões: ${err.message || 'Erro de conexão'}`);
      await auth.signOut();
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      if (result.user.email) {
        await checkAdminStatus(result.user.email);
      }
    } catch (err) {
      setError('Erro ao fazer login com Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result.user.email) {
        await checkAdminStatus(result.user.email);
      }
    } catch (err) {
      setError('E-mail ou senha incorretos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 blur-[150px] rounded-full" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card max-w-md w-full p-10 rounded-[2.5rem] relative z-10 border border-white/5"
      >
        <div className="flex flex-col items-center text-center mb-10">
          <img 
            src="https://i.postimg.cc/fbbCXVfY/Whats-App-Image-2026-04-29-at-14-19-01.jpg" 
            alt="Life Pods Logo" 
            className="w-20 h-20 rounded-full object-cover border-2 border-purple-500/30 shadow-[0_0_30px_rgba(168,85,247,0.4)] mb-6"
            referrerPolicy="no-referrer"
          />
          <h1 className="text-3xl font-orbitron font-black tracking-tighter mb-2 uppercase italic">Acesso Admin</h1>
          <p className="text-white/40 font-medium uppercase tracking-[0.2em] text-[10px]">Portal de Gestão Life Pods</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500 text-sm"
          >
            <ShieldAlert size={18} />
            {error}
          </motion.div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-orbitron font-bold tracking-widest text-white/30 uppercase ml-1">E-mail Corporativo</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 w-5 h-5" />
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-purple-500/50 focus:outline-none transition-colors font-semibold"
                placeholder="admin@lifepods.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-orbitron font-bold tracking-widest text-white/30 uppercase ml-1">Chave de Segurança</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 w-5 h-5" />
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-purple-500/50 focus:outline-none transition-colors font-semibold"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-orbitron font-black text-xs tracking-[0.2em] transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-4 shadow-[0_0_20px_rgba(168,85,247,0.3)] uppercase italic"
          >
            {loading ? 'AUTENTICANDO...' : 'AUTORIZAR ACESSO'}
          </button>
        </form>

        <div className="mt-8 flex items-center gap-4 text-white/10">
          <div className="h-[1px] bg-current flex-1" />
          <span className="text-[10px] font-orbitron">OU</span>
          <div className="h-[1px] bg-current flex-1" />
        </div>

        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full mt-8 border border-white/10 hover:bg-white hover:text-black py-4 rounded-2xl font-orbitron font-bold text-xs tracking-[0.2em] transition-all flex items-center justify-center gap-3 active:scale-[0.98] uppercase italic"
        >
          <LogIn size={18} />
          ENTRAR COM GOOGLE
        </button>
      </motion.div>
    </div>
  );
}
