import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainMenu } from './pages/MainMenu';
import { Editor } from './pages/Editor';
import { SharedMap } from './pages/SharedMap';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainMenu />} />
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/editor" element={<Editor />} />
        <Route path="/map/:shareId" element={<SharedMap />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
