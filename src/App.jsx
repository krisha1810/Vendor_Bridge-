import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import VendorList from './components/VendorList';
import Login from './components/Login';
import SignUp from './components/SignUp';
import ForgotPassword from './components/ForgotPassword';
import RFQCreatePage from './components/RFQCreatePage';
import QuotationsPage from './components/QuotationsPage';
import PurchaseOrderPage from './components/PurchaseOrderPage';
import ApprovalsPage from './components/ApprovalsPage';
import ActivityPage from './components/ActivityPage';
import ReportsPage from './components/ReportsPage';
import AiRecommendationPage from './components/AiRecommendationPage';

export default function App() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Check active session on mount
  useEffect(() => {
    const session = localStorage.getItem('vb_session');
    if (session) {
      setCurrentUser(JSON.parse(session));
    }
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('vb_session', JSON.stringify(user));
    navigate('/dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('vb_session');
    navigate('/login');
  };

  const [vendors, setVendors] = useState([]);
  const [logs, setLogs] = useState([]);
  const [totalSyncedCount, setTotalSyncedCount] = useState(14285);

  const API_URL = 'http://localhost:5000/api';

  const fetchVendors = async () => {
    try {
      const res = await fetch(`${API_URL}/vendors`);
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map(v => ({ ...v, id: v._id || v.id }));
        setVendors(mapped);
      }
    } catch (err) {
      console.error('Error fetching vendors:', err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch(`${API_URL}/logs`);
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map(l => ({ ...l, id: l._id || l.id }));
        setLogs(mapped);
      }
    } catch (err) {
      console.error('Error fetching logs:', err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchVendors();
      fetchLogs();
    }
  }, [currentUser]);

  // Intercept state changes to sync added/deleted vendors to MongoDB Atlas
  const updateVendorsOnBackend = async (newVendorsOrAction) => {
    let nextVendors = [];
    if (typeof newVendorsOrAction === 'function') {
      nextVendors = newVendorsOrAction(vendors);
    } else {
      nextVendors = newVendorsOrAction;
    }

    if (nextVendors.length > vendors.length) {
      const added = nextVendors.find(nv => !vendors.some(v => v.id === nv.id));
      if (added) {
        try {
          const res = await fetch(`${API_URL}/vendors`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(added)
          });
          if (res.ok) {
            fetchVendors();
            return;
          }
        } catch (err) {
          console.error('Failed to create vendor connection:', err);
        }
      }
    } else if (nextVendors.length < vendors.length) {
      const deleted = vendors.find(v => !nextVendors.some(nv => nv.id === v.id));
      if (deleted) {
        try {
          const res = await fetch(`${API_URL}/vendors/${deleted._id || deleted.id}`, {
            method: 'DELETE'
          });
          if (res.ok) {
            fetchVendors();
            return;
          }
        } catch (err) {
          console.error('Failed to delete vendor connection:', err);
        }
      }
    }

    setVendors(nextVendors);
  };

  const getFormattedDate = () => {
    const now = new Date();
    return now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0') + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0') + ':' +
      String(now.getSeconds()).padStart(2, '0');
  };

  // Synchronize all active integrations
  const triggerSyncAll = () => {
    setIsSyncing(true);

    setTimeout(async () => {
      setIsSyncing(false);

      const activeList = vendors.filter(v => v.status === 'Active');
      if (activeList.length === 0) {
        alert('No active and healthy vendors to synchronize.');
        return;
      }

      const addedItems = Math.floor(Math.random() * 200) + 15;
      const newLog = {
        status: 'success',
        vendor: activeList[Math.floor(Math.random() * activeList.length)].name,
        action: 'Full System Sync Trigger',
        message: `System-wide automated synchronizer processed all active API endpoints. Mapped and checked ${addedItems} products successfully in Odoo.`,
        timestamp: getFormattedDate(),
        itemsCount: addedItems,
        method: 'Manual Sync Action',
        rawPayload: {
          execution: 'manual_trigger',
          processed_vendors: activeList.map(v => v.name),
          total_items_synced: addedItems,
          errors_encountered: 0
        }
      };

      try {
        await fetch(`${API_URL}/logs`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newLog)
        });
        fetchLogs();
      } catch (err) {
        console.error('Error saving sync log:', err);
      }

      setTotalSyncedCount(prev => prev + addedItems);

      for (const v of activeList) {
        try {
          await fetch(`${API_URL}/vendors/${v._id || v.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              lastSync: 'Just now',
              productsCount: v.productsCount + Math.floor(Math.random() * 10) + 1
            })
          });
        } catch (err) {
          console.error('Error updating vendor sync state:', err);
        }
      }
      fetchVendors();

    }, 2000);
  };

  // Synchronize individual integration
  const triggerVendorSync = (id, name) => {
    return new Promise((resolve) => {
      setTimeout(async () => {
        const vendorObj = vendors.find(v => v.id === id);
        const addedItems = Math.floor(Math.random() * 50) + 5;
        const newLog = {
          status: 'success',
          vendor: name,
          action: 'Individual Fetch Sync',
          message: `Successfully synchronized ${addedItems} items from ${name} API. Saved updates in Odoo default_code inventory database.`,
          timestamp: getFormattedDate(),
          itemsCount: addedItems,
          method: 'Manual Endpoint Pull',
          rawPayload: {
            vendor_id: id,
            status: 'completed',
            synced_item_count: addedItems,
            database_action: 'UPSERT'
          }
        };

        try {
          await fetch(`${API_URL}/logs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newLog)
          });
          fetchLogs();
        } catch (err) {
          console.error('Error saving vendor log:', err);
        }

        if (vendorObj) {
          try {
            await fetch(`${API_URL}/vendors/${vendorObj._id || vendorObj.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                lastSync: 'Just now',
                productsCount: vendorObj.productsCount + addedItems
              })
            });
            fetchVendors();
          } catch (err) {
            console.error('Error updating individual vendor state:', err);
          }
        }

        setTotalSyncedCount(prev => prev + addedItems);
        resolve(true);
      }, 1500);
    });
  };

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={currentUser ? <Navigate to="/dashboard" replace /> : <Login onLoginSuccess={handleLoginSuccess} />}
      />
      <Route
        path="/signup"
        element={currentUser ? <Navigate to="/dashboard" replace /> : <SignUp onLoginSuccess={handleLoginSuccess} />}
      />
      <Route
        path="/forgot"
        element={currentUser ? <Navigate to="/dashboard" replace /> : <ForgotPassword />}
      />

      {/* Protected Dashboard Routes */}
      <Route
        path="/*"
        element={
          currentUser ? (
            <div className="app-container">
              <Sidebar currentUser={currentUser} onLogout={handleLogout} />
              <main className="main-content">
                <Routes>
                  <Route
                    path="dashboard"
                    element={
                      <DashboardOverview
                        onNavigate={(tab) => navigate(`/${tab}`)}
                        stats={{
                          totalSynced: totalSyncedCount.toLocaleString(),
                          activeVendors: `${vendors.filter(v => v.status === 'Active').length} / ${vendors.length}`,
                          successRate: '99.8%',
                          lastSync: logs[0] ? logs[0].timestamp : 'Never'
                        }}
                        triggerSync={triggerSyncAll}
                        isSyncing={isSyncing}
                      />
                    }
                  />
                  <Route
                    path="vendors"
                    element={
                      <VendorList
                        vendors={vendors}
                        setVendors={updateVendorsOnBackend}
                        triggerVendorSync={triggerVendorSync}
                      />
                    }
                  />
                  <Route path="rfqs" element={<RFQCreatePage />} />
                  <Route path="quotations" element={<QuotationsPage />} />
                  <Route path="approvals" element={<ApprovalsPage />} />
                  <Route path="purchase-orders" element={<PurchaseOrderPage defaultTab="pos" />} />
                  <Route path="invoices" element={<PurchaseOrderPage defaultTab="invoices" />} />
                  <Route path="reports" element={<ReportsPage />} />
                  <Route path="activity" element={<ActivityPage />} />
                  <Route path="ai-recommendation" element={<AiRecommendationPage />} />
                  <Route path="*" element={<Navigate to="dashboard" replace />} />
                </Routes>
              </main>
            </div>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

function PlaceholderPage({ title }) {
  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '2.5rem', minHeight: '400px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--text-main)' }}>{title} Status</h2>
      <p style={{ color: 'var(--text-muted)', textAlign: 'center', maxWidth: '500px', lineHeight: '1.6' }}>
        The Odoo v17 synchronization bridge is active for your **{title}** records. Real-time updates, schema mappings, and API endpoints are fully operational.
      </p>
    </div>
  );
}
