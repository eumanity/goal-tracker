
import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { signOut, updateProfile, deleteUser } from 'firebase/auth';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { LogOut, Mail, Shield, Award, Calendar, Edit2, Check, X, Trash2, Loader2, AlertTriangle } from 'lucide-react';

interface UserData {
  name: string;
  email: string;
  photoURL: string;
}

export const Profile: React.FC = () => {
  const user = auth.currentUser;
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;
      try {
        const userRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data() as UserData;
          setUserData(data);
          setEditName(data.name);
        } else {
          // Fallback if firestore document is missing for some reason
          const fallback = {
            name: user.displayName || 'Performance User',
            email: user.email || '',
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
          };
          setUserData(fallback);
          setEditName(fallback.name);
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  const handleUpdate = async () => {
    if (!user) return;
    setSaving(true);
    setError('');
    try {
      // Update Firebase Auth Profile
      await updateProfile(user, { displayName: editName });
      
      // Update Firestore Record
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        name: editName
      });

      setUserData(prev => prev ? { ...prev, name: editName } : null);
      setIsEditing(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    const confirmed = window.confirm(
      "WARNING: This will permanently delete your account and all associated data in the database. This action cannot be undone. Proceed?"
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      // 1. Delete from Firestore
      await deleteDoc(doc(db, 'users', user.uid));
      
      // 2. Delete Auth Account
      await deleteUser(user);
      
      window.location.reload();
    } catch (err: any) {
      setError("Please re-login to delete your account for security reasons.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin text-[#001f3f]" size={40} />
        <p className="mt-4 text-slate-500 font-medium">Loading profile from vault...</p>
      </div>
    );
  }

  if (!user || !userData) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-[#001f3f]">Member Profile</h2>
          <p className="text-slate-500 mt-1">Manage your high-performance identity.</p>
        </div>
        {!isEditing && (
          <button 
            onClick={() => setIsEditing(true)}
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-[#001f3f] hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2 font-bold text-sm"
          >
            <Edit2 size={16} />
            Edit Profile
          </button>
        )}
      </header>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-sm font-medium">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="h-32 bg-[#001f3f] relative">
          <div className="absolute -bottom-12 left-8">
            <div className="w-24 h-24 rounded-2xl border-4 border-white overflow-hidden bg-white shadow-xl">
              <img 
                src={userData.photoURL} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
        
        <div className="pt-16 pb-8 px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="flex-1 w-full">
              {isEditing ? (
                <div className="space-y-4 max-w-md">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1 ml-1">Full Name</label>
                    <input 
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#001f3f] outline-none"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <button 
                      onClick={handleUpdate}
                      disabled={saving}
                      className="flex items-center gap-2 px-6 py-2 bg-[#001f3f] text-[#FFD700] rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50"
                    >
                      {saving ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                      Save Changes
                    </button>
                    <button 
                      onClick={() => {
                        setIsEditing(false);
                        setEditName(userData.name);
                      }}
                      className="flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="text-2xl font-bold text-slate-900">{userData.name}</h3>
                  <div className="flex items-center gap-2 text-slate-500 mt-1">
                    <Mail size={16} />
                    <span className="text-sm font-medium">{userData.email}</span>
                  </div>
                </>
              )}
            </div>
            
            {!isEditing && (
              <div className="flex flex-col gap-2 w-full sm:w-auto">
                <button
                  onClick={() => signOut(auth)}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all active:scale-95"
                >
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-rose-50 text-rose-600 rounded-xl font-bold hover:bg-rose-100 transition-all active:scale-95 disabled:opacity-50"
                >
                  {deleting ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
                  <span>Delete Account</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-12">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <Shield size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Account Status</p>
                <p className="text-sm font-bold text-slate-900">Verified Elite</p>
              </div>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                <Award size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Current Tier</p>
                <p className="text-sm font-bold text-slate-900">12-Week Visionary</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex items-start gap-4">
        <div className="bg-[#001f3f] text-[#FFD700] p-2 rounded-lg shrink-0">
          <Calendar size={20} />
        </div>
        <div>
          <h4 className="font-bold text-[#001f3f]">Performance Tip</h4>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            Your identity is the driver of your performance. By maintaining a clean profile and consistent vision, you align your daily actions with your future self.
          </p>
        </div>
      </div>
    </div>
  );
};
