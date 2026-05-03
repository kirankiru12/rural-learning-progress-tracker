import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle } from 'lucide-react';

export default function Login() {
  const [error, setError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setError(null);
    setIsLoggingIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/');
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Google Sign-In is not enabled yet. Please enable it in the Firebase Console under Authentication > Sign-in method.');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('Login cancelled. Please try again.');
      } else {
        setError('Failed to sign in. Please check your connection and try again.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-10 rounded-[48px] border border-natural-border shadow-2xl space-y-8 text-center max-w-md mx-auto w-full">
        <div className="space-y-4">
          <div className="w-20 h-20 bg-natural-muted rounded-full flex items-center justify-center mx-auto text-natural-accent shadow-inner">
            <LogIn size={40} />
          </div>
          <div>
            <h2 className="text-3xl font-serif font-bold text-natural-text tracking-tight">Rural Learning Tracker</h2>
            <p className="text-sm text-natural-sub font-medium mt-2">Empowering community education through data.</p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 text-left">
            <AlertCircle className="text-rose-600 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-rose-800 font-medium leading-relaxed">{error}</p>
          </div>
        )}

        <div className="pt-2">
          <button 
            onClick={handleGoogleLogin}
            disabled={isLoggingIn}
            className="w-full bg-natural-accent text-white font-bold py-5 rounded-3xl shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoggingIn ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <img src="https://www.gstatic.com/firebase/anonymous/google.svg" className="w-6 h-6 bg-white rounded-full p-1" alt="Google" />
                Sign in with Google
              </>
            )}
          </button>
          
          <p className="text-[10px] text-natural-sub uppercase font-bold tracking-[0.2em] mt-8">
            Privacy First • Community Driven
          </p>
        </div>
      </div>
    </div>
  );
}
