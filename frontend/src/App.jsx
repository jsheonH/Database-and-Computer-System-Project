import { Routes, Route } from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import Listings from './pages/Listings'
import ListingsSearch from './pages/ListingsSearch'
import CrimesSearch from './pages/CrimesSearch'
import BoroughCrimeStats from './pages/BoroughCrimeStats'
import NeighborhoodPricing from './pages/NeighborhoodPricing'
import NeighborhoodSafetyRanking from './pages/NeighborhoodSafetyRanking'
import HostProfile from './pages/HostProfile'
import ListingSafetyScore from './pages/ListingSafetyScore'
import InvestPage from "./pages/InvestPage";
import Listing from './pages/Listing'
import Host from './pages/Host'
import Compare from './pages/CrimeAnalytics'
import Search from './pages/Search'
import Directory from './pages/Directory'
import CitywideAnalyticsDashboard from "./pages/CrimeAnalytics";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Directory />} />
      <Route path="/directory" element={<Directory />} />
      <Route path="/home" element={<Home />} />
      <Route path="/listings" element={<Listings />} />
      <Route path="/listings/search" element={<ListingsSearch />} />
      <Route path="/crimes/search" element={<CrimesSearch />} />
      <Route path="/boroughs/crime-stats" element={<BoroughCrimeStats />} />
      <Route path="/neighborhoods/pricing" element={<NeighborhoodPricing />} />
      <Route path="/neighborhoods/safety-ranking" element={<NeighborhoodSafetyRanking />} />
      <Route path="/hosts/profile" element={<HostProfile />} />
      <Route path="/listings/safety-score" element={<ListingSafetyScore />} />
      <Route path="/invest" element={<InvestPage />} />
      <Route path="/listing/:id" element={<Listing />} />
      <Route path="/host/:id" element={<Host />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/search" element={<Search />} />
      <Route path="/crime-analytics" element={<CitywideAnalyticsDashboard />} />
    </Routes>
  )
}

export default App
