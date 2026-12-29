
import { Routes, Route } from "react-router-dom";
import HomeSEO from "./HomeSEO";
import Navbar from "./components/Navbar/navbar";
import Hero from "./components/Hero/hero";
import About from "./components/About/about";
import Services from "./components/Service/service";
import Clients from "./components/Products/product";
import Vision from "./components/Visionmission/visionmission";
import Banner from "./components/Banner/banner";
import Contact from "./components/Contact/contact";
import VisitorTracker from "./pages/VisitorTracker/visitortracker";
import AdminLogin from "./pages/Admin/adminlogin";
import AdminDashboard from "./pages/Admin/admindashboard";
import Serve from "./components/Serve/serve";
import ScrollToTop from "./components/Navbar/ScrollToTop";
import Career from "./pages/Career/career";
import CompanyOverview from "./pages/companyoverview/overview";
import Journey from "./pages/Journey/journey";
import MiningEarthwork from "./pages/EarthworkMining/earthwork";
import CoalSupply from "./pages/CoalSupply/coalsupply";
import DieselSupply from "./pages/DieselSupply/dieselsupply";
import AutoParts from "./pages/Autoparts/autoparts";
import NotFound from "./pages/404/notfound";
import Fleet from "./components/Fleets/fleets";
import MiningTransportation from "./pages/miningandtransportation/miningandtransportation";
import SEO from "./components/SEO/SEO";
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/react"
import NewYearPopup from "./components/NewYearPopup/NewYearPopup";


function HomePage() {
  return (
    <>
      <main>
        <SpeedInsights />
        <Analytics/>
        <Hero />
        <About />
        <Fleet/>
        <Banner />
        <Vision />
        <Services />
        <Clients />
        <Serve/>
        <Contact />
      </main>
    </>
  );
}

function App() {
  return (
   <>
    <NewYearPopup/>
    <SpeedInsights />
    
    <Analytics/>
    <Navbar />
    <ScrollToTop/>
    <VisitorTracker/>
    <Routes>
      <Route path="/" element={
        <>
          <HomeSEO/> 
          <HomePage/> 
        </>}
      />
      
      <Route path="/about" element={<CompanyOverview />} />
      <Route path="/services" element={
        <>
          <SEO
            title="Mining, Transportation & Automotive Services | Samarveer"
            description="Explore Samarveer's mining, overburden removal, coal and fly ash transportation, fuel supply and commercial vehicle product services."
            path="/services"
          />
          <Services />
        </>
      } />
      <Route path="/journey" element={<Journey/>}/>
      <Route path="/mining-transportation/overburden-removal" element={<MiningEarthwork/>} />
      <Route path="/mining-transportation/coal-supply-and-trading" element={<CoalSupply />} />
      <Route path="/mining-transportation/diesel-and-fuel-supply" element={<DieselSupply/>} />
      <Route path="/career" element={<Career/>}/>
      <Route path="/autoparts-and-lubricants" element={<AutoParts/>}/>
      <Route path="/contact" element={
        <>
          <SEO
            title="Contact Samarveer Auto & Lubes Pvt. Ltd. | Mining & Industrial Service Enquiries"
            description="Contact Samarveer for mining, overburden removal, coal transportation, fuel supply and automotive product enquiries."
            path="/contact"
          />
          <Contact />
        </>
      }/>
      <Route path="/mining-transportation" element={<MiningTransportation/>}/>
      <Route path="/admin" element={
        <>
          <SEO title="Admin Login | Samarveer" description="Samarveer website administration." noIndex />
          <AdminLogin />
        </>
      } />

      <Route
        path="/admin/dashboard"
        element={
          <>
            <SEO title="Admin Dashboard | Samarveer" description="Samarveer administration dashboard." noIndex />
            <AdminDashboard />
          </>
        }
      />
      <Route path="/location" element={
        <>
          <SEO
            title="Samarveer Operational Locations"
            description="Information about Samarveer's service locations and operational network."
            path="/location"
            noIndex
          />
          <Serve />
        </>
      }/>

      <Route
        path="*"
        element={<NotFound/>}
      />
    </Routes>
   </>
  );
}

export default App;
