
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { User } from './types';
import Login from './components/Auth';
import Layout from './components/Layout';
import Feed from './components/Feed';
import Profile from './components/Profile';
import Tasks from './components/Tasks';
import DepartmentsList from './components/Departments';
import Requests from './components/Requests';
import UpdatePassword from './components/UpdatePassword';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem('corp_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setUser(null);
        navigate('/update-password');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('corp_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('corp_user');
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('corp_user', JSON.stringify(updatedUser));
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />}
      />
      {user ? (
        <Route element={<Layout user={user} onLogout={handleLogout} />}>
          <Route path="/" element={<Feed currentUser={user} />} />
          <Route path="/profile" element={<Profile user={user} onUpdate={handleUpdateUser} />} />
          <Route path="/tasks" element={<Tasks user={user} />} />
          <Route path="/departments" element={<DepartmentsList />} />
          <Route path="/requests" element={<Requests />} />
        </Route>
      ) : (
        <>
          <Route path="/update-password" element={<UpdatePassword />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </>
      )}
    </Routes>
  );
};

export default App;
