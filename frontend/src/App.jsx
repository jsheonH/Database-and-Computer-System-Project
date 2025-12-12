import { Routes, Route } from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import Listings from './pages/Listings'
import InvestPage from "./pages/InvestPage";
import Listing from './pages/Listing'
import Host from './pages/Host'
import Compare from './pages/Compare'
import CitywideAnalyticsDashboard from "./pages/CrimeAnalytics";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/sign-up" element={<SignUp />} />

      {/* Protected routes require authentication to access (defaults to /sign-in) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/invest" element={<InvestPage />} />
        <Route path="/listing/:id" element={<Listing />} />
        <Route path="/host/:id" element={<Host />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/crime-analytics" element={<CitywideAnalyticsDashboard />} />
      </Route>
    </Routes>
  )
}

export default App
