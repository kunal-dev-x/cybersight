import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    // Request fullscreen first
    const el = document.documentElement;
    if (el.requestFullscreen) {
      await el.requestFullscreen();
    }

    // Simulate login
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black text-green-400 font-mono p-4">
      <div className="relative bg-black/80 border border-green-500 rounded-2xl shadow-green-500/40 shadow-lg p-10 w-full max-w-md overflow-hidden group">
        {/* Neon border glow effect */}
        <div className="absolute inset-0 rounded-2xl border border-green-500 opacity-30 blur-lg group-hover:opacity-60 transition duration-500"></div>
        <h2 className="text-4xl text-center mb-8 tracking-wider font-bold text-green-300 animate-pulse">
          LOGIN ACCESS
        </h2>

        <form onSubmit={handleLogin} className="space-y-6 z-10 relative">
          <div>
            <label className="block text-green-400 mb-1">Email</label>
            <input
              type="email"
              className="w-full px-4 py-2 bg-black/60 border border-green-500 text-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hacker@cybersight.os"
              required
            />
          </div>

          <div>
            <label className="block text-green-400 mb-1">Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 bg-black/60 border border-green-500 text-green-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-green-500 text-black font-bold rounded hover:bg-green-400 shadow-green-500/40 shadow-md hover:shadow-green-500/60 transition-all duration-300"
          >
            ENTER
          </button>
        </form>
        <p className="text-xs text-green-500 mt-6 text-center">
          Unauthorized access is strictly prohibited. All activities are monitored.
        </p>

        {/* Animated glow background element */}
        <div className="absolute top-0 left-0 w-full h-full bg-green-500 opacity-10 group-hover:opacity-20 transition-all duration-500 blur-2xl"></div>
      </div>
    </div>
  );
};

export default Login;
