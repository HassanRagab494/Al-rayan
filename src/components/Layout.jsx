import React from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { auth } from '../firebase';
import { LayoutDashboard, Package, ShoppingCart, UserPlus, LogOut, Library } from 'lucide-react';

const Layout = ({ userRole }) => { 
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    auth.signOut().then(() => navigate('/login', { replace: true }));
  };

  const menuItems = [
    { path: '/Dashboard', name: 'الرئيسية ', icon: <LayoutDashboard size={20} />, role: 'admin' },
    { path: '/Inventory', name: 'إدارة المخزن', icon: <Package size={20} />, role: 'admin' },
    { path: '/Sales', name: 'نقطة البيع ', icon: <ShoppingCart size={20} />, role: 'both' },
    { path: '/AddEmployee', name: 'إدارة الموظفين', icon: <UserPlus size={20} />, role: 'admin' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 text-right font-sans" dir="rtl">
      
      {/* القائمة الجانبية (Sidebar) */}
      <aside className="w-64 bg-blue-950 text-white flex flex-col shadow-2xl border-l border-white/5">
        
        {/* هيدر السيدبار - مكتبة الريان بخط الرقعة */}
        <div className="p-8 text-center border-b border-blue-800/40 bg-blue-900/20">
          <div className="flex flex-col items-center gap-3">
            {/* أيقونة ذهبية شيك */}
            <div className="bg-yellow-500/10 p-3 rounded-2xl border border-yellow-500/20 shadow-inner">
               <Library size={32} className="text-yellow-500" />
            </div>
            
            <h1 className="font-ruqaa text-4xl font-bold text-yellow-400 drop-shadow-[0_2px_8px_rgba(250,204,21,0.2)]">
              مكتبة الريان
            </h1>
            
            <span className="text-[10px] uppercase tracking-[0.2em] font-black text-blue-400/50">
              الإدارة الرقمية المتكاملة
            </span>
          </div>
        </div>
        
        <nav className="flex-1 mt-8 px-4 space-y-3 font-bold text-sm">
          {menuItems.map((item) => {
            if (item.role === 'admin' && userRole !== 'admin') return null;
            
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all duration-300 ${
                  isActive 
                  ? 'bg-yellow-500 text-blue-950 shadow-xl shadow-yellow-500/20 scale-105' 
                  : 'hover:bg-white/5 text-blue-100/70 hover:text-white'
                }`}
              >
                <div className={`${isActive ? 'text-blue-950' : 'text-yellow-500/70'}`}>
                   {item.icon}
                </div>
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blue-800/30">
          <button 
            onClick={handleLogout} 
            className="w-full flex items-center justify-center gap-3 p-3 bg-red-500/10 text-red-400 hover:bg-red-600 hover:text-white rounded-2xl transition-all font-black text-xs uppercase tracking-widest"
          >
            <LogOut size={18} /> <span>تسجيل خروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-20 bg-white/80 backdrop-blur-md shadow-sm flex items-center justify-between px-10 border-b border-gray-100 z-10">
          <div className="flex flex-col">
            <h2 className="font-black text-blue-950 text-lg tracking-tight">
              مرحباً بك في نظام الريان 👋
            </h2>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
               بصلاحية: {userRole === 'admin' ? 'مدير عام' : 'موظف كاشير'}
            </span>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="text-left">
                <p className="text-[10px] font-black text-blue-900 opacity-40 uppercase">المستخدم الحالي</p>
                <p className="text-xs font-bold text-gray-600">{auth.currentUser?.email}</p>
             </div>
             <div className="w-10 h-10 bg-blue-100 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-blue-900 font-black">
                {auth.currentUser?.email?.charAt(0).toUpperCase()}
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-[#F8FAFC]">
          <Outlet />
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&display=swap');
        .font-ruqaa { font-family: 'Aref Ruqaa', serif; }
      `}</style>
    </div>
  );
};

export default Layout;