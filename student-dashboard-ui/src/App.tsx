import { AuthProvider, useAuth } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import FileUpload from './pages/FileUpload';

function AppContent() {
  const { isLoggedIn, isFilesUploaded } = useAuth();
  
  if (!isLoggedIn) {
    return <Login />;
  }
  
  if (!isFilesUploaded) {
    return <FileUpload />;
  }
  
  return <Dashboard />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;