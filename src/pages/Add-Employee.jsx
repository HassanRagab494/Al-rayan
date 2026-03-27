import React, { useState, useEffect } from 'react';
import { initializeApp, deleteApp, getApps } from "firebase/app"; 
import { getAuth, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { db } from '../firebase'; 
import { collection, doc, setDoc, onSnapshot, deleteDoc, updateDoc } from 'firebase/firestore';
import { 
  UserPlus, Trash2, Edit, X, Check, Users, User, Search, Mail, Lock,  Loader2 
} from 'lucide-react';

const firebaseConfig = {
  apiKey: "AIzaSyBmZDRslCLOkkE2wRgcosz6eFFw7ht5rB8",
  authDomain: "al-rayan-3b716.firebaseapp.com",
  projectId: "al-rayan-3b716",
  storageBucket: "al-rayan-3b716.firebasestorage.app",
  messagingSenderId: "393698319228",
  appId: "1:393698319228:web:af5cb56f634b6c5c56a2f9",
  measurementId: "G-ZRSD5YTQPT"
};

const AddEmployee = () => {
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '', role: 'employee' });
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "employees"), (snapshot) => {
      setEmployees(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });
    return () => unsubscribe();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const existingApp = getApps().find(app => app.name === "Secondary");
      const secondaryApp = existingApp || initializeApp(firebaseConfig, "Secondary");
      const secondaryAuth = getAuth(secondaryApp);

      const userCredential = await createUserWithEmailAndPassword(
        secondaryAuth, 
        formData.email, 
        formData.password
      );
      
      const newUser = userCredential.user;

      await setDoc(doc(db, "employees", newUser.uid), {
        uid: newUser.uid,
        name: formData.fullName,
        email: formData.email,
        role: formData.role,
        createdAt: new Date()
      });

      await signOut(secondaryAuth);
      await deleteApp(secondaryApp);

      alert(`تم إضافة ${formData.fullName} بنجاح! والآدمن لسه مسجل دخول ✅`);
      setFormData({ fullName: '', email: '', password: '', role: 'employee' });
      setIsModalOpen(false);

    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        alert("هذا الإيميل مسجل بالفعل!");
      } else {
        alert("حدث خطأ: " + error.message);
      }
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("هل أنت متأكد من الحذف؟")) {
      await deleteDoc(doc(db, "employees", id));
    }
  };

  const handleUpdateName = async (id) => {
    await updateDoc(doc(db, "employees", id), { name: editName });
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-10 text-right font-sans" dir="rtl">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-2xl font-black text-blue-900 flex items-center gap-3">
          <Users size={32} className="text-blue-600" /> إدارة الموظفين
        </h1>

        <div className="flex items-center gap-4 w-full md:w-auto text-sm">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="ابحث عن موظف..." 
              className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-xl outline-none shadow-sm"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => setIsModalOpen(true)} className="bg-blue-900 text-white px-5 py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg">
            <UserPlus size={18} /> إضافة موظف
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-blue-900 text-white text-sm">
            <tr>
              <th className="p-4">اسم الموظف</th>
              <th className="p-4">البريد الإلكتروني</th>
              <th className="p-4 text-center">الصلاحية</th>
              <th className="p-4 text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {employees.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase())).map((emp) => (
              <tr key={emp.id} className="hover:bg-blue-50/50 transition-colors group">
                <td className="p-4 font-bold text-gray-800">
                   {editingId === emp.id ? (
                     <div className="flex items-center gap-2">
                        <input type="text" className="p-1 border rounded w-full outline-none" value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus />
                        <button onClick={() => handleUpdateName(emp.id)} className="text-green-600"><Check size={18}/></button>
                        <button onClick={() => setEditingId(null)} className="text-red-600"><X size={18}/></button>
                     </div>
                   ) : emp.name}
                </td>
                <td className="p-4 text-gray-500 text-sm">{emp.email}</td>
                <td className="p-4 text-center">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black border ${emp.role === 'admin' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-green-100 text-green-700 border-green-200'}`}>
                    {emp.role === 'admin' ? 'مدير' : 'موظف'}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setEditingId(emp.id); setEditName(emp.name); }} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg"><Edit size={16} /></button>
                    <button onClick={() => handleDelete(emp.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-blue-900/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl relative overflow-hidden" dir="rtl">
            <div className="bg-blue-900 p-5 text-white text-center">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-4 left-4 opacity-70 hover:opacity-100"><X size={20} /></button>
              <UserPlus size={32} className="mx-auto mb-1 text-yellow-400" />
              <h2 className="text-lg font-black">إضافة موظف جديد</h2>
            </div>

            <form onSubmit={handleCreateUser} className="p-5 space-y-3">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mr-1">الاسم بالكامل</label>
                <div className="relative mt-1">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                  <input type="text" placeholder="مثال:  احمد" className="w-full pr-10 pl-4 py-2 bg-gray-50 rounded-xl outline-none focus:ring-1 focus:ring-blue-500 text-sm border-none shadow-inner" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} required />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mr-1">البريد الإلكتروني</label>
                <div className="relative mt-1">
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                  <input type="email" placeholder="example@rayan.com" className="w-full pr-10 pl-4 py-2 bg-gray-50 rounded-xl outline-none focus:ring-1 focus:ring-blue-500 text-sm border-none shadow-inner" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mr-1">كلمة المرور</label>
                  <div className="relative mt-1">
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input type="password" placeholder="••••" className="w-full pr-10 pl-4 py-2 bg-gray-50 rounded-xl outline-none focus:ring-1 focus:ring-blue-500 text-sm border-none shadow-inner" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mr-1">الصلاحية</label>
                  <select className="w-full px-3 py-2 mt-1 bg-gray-50 rounded-xl outline-none text-sm font-bold border-none shadow-inner" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                    <option value="employee">موظف</option>
                    <option value="admin">مدير</option>
                  </select>
                </div>
              </div>

              <button disabled={loading} className="w-full bg-blue-900 text-white py-3 rounded-xl font-black hover:bg-blue-800 transition active:scale-95 disabled:bg-gray-300 mt-2">
                {loading ? <Loader2 className="animate-spin mx-auto" size={20}/> : "حفظ الموظف"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddEmployee;