import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, onSnapshot, query, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { Package, Plus, Trash2, Search, X, Calendar, AlertTriangle } from 'lucide-react';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newItem, setNewItem] = useState({ 
    name: '', 
    stock: '', 
    purchasePrice: '', 
    sellingPrice: '',
    purchaseDate: new Date().toISOString().split('T')[0] 
  });

  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const items = [];
      querySnapshot.forEach((doc) => {
        items.push({ ...doc.data(), id: doc.id });
      });
      setProducts(items);
    }, (error) => {
        console.error("Firebase Error: ", error);
    });
    return () => unsubscribe();
  }, []);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (newItem.name.trim() !== "") {
      try {
        await addDoc(collection(db, "products"), {
          name: newItem.name,
          stock: Number(newItem.stock),
          purchasePrice: Number(newItem.purchasePrice),
          sellingPrice: Number(newItem.sellingPrice),
          purchaseDate: newItem.purchaseDate,
          createdAt: new Date()
        });
        setNewItem({ 
          name: '', stock: '', purchasePrice: '', sellingPrice: '', 
          purchaseDate: new Date().toISOString().split('T')[0] 
        });
        setIsModalOpen(false);
      } catch (error) {
        alert("حدث خطأ أثناء الإضافة: " + error.message);
      }
    }
  };

  const deleteItem = async (id) => {
    if (window.confirm("هل تريد حذف هذا الصنف نهائياً؟")) {
      await deleteDoc(doc(db, "products", id));
    }
  };

  const lowStockItems = products.filter(p => p.stock <= 2);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-blue-900 flex items-center gap-3">
          <Package size={36} className="text-blue-600" /> إدارة المخزون
        </h1>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="ابحث عن اسم المنتج..." 
              className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all"
          >
            <Plus size={20} /> إضافة منتج
          </button>
        </div>
      </div>

      {lowStockItems.length > 0 && (
        <div className="mb-6 bg-red-100 border-r-4 border-red-600 p-4 rounded-lg flex items-center gap-3 animate-pulse">
          <AlertTriangle className="text-red-600" />
          <p className="text-red-800 font-bold">
            تنبيه: يوجد {lowStockItems.length} صنف وصل للحد الأدنى (قطعتين أو أقل)!
          </p>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden text-right">
        <table className="w-full text-sm md:text-base border-collapse">
          <thead>
            <tr className="bg-blue-900 text-white font-bold border-b text-right">
              <th className="p-4">اسم الصنف</th>
              <th className="p-4 text-center font-medium">تاريخ الشراء</th>
              <th className="p-4 text-center">الكمية المتاحة</th>
              <th className="p-4">سعر الشراء</th>
              <th className="p-4">سعر البيع</th>
              <th className="p-4 text-center text-red-300">حذف</th>
            </tr>
          </thead>
          <tbody>
            {products
              .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((product) => (
                <tr key={product.id} className="border-b border-gray-50 hover:bg-blue-50 transition-colors">
                  <td className="p-4 font-bold text-gray-800">{product.name}</td>
                  <td className="p-4 text-center text-gray-500 font-medium text-xs">
                       {product.purchaseDate}
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-4 py-1 rounded-full font-bold text-sm shadow-sm
                      ${product.stock <= 2 ? 'bg-red-600 text-white animate-bounce' : 
                        product.stock <= 10 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}
                    `}>
                      {product.stock} قطع
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">{product.purchasePrice} ج.م</td>
                  <td className="p-4 font-bold text-blue-700 underline decoration-blue-200 uppercase">{product.sellingPrice} ج.م</td>
                  <td className="p-4 text-center">
                    <button onClick={() => deleteItem(product.id)} className="p-2 text-red-400 hover:text-red-700 hover:bg-red-50 rounded-full transition-all">
                      <Trash2 size={20} />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200" dir="rtl">
            <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2">إضافة صنف جديد</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-blue-700 rounded-full"><X size={24} /></button>
            </div>

            <form onSubmit={handleAddItem} className="p-6 space-y-4 text-right">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">اسم المنتج</label>
                <input type="text" className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={newItem.name} onChange={(e) => setNewItem({...newItem, name: e.target.value})} required />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">تاريخ الشراء</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 text-gray-400" size={18} />
                  <input 
                    type="date" 
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 pr-4 pl-10 outline-none" 
                    value={newItem.purchaseDate} 
                    onChange={(e) => setNewItem({...newItem, purchaseDate: e.target.value})} 
                    required 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">الكمية</label>
                  <input type="number" className="w-full p-3 border rounded-xl" value={newItem.stock} onChange={(e) => setNewItem({...newItem, stock: e.target.value})} required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">سعر الشراء</label>
                  <input type="number" className="w-full p-3 border rounded-xl" value={newItem.purchasePrice} onChange={(e) => setNewItem({...newItem, purchasePrice: e.target.value})} required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">سعر البيع</label>
                <input type="number" className="w-full p-3 border rounded-xl font-bold text-green-700" value={newItem.sellingPrice} onChange={(e) => setNewItem({...newItem, sellingPrice: e.target.value})} required />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg transition-all active:scale-95">حفظ الصنف</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 border rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition-all">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;