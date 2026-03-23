import { Routes, Route, NavLink } from 'react-router-dom';
import { Users, UserPlus } from 'lucide-react';
import RegistrationForm from './pages/RegistrationForm';
import PeopleList from './pages/PeopleList';

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        {/* Logo */}
        <NavLink to="/" className="nav-logo">
          <div className="logo-icon">
            <Users size={18} strokeWidth={2.5} />
          </div>
          <span className="logo-text">PeopleHub</span>
          <span className="logo-badge">Beta</span>
        </NavLink>

        {/* Center navigation */}
        <div className="nav-center">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <UserPlus size={15} strokeWidth={2.2} />
            Register
          </NavLink>
          <NavLink
            to="/people"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <Users size={15} strokeWidth={2.2} />
            People
          </NavLink>
        </div>

        {/* Right side */}
        <div className="nav-right">
          <div className="nav-divider" />
          <div className="user-pill">
            <div className="user-avatar">AD</div>
            <span className="user-name">Admin</span>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<RegistrationForm />} />
          <Route path="/people" element={<PeopleList />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
