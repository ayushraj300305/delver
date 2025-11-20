import React, { useState } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { FaRegEye, FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";

function SignIn() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSignIn = async () => {
    try {
      setError("");
      const result = await axios.post(
        `${serverUrl}/api/auth/signin`,
        { email, password },
        { withCredentials: true }
      );
      console.log("SignIn success:", result);
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Unknown error";
      setError(errorMsg);
      console.error("SignIn error:", errorMsg);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 overflow-hidden relative">
      {/* Premium gradient background */}
      <div className="absolute inset-0 bg-linear-to-br from-slate-900 via-blue-900 to-purple-900"></div>
      
      {/* Animated gradient orbs */}
      <div className="absolute top-1/4 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-1/4 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10 animate-pulse"></div>

      {/* Liquid glass card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="backdrop-blur-3xl bg-white/10 rounded-3xl border border-white/20 shadow-2xl p-10 space-y-6" style={{boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.37), inset 0 0 20px rgba(255,255,255,0.1)"}}>
          {/* Header */}
          <div className="text-center">
            <h1 className="text-5xl font-black bg-linear-to-r from-cyan-300 via-blue-300 to-purple-300 bg-clip-text text-transparent mb-2 drop-shadow-lg">
              Dlvr
            </h1>
            <p className="text-slate-200 text-sm font-medium">
              Welcome back
            </p>
          </div>

          {/* Form fields */}
          <div className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-200 mb-2 uppercase tracking-wide">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full backdrop-blur-md bg-white/5 border border-white/15 rounded-2xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:bg-white/10 transition duration-300 hover:bg-white/8"
                placeholder="you@example.com"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-200 mb-2 uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full backdrop-blur-md bg-white/5 border border-white/15 rounded-2xl px-4 py-3 pr-12 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:bg-white/10 transition duration-300 hover:bg-white/8"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-cyan-300 transition cursor-pointer"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <FaRegEye size={18} /> : <FaEyeSlash size={18} />}
                </button>
              </div>
            </div>
          </div>

          {/* Forgot Password */}
          <button onClick={() => navigate('/forgot-password')} className="text-right w-full text-sm text-cyan-300 hover:text-cyan-200 font-semibold hover:underline cursor-pointer transform duration-150 active:scale-95 active:brightness-95">
            Forgot Password?
          </button>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-500/20 border border-red-400/50 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          {/* Sign In Button */}
          <button onClick={handleSignIn} className="w-full backdrop-blur-md bg-linear-to-r from-cyan-400/30 to-blue-500/30 border border-cyan-300/50 text-white font-bold py-3 rounded-2xl transition transform duration-150 active:scale-95 active:shadow-lg active:shadow-cyan-500/50 active:brightness-95 mt-6 cursor-pointer">
            Sign In
          </button>

          {/* Google Sign In */}
          <button onClick={() => (window.location.href = `${serverUrl}/api/auth/google`)} className="w-full backdrop-blur-md bg-white/5 border border-white/15 rounded-2xl px-4 py-3 flex items-center justify-center gap-3 hover:bg-white/10 hover:border-white/25 transition transform duration-150 active:scale-95 active:shadow-inner active:brightness-95 cursor-pointer">
            <FcGoogle size={20} />
            <span className="text-slate-200 font-semibold">Sign in with Google</span>
          </button>

          {/* Sign Up Link */}
          <p className="text-center text-sm text-slate-300">
            Don't have an account?{" "}
            <button
              onClick={() => navigate("/signup")}
              className="font-bold bg-linear-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent hover:underline cursor-pointer transform duration-150 active:scale-95 active:brightness-95"
            >
              Sign Up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignIn;