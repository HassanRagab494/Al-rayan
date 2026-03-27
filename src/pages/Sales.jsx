import React, { useState, useEffect, useRef } from 'react';
import { db, auth } from '../firebase';
import { collection, onSnapshot, query, addDoc, doc, updateDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { ShoppingCart, Search, User, Trash2, CheckCircle, Plus, Minus, Receipt, Package, X } from 'lucide-react';

const Sales = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("عميل نقدي");
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const q = query(collection(db, "products"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });
    return () => unsubscribe();
  }, []);

  const addToCart = (product) => {
    if (product.stock <= 0) return alert("هذا الصنف نفذ!");
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.qty < product.stock) {
        setCart(cart.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      } else { alert("لا توجد كمية كافية!"); }
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
    setSearchTerm("");
    setShowResults(false);
  };

  const updateQty = (id, delta) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        if (newQty > 0 && newQty <= item.stock) return { ...item, qty: newQty };
      }
      return item;
    }));
  };

  const handleCheckout = async () => {
    if (cart.length === 0 || loading) return;
    setLoading(true);
    try {
      for (const item of cart) {
        const productRef = doc(db, "products", item.id);
        const productSnap = await getDoc(productRef);
        await updateDoc(productRef, { stock: productSnap.data().stock - item.qty });

        await addDoc(collection(db, "transactions"), {
          productName: item.name,
          purchasePrice: Number(item.purchasePrice),
          purchaseDate: item.purchaseDate || "غير محدد",
          clientName: customerName,
          sellingPrice: Number(item.sellingPrice) * item.qty,
          sellingDate: new Date().toISOString().split('T')[0],
          timestamp: serverTimestamp(),
          employeeName: auth.currentUser?.email.split('@')[0] || "موظف",
          quantity: item.qty
        });
      }
      setCart([]);
      setCustomerName("عميل نقدي");
      alert("تمت العملية بنجاح! ✅");
    } catch (e) { alert(e.message); }
    setLoading(false);
  };

  const total = cart.reduce((acc, curr) => acc + (curr.sellingPrice * curr.qty), 0);
  const filteredProducts = products.filter(p => p.name.includes(searchTerm) && searchTerm !== "");

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10 text-right font-sans" dir="rtl">
      
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div className="relative" ref={searchRef}>
          <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <div className="bg-blue-900 p-2 rounded-xl text-white">
               <Search size={24} />
            </div>
            <input 
              type="text" 
              placeholder="اكتب اسم المنتج هنا للبحث والإضافة..." 
              className="flex-1 text-xl font-bold text-gray-700 outline-none border-none placeholder-gray-300"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setShowResults(true); }}
            />
            {searchTerm && (
              <button onClick={() => {setSearchTerm(""); setShowResults(false);}} className="text-gray-400 hover:text-red-500">
                <X size={20} />
              </button>
            )}
          </div>

          {showResults && filteredProducts.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
              {filteredProducts.map(product => (
                <button 
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="w-full flex justify-between items-center p-4 hover:bg-blue-50 border-b border-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Package size={20} className="text-blue-400" />
                    <span className="font-bold text-gray-800">{product.name}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="text-gray-400 text-sm italic">المخزون: {product.stock}</span>
                    <span className="text-blue-900 font-black">{product.sellingPrice} ج.م</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-blue-900 p-6 text-white flex justify-between items-center">
            <h2 className="text-xl font-black flex items-center gap-3 italic"><Receipt /> فاتورة المبيعات الحالية</h2>
            <div className="flex items-center gap-3 bg-blue-800 px-4 py-2 rounded-xl">
               <User size={18} className="text-blue-300" />
               <input 
                 type="text" 
                 className="bg-transparent border-none font-bold text-white outline-none w-40 text-sm"
                 value={customerName}
                 onChange={(e) => setCustomerName(e.target.value)}
               />
            </div>
          </div>

          <div className="p-0 overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs font-black uppercase tracking-widest border-b">
                  <th className="p-6">المنتج</th>
                  <th className="p-6 text-center">الكمية</th>
                  <th className="p-6 text-center">سعر الوحدة</th>
                  <th className="p-6 text-center">الإجمالي</th>
                  <th className="p-6 text-center">حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {cart.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="p-6 font-bold text-gray-800">{item.name}</td>
                    <td className="p-6">
                       <div className="flex items-center justify-center gap-3 bg-gray-100 w-fit mx-auto rounded-xl p-1">
                          <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:bg-white rounded-lg transition"><Minus size={14}/></button>
                          <span className="font-black text-sm w-8 text-center">{item.qty}</span>
                          <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:bg-white rounded-lg transition"><Plus size={14}/></button>
                       </div>
                    </td>
                    <td className="p-6 text-center font-bold text-gray-500">{item.sellingPrice} ج.م</td>
                    <td className="p-6 text-center font-black text-blue-900">{(item.sellingPrice * item.qty)} ج.م</td>
                    <td className="p-6 text-center">
                      <button onClick={() => setCart(cart.filter(i => i.id !== item.id))} className="text-red-300 hover:text-red-600 transition">
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
                {cart.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-20 text-center flex flex-col items-center gap-4 opacity-20">
                      <ShoppingCart size={64} strokeWidth={1} />
                      <p className="text-lg font-bold italic">الفاتورة فارغة.. ابحث عن منتج للإضافة</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="p-8 bg-gray-50 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-right">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">المبلغ الإجمالي المستحق</p>
              <h3 className="text-5xl font-black text-blue-900 tracking-tighter">{total} <small className="text-sm font-medium">ج.م</small></h3>
            </div>
            
            <button 
              onClick={handleCheckout}
              disabled={cart.length === 0 || loading}
              className="w-full md:w-80 bg-blue-900 text-white py-5 rounded-2xl font-black text-xl shadow-2xl hover:bg-blue-800 transition-all active:scale-95 disabled:bg-gray-200 disabled:text-gray-400 flex items-center justify-center gap-3"
            >
              {loading ? "جاري المعالجة..." : <><CheckCircle size={28}/> إتمام العملية وحفظها</>}
            </button>
          </div>
        </div>
        
        <p className="text-center text-[10px] text-gray-300 font-bold uppercase tracking-widest italic">نظام مبيعات مكتبة الريان السحابي</p>
      </div>
    </div>
  );
};

export default Sales;