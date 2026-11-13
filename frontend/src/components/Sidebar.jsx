import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <span>🏥</span>
        <span>CareBase</span>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Main</div>

        {/* Patient role sees their own dashboard */}
        {user?.role === 'patient' ? (
          <NavLink to="/patient-dashboard" className="nav-link">
            📊 My Dashboard
          </NavLink>
        ) : (
          <NavLink to="/dashboard" className="nav-link">
            📊 Dashboard
          </NavLink>
        )}

        {/* Patients section — hidden from patient role */}
        {user?.role !== 'patient' && (
          <>
            <div className="nav-section-title">Patients</div>
            <NavLink to="/patients" className="nav-link">
              🏥 All Patients
            </NavLink>
            <NavLink to="/patients/new" className="nav-link">
              ➕ Add Patient
            </NavLink>
          </>
        )}

        <div className="nav-section-title">Clinical</div>

        <NavLink to="/appointments" className="nav-link">
          📅 {user?.role === 'patient' ? 'My Appointments' : 'Appointments'}
        </NavLink>
        <NavLink to="/records" className="nav-link">
          📋 {user?.role === 'patient' ? 'My Records' : 'Medical Records'}
        </NavLink>

        {/* Admin-only section: Doctor management */}
        {user?.role === 'admin' && (
          <>
            <div className="nav-section-title">Admin</div>
            <NavLink to="/doctors" className="nav-link">
              👨‍⚕️ Doctors
            </NavLink>
          </>
        )}

        <div className="nav-section-title">Account</div>
        <button
          className="nav-link btn btn-link text-start w-100 border-0"
          onClick={handleLogout}
          style={{ color: 'rgba(255,255,255,0.75)', padding: '0.65rem 1.25rem' }}
        >
          🚪 Logout
        </button>
      </nav>
    </div>
  );
}

export default Sidebar;
