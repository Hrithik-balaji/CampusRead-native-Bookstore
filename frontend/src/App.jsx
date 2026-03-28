import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import BookDetailsPage from './pages/BookDetailsPage';
import LoginPage from './pages/LoginPage';
import CartPage from './pages/CartPage';
import AdminPage from './pages/AdminPage';
import MarketplacePage from './pages/MarketplacePage';
import AddListingPage from './pages/AddListingPage';
import ListingDetailsPage from './pages/ListingDetailsPage';
import DashboardPage from './pages/DashboardPage';

// New Academic Pages
import CourseBrowsePage from './pages/CourseBrowsePage';
import SemesterPage from './pages/SemesterPage';
import FacultyRecommendationsPage from './pages/FacultyRecommendationsPage';
import StudyGroupsPage from './pages/StudyGroupsPage';
import StudyGroupDetailsPage from './pages/StudyGroupDetailsPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import ExplorePage from './pages/ExplorePage';
import FacultyDashboardPage from './pages/FacultyDashboardPage';
import RecommendationsPage from './pages/RecommendationsPage';
import './App.css';


function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="app-shell">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/book/:id" element={<BookDetailsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/faculty/dashboard" element={<FacultyDashboardPage />} />
                
                {/* Marketplace Routes */}
                <Route path="/marketplace" element={<MarketplacePage />} />
                <Route path="/marketplace/add" element={<AddListingPage />} />
                <Route path="/marketplace/:id" element={<ListingDetailsPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                
                {/* Academic Routes */}
                <Route path="/courses" element={<CourseBrowsePage />} />
                <Route path="/semesters" element={<SemesterPage />} />
                <Route path="/faculty-picks" element={<FacultyRecommendationsPage />} />
                <Route path="/study-groups" element={<StudyGroupsPage />} />
                <Route path="/study-groups/:id" element={<StudyGroupDetailsPage />} />
                <Route path="/orders" element={<OrderTrackingPage />} />
                <Route path="/recommendations" element={<RecommendationsPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
