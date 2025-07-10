import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Green_Dash from './Components/Green_Dash';
import Login from './Components/Login';
import FullscreenExitPrompt from './Components/FullscreenExitPrompt';
import Landing from './Components/Landing';

function App() {
  const [showExitPrompt, setShowExitPrompt] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setShowExitPrompt(true);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <Router>
      {showExitPrompt && <FullscreenExitPrompt onClose={() => setShowExitPrompt(false)} />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path='/login' element = {<Login />} />
        <Route path="/dashboard" element={<Green_Dash />} />
      </Routes>
    </Router>
  );
}

export default App;
