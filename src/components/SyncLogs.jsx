import React, { useState } from 'react';
import { Search, AlertCircle, CheckCircle, Info, RefreshCw, ChevronDown, ChevronUp, Database } from 'lucide-react';

export default function SyncLogs({ logs, setLogs }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const handleClearLogs = () => {
    if (confirm('Are you sure you want to clear sync audit history?')) {
      setLogs([]);
    }
  };

  const filteredLogs = logs
    .filter(log => {
      if (filter === 'all') return true;
      return log.status === filter;
    })
    .filter(log => {
      const q = search.toLowerCase();
      return (
        log.vendor.toLowerCase().includes(q) ||
        log.message.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q)
      );
    });

  return (
    <div className="animate-fade-in" style={styles.container}>
      <header style={styles.header}>
        <div>
          <h2 style={styles.title}>Synchronization Logs</h2>
          <p style={styles.subtitle}>Audit history of API integrations, inventory updates, and validation events.</p>
        </div>
        <button
          onClick={handleClearLogs}
          className="btn btn-secondary"
          style={styles.clearBtn}
          disabled={logs.length === 0}
        >
          Clear History
        </button>
      </header>

      {/* Filters & Search Bar */}
      <div className="glass-panel" style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={16} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search logs by vendor, action or message..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '38px', border: 'none', background: 'transparent' }}
          />
        </div>

        <div style={styles.filtersGroup}>
          <button
            onClick={() => setFilter('all')}
            style={{ ...styles.filterTab, ...(filter === 'all' ? styles.filterTabActive : {}) }}
          >
            All
          </button>
          <button
            onClick={() => setFilter('success')}
            style={{ ...styles.filterTab, ...(filter === 'success' ? styles.filterTabActive : {}) }}
          >
            Success
          </button>
          <button
            onClick={() => setFilter('warning')}
            style={{ ...styles.filterTab, ...(filter === 'warning' ? styles.filterTabActive : {}) }}
          >
            Warnings
          </button>
          <button
            onClick={() => setFilter('error')}
            style={{ ...styles.filterTab, ...(filter === 'error' ? styles.filterTabActive : {}) }}
          >
            Errors
          </button>
        </div>
      </div>

      {/* Logs Table / List */}
      <div className="glass-panel" style={styles.logsListContainer}>
        <div style={styles.tableHeader}>
          <span style={{ flex: 1, ...styles.thText }}>Status</span>
          <span style={{ flex: 2, ...styles.thText }}>Vendor</span>
          <span style={{ flex: 2, ...styles.thText }}>Sync Action</span>
          <span style={{ flex: 4, ...styles.thText }}>Message Summary</span>
          <span style={{ flex: 2, ...styles.thText }}>Timestamp</span>
          <span style={{ width: '40px' }}></span>
        </div>

        <div style={styles.logRows}>
          {filteredLogs.map((log) => {
            const isExpanded = expandedId === log.id;
            return (
              <div key={log.id} style={styles.rowWrapper}>
                <div 
                  onClick={() => toggleExpand(log.id)} 
                  style={{ 
                    ...styles.row, 
                    background: isExpanded ? 'rgba(255,255,255,0.02)' : 'transparent',
                    borderLeft: log.status === 'error' 
                      ? '3px solid var(--danger)' 
                      : log.status === 'warning' 
                        ? '3px solid var(--warning)' 
                        : '3px solid var(--success)'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    {log.status === 'success' && <span className="badge badge-success">Success</span>}
                    {log.status === 'warning' && <span className="badge badge-warning">Warning</span>}
                    {log.status === 'error' && <span className="badge badge-danger">Error</span>}
                  </div>
                  
                  <div style={{ flex: 2, fontWeight: 600, color: 'var(--text-main)', fontSize: '0.9rem' }}>
                    {log.vendor}
                  </div>

                  <div style={{ flex: 2, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {log.action}
                  </div>

                  <div style={{ flex: 4, color: 'var(--text-muted)', fontSize: '0.85rem', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', paddingRight: '10px' }}>
                    {log.message}
                  </div>

                  <div style={{ flex: 2, color: 'var(--text-dark)', fontSize: '0.8rem' }}>
                    {log.timestamp}
                  </div>

                  <div style={{ width: '40px', display: 'flex', justifyContent: 'center' }}>
                    {isExpanded ? <ChevronUp size={16} color="var(--text-dark)" /> : <ChevronDown size={16} color="var(--text-dark)" />}
                  </div>
                </div>

                {isExpanded && (
                  <div style={styles.expandedContent}>
                    <div style={styles.detailGrid}>
                      <div>
                        <span style={styles.detailLabel}>Sync Volume:</span>
                        <span style={styles.detailVal}>{log.itemsCount} products updated</span>
                      </div>
                      <div>
                        <span style={styles.detailLabel}>Trigger Method:</span>
                        <span style={styles.detailVal}>{log.method}</span>
                      </div>
                      <div>
                        <span style={styles.detailLabel}>Odoo DB Transaction:</span>
                        <span style={styles.detailVal}>Commit successful (XML-RPC)</span>
                      </div>
                    </div>
                    {log.rawPayload && (
                      <div style={styles.payloadBox}>
                        <div style={styles.payloadHeader}>
                          <span>Raw Sync Diagnostic Details</span>
                          <Database size={12} color="var(--text-dark)" />
                        </div>
                        <pre style={styles.preCode}>
                          {JSON.stringify(log.rawPayload, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {filteredLogs.length === 0 && (
            <div style={styles.emptyState}>
              <Info size={32} color="var(--text-dark)" />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '10px' }}>
                No synchronization log entries match the criteria.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: '2rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: 'var(--text-muted)',
    fontSize: '1rem',
  },
  clearBtn: {
    padding: '8px 16px',
    fontSize: '0.85rem',
    borderColor: 'rgba(239, 68, 68, 0.2)',
    color: 'var(--danger)',
    '&:hover': {
      background: 'var(--danger-glow)',
    },
  },
  filterBar: {
    padding: '0.6rem 1.2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  searchWrapper: {
    display: 'flex',
    alignItems: 'center',
    flex: 1,
    position: 'relative',
    minWidth: '280px',
  },
  searchIcon: {
    position: 'absolute',
    left: '10px',
    color: 'var(--text-dark)',
  },
  filtersGroup: {
    display: 'flex',
    gap: '4px',
    background: 'rgba(0, 0, 0, 0.2)',
    padding: '4px',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
  },
  filterTab: {
    background: 'none',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontWeight: 600,
    transition: 'var(--transition-smooth)',
  },
  filterTabActive: {
    background: 'rgba(255, 255, 255, 0.08)',
    color: 'var(--text-main)',
  },
  logsListContainer: {
    overflow: 'hidden',
  },
  tableHeader: {
    display: 'flex',
    alignItems: 'center',
    padding: '1rem 1.5rem',
    borderBottom: '1px solid var(--border-color)',
    background: 'rgba(255, 255, 255, 0.01)',
  },
  thText: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--text-dark)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  logRows: {
    display: 'flex',
    flexDirection: 'column',
  },
  rowWrapper: {
    borderBottom: '1px solid var(--border-color)',
    transition: 'var(--transition-smooth)',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    padding: '1.2rem 1.5rem',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    '&:hover': {
      background: 'rgba(255, 255, 255, 0.01)',
    },
  },
  expandedContent: {
    background: 'rgba(0, 0, 0, 0.15)',
    padding: '1.2rem 1.5rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.03)',
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '1rem',
  },
  detailLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-dark)',
    display: 'block',
    marginBottom: '2px',
  },
  detailVal: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: 500,
  },
  payloadBox: {
    background: 'rgba(0, 0, 0, 0.3)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  payloadHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    background: 'rgba(255, 255, 255, 0.02)',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '0.75rem',
    color: 'var(--text-dark)',
    fontWeight: 600,
  },
  preCode: {
    margin: 0,
    padding: '12px',
    fontSize: '0.8rem',
    color: '#818cf8',
    overflowX: 'auto',
    fontFamily: 'Consolas, monospace',
    lineHeight: '1.4',
  },
  emptyState: {
    padding: '4rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
};
