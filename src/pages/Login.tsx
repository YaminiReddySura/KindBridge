import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Mail, Lock, LogIn, AlertCircle } from "lucide-react";

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  // Get redirect path
  const from = (location.state as any)?.from?.pathname || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await login({ email, password });
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || "Failed to log in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotEmail) {
      setForgotSent(true);
      setTimeout(() => {
        setForgotSent(false);
        setShowForgotModal(false);
        setForgotEmail("");
      }, 4000);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-16 relative">
      <div className="max-w-md w-full bg-white/40 backdrop-blur-lg border border-white/40 shadow-xl rounded-3xl p-8 relative z-10 hover:shadow-2xl transition-all duration-300">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-800 tracking-tight">
            Welcome Back
          </h2>
          <p className="text-xs text-neutral-500 mt-1.5 font-medium">
            Sign in to manage your donations and explore campaigns
          </p>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="mb-5 p-3.5 bg-red-50/50 backdrop-blur-sm border border-red-200 text-red-700 rounded-2xl flex items-start gap-2.5 text-xs font-semibold animate-shake">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="donor@gmail.com"
                className="w-full text-xs pl-10 pr-4 py-3 bg-white/50 border border-neutral-200 focus:border-green-500 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500/20 transition-all duration-150 text-neutral-800 font-medium"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-[11px] font-bold text-green-600 hover:text-green-700"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs pl-10 pr-4 py-3 bg-white/50 border border-neutral-200 focus:border-green-500 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500/20 transition-all duration-150 text-neutral-800 font-medium"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 font-sans font-semibold text-xs text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 px-4 py-3.5 rounded-full shadow-lg shadow-green-200/50 active:scale-[0.99] transition-all duration-200 mt-6"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Demo Accounts Callout */}
        <div className="mt-6 p-3 bg-green-50/40 border border-green-500/20 rounded-2xl text-center">
          <p className="text-[10px] text-green-800 font-mono font-bold uppercase tracking-wider">
            Project Quick-Login Credentials:
          </p>
          <div className="mt-1 flex flex-col gap-1 text-[11px] text-neutral-600 font-medium">
            <p>Admin: <span className="font-mono font-bold text-neutral-800">admin@ngo.org</span> / <span className="font-mono font-bold text-neutral-800">admin123</span></p>
            <p>Donor: <span className="font-mono font-bold text-neutral-800">donor@gmail.com</span> / <span className="font-mono font-bold text-neutral-800">donor123</span></p>
          </div>
        </div>

        {/* Registration Link */}
        <div className="mt-6 text-center text-xs text-neutral-500 font-medium">
          Don't have an account?{" "}
          <Link to="/register" className="font-bold text-green-600 hover:text-green-700">
            Join as a Donor
          </Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="max-w-sm w-full bg-white dark:bg-neutral-800 rounded-3xl p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-neutral-800 dark:text-white mb-2">Reset Password</h3>
            <p className="text-xs text-neutral-500 leading-normal mb-4">
              Enter your registered email address below, and we will send you a secure link to reset your account credentials.
            </p>

            {forgotSent ? (
              <div className="p-3 bg-green-50 text-green-700 border border-green-200 rounded-2xl text-center text-xs font-semibold">
                ✓ Verification email has been sent! Check your inbox.
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full text-xs p-3 bg-neutral-50 border border-neutral-200 rounded-full focus:outline-none focus:border-green-500"
                  required
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-4 py-2.5 text-xs font-bold text-neutral-500 hover:bg-neutral-100 rounded-full"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 text-xs font-bold text-white bg-green-600 hover:bg-green-700 rounded-full"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default Login;
