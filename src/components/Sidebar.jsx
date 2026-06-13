import React from 'react';
import { LayoutDashboard, Users, FileText, LogOut, CheckSquare, ShoppingBag, BarChart3, Activity, Sparkles } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import logo1Img from '../assets/logo1.png';

export default function Sidebar({ currentUser, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'vendors', label: 'Vendors', icon: Users },
    { id: 'rfqs', label: "RFQ's", icon: FileText },
    { id: 'quotations', label: 'Quotations', icon: FileText },
    { id: 'approvals', label: 'Approvals', icon: CheckSquare },
    { id: 'purchase-orders', label: 'Purchase orders', icon: ShoppingBag },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'ai-recommendation', label: 'AI Recommender', icon: Sparkles }
  ];

  const getRoleBadgeClass = (role) => {
    if (role === 'admin') return 'badge-success';
    if (role === 'officer') return 'badge-primary';
    return 'badge-warning';
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logoContainer}>
        <img 
          src={logo1Img} 
          alt="Vendor Bridge" 
          style={{ height: '65px', width: 'auto', objectFit: 'contain', display: 'block' }} 
        />
      </div>

      <nav style={styles.nav}>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={`/${item.id}`}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              style={{ ...styles.navButton, textDecoration: 'none' }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Session Profile Card */}
      {currentUser && (
        <div className="glass-panel" style={styles.userCard}>
          <div style={styles.userMain}>
            <div style={styles.userAvatar}>
              {currentUser.firstName[0]}{currentUser.lastName[0]}
            </div>
            <div style={styles.userInfo}>
              <div style={styles.userName}>{currentUser.firstName} {currentUser.lastName}</div>
              <span className={`badge ${getRoleBadgeClass(currentUser.role)}`} style={{ fontSize: '0.6rem', padding: '2px 6px', marginTop: '2px' }}>
                {currentUser.role}
              </span>
            </div>
          </div>
          <button 
            onClick={onLogout} 
            style={styles.logoutBtn}
            title="Log out from dashboard"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </aside>
  );
}

const styles = {
  sidebar: {
    width: '260px',
    background: 'var(--bg-sidebar)',
    backdropFilter: 'var(--glass-blur)',
    borderRight: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    padding: '2rem 1.2rem',
    height: '100vh',
    position: 'sticky',
    top: 0,
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '2.5rem',
    paddingLeft: '44px',
  },
  logoIcon: {
    background: 'rgba(99, 102, 241, 0.1)',
    border: '1px solid rgba(99, 102, 241, 0.2)',
    padding: '8px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    letterSpacing: '-0.02em',
    lineHeight: '1.2',
  },
  logoSubText: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    fontWeight: 500,
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1,
    overflowY: 'auto',
    paddingRight: '6px',
    marginBottom: '1rem',
  },
  navButton: {
    width: '100%',
    background: 'none',
    border: 'none',
    textAlign: 'left',
    fontFamily: 'inherit',
    fontSize: '0.95rem',
  },
  userCard: {
    padding: '1rem',
    marginBottom: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  userMain: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  userAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    fontSize: '0.85rem',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  userName: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--text-main)',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    maxWidth: '150px',
  },
  logoutBtn: {
    background: 'rgba(239, 68, 68, 0.05)',
    border: '1px solid rgba(239, 68, 68, 0.15)',
    borderRadius: '8px',
    color: 'var(--danger)',
    padding: '8px 12px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    transition: 'var(--transition-smooth)',
    width: '100%',
  },
  statusCard: {
    padding: '1rem',
    marginTop: 'auto',
  },
  statusHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.8rem',
  },
  odooLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  odooLabelText: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--text-main)',
  },
  statusDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  statusRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
  },
  statusLabel: {
    color: 'var(--text-dark)',
  },
  statusValue: {
    color: 'var(--text-muted)',
    fontWeight: 500,
  },
};
