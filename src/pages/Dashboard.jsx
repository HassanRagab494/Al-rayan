import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { 
  TrendingUp, 
  ShoppingBag, 
  AlertCircle, 
  ArrowUpRight, 
  Bell,
  X,
  Package,
  Coins
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [stats, setStats] = useState({ totalSales: 0, totalProfit: 0, inventoryValue: 0 });

  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("timestamp", "desc"), limit(10));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const items = [];
      let sales = 0;
      let profit = 0;
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        items.push({ ...data, id: doc.id });
        sales += Number(data.sellingPrice || 0);
        profit += (Number(data.sellingPrice || 0) - Number(data.purchasePrice || 0));
      });
      setTransactions(items);
      setStats(prev => ({ ...prev, totalSales: sales, totalProfit: profit }));
    });

    const qStock = query(collection(db, "products"));
    const unsubscribeStock = onSnapshot(qStock, (querySnapshot) => {
      const lowItems = [];
      let totalInvValue = 0;
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        totalInvValue += (Number(data.purchasePrice || 0) * Number(data.stock || 0));
        
        if (data.stock <= 2) {
          lowItems.push({ ...data, id: doc.id });
        }
      });
      setLowStockItems(lowItems);
      setStats(prev => ({ ...prev, inventoryValue: totalInvValue }));
    });

    return () => {
      unsubscribe();
      unsubscribeStock();
    };
  }, []);

  const chartData = transactions.slice(0, 5).reverse().map(t => ({
    name: t.productName.substring(0, 10),
    بيع: t.sellingPrice,
    ربح: t.sellingPrice - t.purchasePrice
  }));

  return (
    <div className="min-h-screen bg-gray-50 text-right p-4 md:p-8" dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-blue-900 flex items-center gap-3">
          <TrendingUp size={36} className="text-green-600" /> لوحة تحكم مكتبة الريان
        </h1>
        
        <button 
          onClick={() => setIsNotifyModalOpen(true)}
          className="relative p-3 bg-white rounded-full shadow-md hover:bg-gray-50 transition-all border border-gray-100"
        >
          <Bell size={28} className={lowStockItems.length > 0 ? "text-red-500 animate-bounce" : "text-gray-400"} />
          {lowStockItems.length > 0 && (
            <span className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-white">
              {lowStockItems.length}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border-r-4 border-blue-600 flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-xs font-bold mb-1">إجمالي مبيعات اليوم</p>
              <h3 className="text-2xl font-black text-gray-800">{stats.totalSales} ج.م</h3>
            </div>
            <div className="bg-blue-100 p-3 rounded-full text-blue-600"><ShoppingBag /></div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border-r-4 border-green-500 flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-xs font-bold mb-1">صافي الأرباح</p>
              <h3 className="text-2xl font-black text-green-600">{stats.totalProfit} ج.م</h3>
            </div>
            <div className="bg-green-100 p-3 rounded-full text-green-600"><ArrowUpRight /></div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border-r-4 border-purple-600 flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-xs font-bold mb-1">قيمة البضاعة بالمكتبة</p>
              <h3 className="text-2xl font-black text-purple-700">{stats.inventoryValue} ج.م</h3>
            </div>
            <div className="bg-purple-100 p-3 rounded-full text-purple-600"><Coins /></div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 min-h-[300px]">
          <h4 className="text-sm font-bold text-gray-400 mb-6 text-center italic">تحليل أداء آخر 5 مبيعات</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{fontSize: 11, fontWeight: 'bold'}} />
              <YAxis tick={{fontSize: 11}} orientation="right" />
              <Tooltip contentStyle={{ textAlign: 'right', borderRadius: '10px' }} />
              <Legend verticalAlign="top" height={36}/>
              <Bar name="قيمة البيع" dataKey="بيع" fill="#1e3a8a" radius={[6, 6, 0, 0]} barSize={40} />
              <Bar name="صافي الربح" dataKey="ربح" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        <div className="bg-blue-900 p-5 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-blue-800 p-2 rounded-lg"><Package size={20}/></div>
            <h2 className="text-lg font-bold">سجل العمليات الأخير</h2>
          </div>
     
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm md:text-base border-collapse text-right">
            <thead>
              <tr className="bg-gray-50 text-gray-700 font-bold border-b">
                <th className="p-4">اسم المنتج</th>
                <th className="p-4 text-center">سعر الشراء</th>
                <th className="p-4 text-center text-xs">تاريخ الشراء</th>
                <th className="p-4 text-center">سعر البيع</th>
                <th className="p-4 text-center text-xs">تاريخ البيع</th>
                <th className="p-4 text-center">المنفذ</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-b border-gray-50 hover:bg-blue-50/50 transition-colors">
                  <td className="p-4 font-bold text-blue-900">{t.productName}</td>
                  <td className="p-4 text-center text-gray-500 italic">{t.purchasePrice} ج.م</td>
                  <td className="p-4 text-center text-gray-400 text-[10px]">{t.purchaseDate}</td>
                  <td className="p-4 text-center font-black text-green-700">{t.sellingPrice} ج.م</td>
                  <td className="p-4 text-center text-gray-400 text-[10px]">{t.sellingDate}</td>
                  <td className="p-4 text-center">
                    <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-md text-[10px] font-black border border-gray-200">
                      {t.employeeName}
                    </span>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                   <td colSpan="6" className="p-12 text-center text-gray-400 italic">لا يوجد عمليات مسجلة حتى الآن</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isNotifyModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl relative overflow-hidden animate-in zoom-in-95" dir="rtl">
            <div className="bg-red-600 p-4 text-white flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <AlertCircle size={24} /> نواقص المخزن 
              </h2>
              <button onClick={() => setIsNotifyModalOpen(false)} className="hover:bg-red-700 rounded-full p-1"><X size={24} /></button>
            </div>
            
            <div className="p-6 max-h-80 overflow-y-auto space-y-3 font-bold">
              {lowStockItems.length > 0 ? (
                lowStockItems.map(item => (
                  <div key={item.id} className="flex justify-between items-center p-4 bg-red-50 rounded-xl border border-red-100 shadow-sm">
                    <span className="text-gray-800">{item.name}</span>
                    <span className="bg-red-600 text-white px-3 py-1 rounded-lg text-xs animate-pulse">
                      المتبقي: {item.stock} قطع
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 text-gray-400 italic">كل الأصناف متوفرة بكثرة! ✅</div>
              )}
            </div>
            <div className="p-4 bg-gray-50 border-t">
              <button 
                onClick={() => setIsNotifyModalOpen(false)}
                className="w-full bg-gray-800 text-white py-3 rounded-xl font-bold hover:bg-gray-900"
              >
                فهمت
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;