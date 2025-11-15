
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import WelcomePage from './pages/WelcomePage';
import ParentRegister from './pages/ParentRegister';
import ParentLogin from './pages/ParentLogin';
import ChildSelect from './pages/ChildSelect';
import LearningHome from './pages/LearningHome';
import AlphabetLearning from './pages/AlphabetLearning';
import NumbersLearning from './pages/NumbersLearning';
import ColorsLearning from './pages/ColorsLearning';
import AnimalsLearning from './pages/AnimalsLearning';
import ObjectsLearning from './pages/ObjectsLearning';
import InteractiveGames from './pages/InteractiveGames';
import RewardsPage from './pages/RewardsPage';
import ParentDashboard from './pages/ParentDashboard';
import { AuthProvider } from './contexts/AuthContext';
import './App.css';

/**
 * 儿童英语学习应用主组件
 * 包含路由配置和全局状态管理
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-blue-100 to-orange-100">
          <Routes>
            {/* 公开路由 */}
            <Route path="/" element={<WelcomePage />} />
            <Route path="/welcome" element={<WelcomePage />} />
            <Route path="/parent/register" element={<ParentRegister />} />
            <Route path="/parent/login" element={<ParentLogin />} />
            
            {/* 需要认证的路由 */}
            <Route path="/child/select" element={<ChildSelect />} />
            <Route path="/home" element={<LearningHome />} />
            <Route path="/learning/alphabet" element={<AlphabetLearning />} />
            <Route path="/learning/numbers" element={<NumbersLearning />} />
            <Route path="/learning/colors" element={<ColorsLearning />} />
            <Route path="/learning/animals" element={<AnimalsLearning />} />
            <Route path="/learning/objects" element={<ObjectsLearning />} />
            <Route path="/games" element={<InteractiveGames />} />
            <Route path="/rewards" element={<RewardsPage />} />
            <Route path="/parent/dashboard" element={<ParentDashboard />} />
          </Routes>
          <Toaster 
            position="top-center"
            toastOptions={{
              style: {
                background: '#87CEEB',
                color: '#fff',
                borderRadius: '20px',
                fontSize: '18px',
                padding: '16px 24px'
              }
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;