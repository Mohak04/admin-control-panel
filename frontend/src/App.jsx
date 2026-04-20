import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layout
import AdminLayout from './layouts/AdminLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import StudentProfile from './pages/StudentProfile';
import Roadmap from './pages/Roadmap';
import Internships from './pages/Internships';
import Placements from './pages/Placements';
import Courses from './pages/Courses';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1890ff', // Blue theme
          borderRadius: 8,
          colorBgContainer: '#ffffff',
          fontFamily: "'Inter', sans-serif"
        },
        components: {
          Menu: {
            itemSelectedBg: '#e6f7ff',
            itemSelectedColor: '#1890ff',
          },
          Layout: {
            headerBg: '#ffffff',
            bodyBg: '#f0f2f5'
          }
        }
      }}
    >
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="students" element={<Students />} />
              <Route path="students/:id" element={<StudentProfile />} />
              <Route path="roadmap" element={<Roadmap />} />
              <Route path="internships" element={<Internships />} />
              <Route path="placements" element={<Placements />} />
              <Route path="courses" element={<Courses />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ConfigProvider>
  );
}

export default App;
