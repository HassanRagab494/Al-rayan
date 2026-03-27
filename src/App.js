import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

// استيراد الصفحات
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Sales from './pages/Sales';
import AddEmployee from './pages/Add-Employee';

function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

 useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
    if (currentUser) {
      console.log("الـ UID الحالي:", currentUser.uid); // عشان تتأكد إنه نفس اللي في الداتابيز
      
      const userDoc = await getDoc(doc(db, "employees", currentUser.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        console.log("الرتبة اللي جت من الداتابيز:", userData.role);
        setRole(userData.role); // هنا هيقرأ admin أو employee
      } else {
        console.log("⚠️ اليوزر ده مش موجود في جدول الموظفين!");
        setRole('employee'); // حماية: لو مش موجود نعتبره موظف
      }
      setUser(currentUser);
    } else {
      setUser(null);
      setRole(null);
    }
    setLoading(false);
  });
  return () => unsubscribe();
}, []);

  if (loading) return <div className="h-screen flex items-center justify-center font-bold">جاري تحميل السيستم...</div>;

  return (
    <Router>
      <Routes>
        {/* لو اليوزر مسجل دخول وحاول يروح للوجن، نوديه للرئيسية أوتوماتيك */}
        <Route path="/login" element={!user ? <Login /> : <Navigate to={role === 'admin' ? "/Dashboard" : "/Sales"} />} />

        {/* المسارات المحمية - Layout */}
        <Route element={user ? <Layout userRole={role} /> : <Navigate to="/login" />}>
          
          {/* الأدمن بس هو اللي يشوف دول */}
          {role === 'admin' && (
            <>
              <Route path="/Dashboard" element={<Dashboard />} />
              <Route path="/Inventory" element={<Inventory />} />
              <Route path="/AddEmployee" element={<AddEmployee />} />
            </>
          )}

          {/* الموظف والآدمن يشوفوا صفحة البيع */}
          <Route path="/Sales" element={<Sales />} />

          {/* لو الموظف حاول يدخل لينك آدمن، نرجعه لصفحة البيع */}
          <Route path="*" element={<Navigate to={role === 'admin' ? "/Dashboard" : "/Sales"} />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;