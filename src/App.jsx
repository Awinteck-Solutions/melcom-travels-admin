import './App.css'
import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom'
import { GlobalProvider } from './context/GlobalContext'
import PageTransition from './components/animations/PageTransition'
import Layout from './components/Layout/Layout'
import ProtectedRoute from './components/Auth/ProtectedRoute'

// Import Auth components directly 
import LoginPage from './Features/Auth/pages/Login.pages'
import SignupPage from './Features/Auth/pages/Signup.pages'
import ProfilePage from './Features/Auth/pages/Profile.pages'
import ChangePasswordPage from './Features/Auth/pages/ChangePassword.pages'
import UpdateProfilePage from './Features/Auth/pages/UpdateProfile.pages'

// Import Dashboard and other pages
import Dashboard from './pages/Dashboard'
import Flights from './pages/Flights'
import Hotels from './pages/Hotels'
import Rides from './pages/Rides'
import Accounts from './pages/Accounts'
import Blogs from './pages/Blogs'
import FlightDeals from './pages/FlightDeals'
import CountryPlaces from './pages/CountryPlaces'
import SupportForms from './pages/SupportForms'
import Users from './pages/Users'
import Contact from './pages/Contact'
import Legal from './pages/Legal'
import FAQs from './pages/FAQs'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Unauthorized from './pages/Unauthorized'
import NotFound from './pages/NotFound'
import PrivPolicy from './pages/test'

// Component to handle page transitions
function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <PageTransition location={location.pathname} useEarthAnimation={true}>
      <Routes location={location}>  
        {/* Public Auth Routes */} 
        <Route path='/login' element={<LoginPage />} />
        <Route path='/signup' element={<SignupPage />} />
        
        {/* Protected Routes with Layout */}
        <Route path='/' element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/flights' element={
          <ProtectedRoute requiredPermissions={['view_flights', 'manage_bookings']}>
            <Layout>
              <Flights />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/hotels' element={
          <ProtectedRoute requiredPermissions={['view_hotels', 'manage_bookings']}>
            <Layout>
              <Hotels />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/rides' element={
          <ProtectedRoute requiredPermissions={['view_rides', 'manage_bookings']}>
            <Layout>
              <Rides />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/accounts' element={
          <ProtectedRoute requiredPermissions={['manage_users', 'admin']}>
            <Layout>
              <Accounts />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/blogs' element={
          <ProtectedRoute requiredPermissions={['manage_content', 'admin']}>
            <Layout>
              <Blogs />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/flight-deals' element={
          <ProtectedRoute requiredPermissions={['manage_content', 'admin']}>
            <Layout>
              <FlightDeals />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/country-places' element={
          <ProtectedRoute requiredPermissions={['manage_content', 'admin']}>
            <Layout>
              <CountryPlaces />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/support-forms' element={
          <ProtectedRoute requiredPermissions={['view_messages', 'manage_support']}>
            <Layout>
              <SupportForms />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/users' element={
          <ProtectedRoute requiredPermissions={['view_users', 'manage_users']}>
            <Layout>
              <Users />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/contact' element={
          <ProtectedRoute requiredPermissions={['view_messages', 'manage_support']}>
            <Layout>
              <Contact />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/legal' element={
          <ProtectedRoute requiredPermissions={['manage_content', 'admin']}>
            <Layout>
              <Legal />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/terms-of-service' element={
          <ProtectedRoute requiredPermissions={['manage_content', 'admin']}>
            <Layout>
              <Legal />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/privacy-policy' element={
          <ProtectedRoute requiredPermissions={['manage_content', 'admin']}>
            <Layout>
              <PrivPolicy />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/faqs' element={
          <ProtectedRoute requiredPermissions={['manage_content', 'admin']}>
            <Layout>
              <FAQs />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/reports' element={
          <ProtectedRoute requiredPermissions={['view_reports', 'admin']}>
            <Layout>
              <Reports />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/settings' element={
          <ProtectedRoute requiredPermissions={['manage_settings', 'admin']}>
            <Layout>
              <Settings />
            </Layout>
          </ProtectedRoute>
        } />
        
        {/* User Profile Routes */}
        <Route path='/profile' element={
          <ProtectedRoute>
            <Layout>
              <ProfilePage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/update-profile' element={
          <ProtectedRoute>
            <Layout>
              <UpdateProfilePage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path='/change-password' element={
          <ProtectedRoute>
            <Layout>
              <ChangePasswordPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        {/* Error Routes */}
        <Route path='/unauthorized' element={<Unauthorized />} />
        <Route path='/404' element={<NotFound />} />
        <Route path='*' element={<NotFound />} />
      </Routes>
    </PageTransition>
  );
}

function App() {
  return (
    <GlobalProvider>
      <Router>
        <AnimatedRoutes />
      </Router>
    </GlobalProvider>
  )
}

export default App
