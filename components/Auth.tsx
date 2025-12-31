
import React, { useState } from 'react';
import { auth, googleProvider, db } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  signInWithPopup,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Layout, User, Mail, Lock, AlertCircle, ArrowRight, Loader2, Key, ChevronLeft, Plus, CheckCircle } from 'lucide-react';

const LOGO_URL = "https://storage.googleapis.com/aiappstudio/El-Nonso%20logo%20blue%20(1).png";

export const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isResetSent, setIsResetSent] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const syncUserToFirestore = async (user: FirebaseUser, displayName?: string) => {
    try {
      const userRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(userRef);

      if (!docSnap.exists()) {
        await setDoc(userRef, {
          name: displayName || user.displayName || 'Performance User',
          email: user.email,
          photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`,
          lastLogin: serverTimestamp(),
          createdAt: serverTimestamp()
        }, { merge: true });
      } else {
        await setDoc(userRef, {
          lastLogin: serverTimestamp()
        }, { merge: true });
      }
    } catch (err) {
      console.error("Firestore sync error:", err);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        if (!user.emailVerified) {
          setVerificationEmail(email);
          await signOut(auth);
          setIsVerifying(true);
          setLoading(false);
          return;
        }

        // Sync to database if verified and missing
        await syncUserToFirestore(user);
      } else {
        if (password !== confirmPassword) {
          setError("Passwords don't match");
          setLoading(false);
          return;
        }
        
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const finalPhotoURL = photoPreview || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`;
        
        await updateProfile(user, {
          displayName: name,
          photoURL: finalPhotoURL
        });

        // Add to database immediately on registration
        await syncUserToFirestore(user, name);

        await sendEmailVerification(user);
        await signOut(auth);
        
        setVerificationEmail(email);
        setIsVerifying(true);
      }
    } catch (err: any) {
      if (isLogin) {
        setError("Password or Email Incorrect");
      } else if (err.code === 'auth/email-already-in-use') {
        setError("User Exists, Sign In?");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await syncUserToFirestore(result.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setIsResetSent(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (isResetSent) {
    return (
      <div className="min-h-screen bg-[#001f3f] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
          <div className="p-10 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
              <CheckCircle size={40} className="text-[#001f3f]" />
            </div>
            <h1 className="text-2xl font-bold text-[#001f3f] mb-4">Reset Link Sent</h1>
            <p className="text-slate-600 leading-relaxed mb-8">
              We have sent you a password change link to <span className="font-bold text-[#001f3f]">{email}</span>.
            </p>
            <button
              onClick={() => {
                setIsResetSent(false);
                setIsForgotPassword(false);
                setIsLogin(true);
              }}
              className="w-full bg-[#001f3f] text-[#FFD700] py-4 rounded-xl font-bold hover:opacity-90 transition-all shadow-lg active:scale-95"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isForgotPassword) {
    return (
      <div className="min-h-screen bg-[#001f3f] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
          <div className="p-8">
            <button 
              onClick={() => setIsForgotPassword(false)}
              className="flex items-center gap-2 text-slate-400 hover:text-[#001f3f] font-bold mb-8 transition-colors"
            >
              <ChevronLeft size={18} />
              <span>Back to login</span>
            </button>
            
            <div className="flex flex-col items-center mb-8">
              <div className="mb-4">
                <img src={LOGO_URL} alt="Logo" className="h-16 w-auto" />
              </div>
              <h1 className="text-2xl font-bold text-[#001f3f]">Forgot Password?</h1>
              <p className="text-slate-500 text-sm mt-1 text-center">
                Enter your email and we'll send you a link to reset your password.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-600 text-sm font-medium animate-in slide-in-from-top-2">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#001f3f] outline-none transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <button
                disabled={loading}
                type="submit"
                className="w-full bg-[#001f3f] text-[#FFD700] py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" /> : <ArrowRight size={20} />}
                <span>Get Reset Link</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-[#001f3f] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
          <div className="p-10 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
              <Mail className="text-[#001f3f]" size={40} />
            </div>
            <h1 className="text-2xl font-bold text-[#001f3f] mb-4">Email Verification</h1>
            <p className="text-slate-600 leading-relaxed mb-8">
              We have sent you a verification email to <span className="font-bold text-[#001f3f]">{verificationEmail}</span>. 
              Verify it and log in.
            </p>
            <button
              onClick={() => {
                setIsVerifying(false);
                setIsLogin(true);
              }}
              className="w-full bg-[#001f3f] text-[#FFD700] py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg active:scale-95"
            >
              <span>Login</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#001f3f] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        <div className="p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="mb-4">
              <img src={LOGO_URL} alt="Logo" className="h-20 w-auto" />
            </div>
            <h1 className="text-2xl font-bold text-[#001f3f]">El Nonso Goal Tracker</h1>
            <p className="text-slate-500 text-sm mt-1">
              {isLogin ? "Welcome back, high performer." : "Join the elite performance track."}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-600 text-sm font-medium animate-in slide-in-from-top-2">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <>
                <div className="flex flex-col items-center mb-6">
                  <label className="relative cursor-pointer group">
                    <div className="w-24 h-24 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden transition-all group-hover:border-[#001f3f]">
                      {photoPreview ? (
                        <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <User className="text-slate-400 group-hover:text-[#001f3f]" size={24} />
                      )}
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                    <div className="absolute bottom-0 right-0 bg-[#001f3f] text-[#FFD700] p-1.5 rounded-full shadow-lg">
                      <Plus size={14} />
                    </div>
                  </label>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-2 text-center">Upload Profile Photo</p>
                </div>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    required
                    type="text"
                    placeholder="Full Name"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#001f3f] outline-none transition-all"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                required
                type="email"
                placeholder="Email Address"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#001f3f] outline-none transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="password"
                  placeholder="Password"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#001f3f] outline-none transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {isLogin && (
                <button 
                  type="button"
                  onClick={() => {
                    setIsForgotPassword(true);
                    setError('');
                  }}
                  className="text-xs font-bold text-[#001f3f] hover:underline block ml-1"
                >
                  Forgot password?
                </button>
              )}
            </div>

            {!isLogin && (
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="password"
                  placeholder="Repeat Password"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#001f3f] outline-none transition-all"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            )}

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-[#001f3f] text-[#FFD700] py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg active:scale-95 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <ArrowRight size={20} />}
              <span>{isLogin ? "Sign In to Dashboard" : "Create Account & Verify"}</span>
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-4 text-slate-400 font-bold">Or continue with</span>
            </div>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
          >
            <GoogleLogo />
            <span>Sign in with Google</span>
          </button>

          <div className="mt-8 text-center">
            <button
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-sm font-medium text-slate-500 hover:text-[#001f3f] transition-colors"
            >
              {isLogin ? "New here? Create your profile" : "Already have an account? Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const GoogleLogo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);