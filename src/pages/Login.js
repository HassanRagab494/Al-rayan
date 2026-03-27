import React, { useState } from 'react';
import { auth } from '../firebase'; 
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Library, AlertCircle, Loader2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/Dashboard'); 
    } catch (error) {
      setError("عذراً، البريد الإلكتروني أو كلمة المرور غير صحيحة");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] relative overflow-hidden font-sans" dir="rtl">
      
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600 rounded-full blur-[120px] opacity-20 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-600 rounded-full blur-[120px] opacity-20"></div>

      <div className="relative z-10 w-full max-w-md p-2">
        <div className="bg-white/95 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden transition-all hover:shadow-blue-500/10">
          
          <div className="bg-blue-900 p-5 text-center relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <Library size={120} />
             </div>
             
             <div className="relative z-10">
                <div className="bg-yellow-400 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg rotate-3">
                   <Library size={32} className="text-blue-900" />
                </div>
                <h1 className="font-ruqaa text-5xl text-yellow-400 mb-2 drop-shadow-md">
                   مكتبة الريان
                </h1>
                <p className="text-blue-200 text-xs font-bold tracking-[0.2em] uppercase opacity-70">
                   نظام الإدارة الرقمي الذكي
                </p>
             </div>
          </div>

          <form onSubmit={handleLogin} className="p-4 space-y-6">
            
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold flex items-center gap-3 border border-red-100 animate-in fade-in zoom-in-95">
                <AlertCircle size={18} /> {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="group">
                <label className="block text-[10px] font-black text-gray-400 mr-2 uppercase mb-1 transition-colors group-focus-within:text-blue-600">
                   البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                  <input 
                    type="email" 
                    placeholder="example@rayan.com" 
                    className="w-full pr-12 pl-4 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 shadow-inner transition-all text-sm font-bold text-gray-700"
                    onChange={(e) => setEmail(e.target.value)} 
                    required
                  />
                </div>
              </div>

              <div className="group">
                <label className="block text-[10px] font-black text-gray-400 mr-2 uppercase mb-1 transition-colors group-focus-within:text-blue-600">
                   كلمة المرور
                </label>
                <div className="relative">
                  <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    className="w-full pr-12 pl-4 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 shadow-inner transition-all text-sm font-bold text-gray-700"
                    onChange={(e) => setPassword(e.target.value)} 
                    required
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-blue-900/20 hover:bg-blue-800 hover:-translate-y-1 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:bg-gray-400"
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <LogIn size={22} />
                  <span>دخول للنظام</span>
                </>
              )}
            </button>

            <div className="pt-4 text-center">
              <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">
                 جميع الحقوق محفوظة لمكتبة الريان © {new Date().getFullYear()}
              </p>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&display=swap');
        .font-ruqaa { font-family: 'Aref Ruqaa', serif; }
      `}</style>
    </div>
  );
};

export default Login;