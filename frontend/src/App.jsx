import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import PsychologistList from './pages/PsychologistList';
import PsychologistDetail from './pages/PsychologistDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Appointments from './pages/Appointments';
import Payment from './pages/Payment';
import Messages from './pages/Messages';
import Dashboard from './pages/Dashboard';
import Guide from './pages/Guide';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/psychologues" element={<PsychologistList />} />
            <Route path="/psychologue/:id" element={<PsychologistDetail />} />
            <Route path="/connexion" element={<Login />} />
            <Route path="/inscription" element={<Register />} />
            <Route path="/rendez-vous" element={<Appointments />} />
            <Route path="/paiement/:appointmentId" element={<Payment />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/tableau-de-bord" element={<Dashboard />} />
            <Route path="/guide" element={<Guide />} />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
