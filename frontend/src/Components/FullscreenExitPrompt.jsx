import React, { useState } from 'react';

const FullscreenExitPrompt = ({ onClose }) => {
  const [inputPassword, setInputPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (inputPassword === 'hackme') {
      onClose();
    } else {
      setError('Incorrect password!');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 font-vt323 text-neon">
      <div className="bg-[#0a0a0a] border border-neon p-6 rounded-xl glow space-y-4 text-center">
        <h2 className="text-xl">🔐 Exit Authentication Required</h2>
        <p className="text-sm text-green-300">Please enter the password to continue.</p>
        
        <input
          type="password"
          className="w-full px-3 py-2 bg-black border border-neon rounded text-neon"
          value={inputPassword}
          onChange={(e) => setInputPassword(e.target.value)}
        />
        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          onClick={handleSubmit}
          className="mt-3 bg-green-500 text-black px-4 py-2 rounded glow hover:bg-green-500 font-bold"
        >
          UNLOCK
        </button>
      </div>
    </div>
  );
};

export default FullscreenExitPrompt;
