import { useAuth } from '../context/AuthContext';

function Topbar({ title }) {
  const { user } = useAuth();

  return (
    <div className="topbar">
      <h1 className="page-title">{title}</h1>
      <div className="d-flex align-items-center gap-2">
        <span className="badge bg-primary">{user?.role?.toUpperCase()}</span>
        <span className="text-secondary" style={{ fontSize: '0.9rem' }}>
          {user?.name}
        </span>
      </div>
    </div>
  );
}

export default Topbar;
