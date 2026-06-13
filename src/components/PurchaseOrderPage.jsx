import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  ShoppingBag, 
  Download, 
  Printer, 
  Mail, 
  Check, 
  Loader2, 
  ArrowLeft, 
  Calendar, 
  User, 
  DollarSign, 
  Info,
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';

export default function PurchaseOrderPage({ defaultTab = 'pos' }) {
  // --- View and Tab state ---
  const [activeTab, setActiveTab] = useState(defaultTab); // 'pos' or 'invoices'
  const [selectedDoc, setSelectedDoc] = useState(null); // PO object or null for list view

  // --- Dynamic PO and Invoice Database ---
  const [purchaseOrders, setPurchaseOrders] = useState([
    {
      id: 'po-2025-0068',
      poNo: 'PO-2025-0068',
      poDate: '21 May, 2025',
      invoiceDate: '21 May, 2025',
      dueDate: '21 June, 2025',
      billTo: {
        orgName: 'your Organization Name',
        address: '123 business park, ahmedabad',
        gstin: '25383438AFB'
      },
      vendor: {
        name: 'Infra supplies pvt ltd',
        address: '456, industrial estate, surat',
        gstin: '343434DB4523',
        email: 'billing@infrasupplies.com'
      },
      items: [
        { name: 'Ergonomic chair', qty: 25, unitPrice: 3500 },
        { name: 'Tech Core LTD', qty: 10, unitPrice: 8200 }
      ],
      status: 'Pending Payment'
    },
    {
      id: 'po-2025-0069',
      poNo: 'PO-2025-0069',
      poDate: '22 May, 2025',
      invoiceDate: '22 May, 2025',
      dueDate: '22 June, 2025',
      billTo: {
        orgName: 'your Organization Name',
        address: '123 business park, ahmedabad',
        gstin: '25383438AFB'
      },
      vendor: {
        name: 'Office Hub',
        address: '789, corporate plaza, ahmedabad',
        gstin: '247890BC1234',
        email: 'accounts@officehub.com'
      },
      items: [
        { name: 'Executive Office Desks', qty: 10, unitPrice: 8900 }
      ],
      status: 'Paid'
    }
  ]);

  // --- Interaction States ---
  const [isDownloading, setIsDownloading] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [toasts, setToasts] = useState([]);

  // --- Sync with defaultTab changes ---
  useEffect(() => {
    setActiveTab(defaultTab);
    setSelectedDoc(null);
  }, [defaultTab]);

  // --- Toast Trigger Helper ---
  const triggerToast = (message, type = 'success') => {
    const newToast = { id: Date.now(), message, type };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newToast.id));
    }, 3500);
  };

  // --- Calculations for document ---
  const getSubtotal = (doc) => {
    if (!doc) return 0;
    return doc.items.reduce((sum, item) => sum + (item.qty * item.unitPrice), 0);
  };

  // --- Action triggers ---
  const handleMarkAsPaid = (docId) => {
    setPurchaseOrders(prev => prev.map(po => {
      if (po.id === docId) {
        triggerToast(`Invoice for ${po.poNo} marked as Paid!`, 'success');
        return { ...po, status: 'Paid' };
      }
      return po;
    }));
    // If selectedDoc is open, update details view state
    setSelectedDoc(prev => prev && prev.id === docId ? { ...prev, status: 'Paid' } : prev);
  };

  const handleDownloadPDF = () => {
    setIsDownloading(true);
    triggerToast('Generating PDF layout...', 'info');
    setTimeout(() => {
      setIsDownloading(false);
      triggerToast(`PDF Invoice ${selectedDoc.poNo}.pdf downloaded successfully!`, 'success');
    }, 1500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendEmail = (e) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      triggerToast('Please provide an email address.', 'error');
      return;
    }
    setIsSendingEmail(true);
    setTimeout(() => {
      setIsSendingEmail(false);
      setShowEmailModal(false);
      triggerToast(`Invoice dispatched successfully to ${emailInput}!`, 'success');
      setEmailInput('');
    }, 1200);
  };

  const openEmailDialog = () => {
    if (selectedDoc) {
      setEmailInput(selectedDoc.vendor.email);
    }
    setShowEmailModal(true);
  };

  return (
    <div className="po-wrapper animate-fade-in" style={styles.container}>
      <style>{customCSS}</style>

      {/* Real-time Alerts Portal */}
      <div style={styles.toastContainer} className="no-print">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast-alert toast-${toast.type} animate-slide-in`} style={styles.toastItem}>
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Title Header */}
      <header style={styles.header} className="no-print">
        <div>
          <h2 style={styles.title}>Purchase Orders & Invoices</h2>
          <p style={styles.subtitle}>Audit approved PO requisitions and download dynamic invoice documentation.</p>
        </div>

        {/* View Toggle Panel Pills */}
        {!selectedDoc && (
          <div style={styles.togglePillContainer}>
            <button 
              onClick={() => setActiveTab('pos')}
              style={{ ...styles.togglePillBtn, ...(activeTab === 'pos' ? styles.togglePillActive : {}) }}
            >
              Purchase Orders
            </button>
            <button 
              onClick={() => setActiveTab('invoices')}
              style={{ ...styles.togglePillBtn, ...(activeTab === 'invoices' ? styles.togglePillActive : {}) }}
            >
              Invoices List
            </button>
          </div>
        )}
      </header>

      {/* VIEW 1: Tabbed list of documents */}
      {!selectedDoc && (
        <div className="animate-fade-in no-print" style={styles.listContainer}>
          <div className="glass-panel" style={styles.listCard}>
            <div style={styles.sectionHeaderRow}>
              <div style={styles.sectionTitle}>
                {activeTab === 'pos' ? 'Official Purchase Orders' : 'Receivables Invoices'}
              </div>
              <span className="badge badge-primary">{purchaseOrders.length} Records</span>
            </div>

            <div style={styles.tableResponsiveContainer}>
              <table style={styles.listTable}>
                <thead>
                  <tr style={styles.tableHeaderRow}>
                    <th style={styles.th}>PO Reference</th>
                    <th style={styles.th}>Vendor</th>
                    <th style={styles.th}>Issue Date</th>
                    <th style={styles.th}>Due Date</th>
                    <th style={styles.th}>Amount</th>
                    <th style={styles.th}>Status</th>
                    <th style={{ ...styles.th, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseOrders.map(po => {
                    const sub = getSubtotal(po);
                    const cgst = Math.round(sub * 0.09);
                    const sgst = Math.round(sub * 0.09);
                    const total = sub + cgst + sgst;
                    return (
                      <tr key={po.id} style={styles.tr}>
                        <td style={{ ...styles.td, fontWeight: 'bold', color: '#ffffff' }}>{po.poNo}</td>
                        <td style={styles.td}>{po.vendor.name}</td>
                        <td style={styles.td}>{po.poDate}</td>
                        <td style={styles.td}>{po.dueDate}</td>
                        <td style={{ ...styles.td, fontWeight: '600', color: '#ffffff' }}>
                          ${total.toLocaleString()}
                        </td>
                        <td style={styles.td}>
                          <span className={`badge-status status-${po.status.replace(' ', '-').toLowerCase()}`}>
                            {po.status}
                          </span>
                        </td>
                        <td style={{ ...styles.td, textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                            <button 
                              onClick={() => setSelectedDoc(po)}
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '0.8rem', gap: '4px' }}
                            >
                              <FileText size={13} /> View Sheet
                            </button>
                            {po.status !== 'Paid' && (
                              <button 
                                onClick={() => handleMarkAsPaid(po.id)}
                                className="btn btn-primary"
                                style={{ padding: '6px 12px', fontSize: '0.8rem', background: 'rgba(16, 185, 129, 0.15)', borderColor: 'rgba(16, 185, 129, 0.3)', color: '#34d399' }}
                              >
                                Mark Paid
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: Detailed Document View Sheet */}
      {selectedDoc && (
        <div className="animate-fade-in doc-sheet-view-wrapper" style={styles.docViewLayout}>
          
          {/* Navigation Back Bar */}
          <div style={styles.backBar} className="no-print">
            <button onClick={() => setSelectedDoc(null)} style={styles.backBtn}>
              <ArrowLeft size={16} />
              <span>Back to Records</span>
            </button>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-dark)' }}>
              Viewing document details for {selectedDoc.poNo}
            </span>
          </div>

          {/* Action Header row */}
          <div style={styles.docActionsHeader} className="no-print">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <h3 style={{ fontSize: '1.25rem', color: '#ffffff', margin: 0 }}>Purchase Order & Invoice</h3>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>PO-2024-auto-generated after approval</span>
            </div>
            
            <div style={styles.actionBtnGrid}>
              <button 
                onClick={handleDownloadPDF} 
                disabled={isDownloading}
                className="document-action-btn"
              >
                {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                <span>Download PDF</span>
              </button>

              <button onClick={handlePrint} className="document-action-btn">
                <Printer size={14} />
                <span>Print</span>
              </button>

              <button onClick={openEmailDialog} className="document-action-btn">
                <Mail size={14} />
                <span>Email Invoice</span>
              </button>
            </div>
          </div>

          {/* Core Printable Invoice Document Sheet */}
          <div className="glass-panel print-invoice-sheet" style={styles.invoiceSheet}>
            
            {/* Header Address coordinates */}
            <div style={styles.invoiceHeaderGrid}>
              <div>
                <span style={styles.invoiceMetaLabel}>Bill To:</span>
                <h4 style={styles.invoiceNameText}>{selectedDoc.billTo.orgName}</h4>
                <p style={styles.invoiceAddressText}>{selectedDoc.billTo.address}</p>
                <div style={{ ...styles.invoiceAddressText, marginTop: '4px', fontWeight: 'bold' }}>
                  GSTIN: {selectedDoc.billTo.gstin}
                </div>
              </div>
              <div>
                <span style={styles.invoiceMetaLabel}>Vendor:</span>
                <h4 style={styles.invoiceNameText}>{selectedDoc.vendor.name}</h4>
                <p style={styles.invoiceAddressText}>{selectedDoc.vendor.address}</p>
                <div style={{ ...styles.invoiceAddressText, marginTop: '4px', fontWeight: 'bold' }}>
                  GSTIN: {selectedDoc.vendor.gstin}
                </div>
              </div>
            </div>

            <div style={styles.invoiceDivider} />

            {/* Meta details details */}
            <div style={styles.invoiceMetaGrid}>
              <div>
                <div style={styles.metaRowItem}>
                  <span style={styles.metaLabel}>PO Number:</span>
                  <span style={styles.metaValue}>{selectedDoc.poNo}</span>
                </div>
                <div style={styles.metaRowItem}>
                  <span style={styles.metaLabel}>PO Date:</span>
                  <span style={styles.metaValue}>{selectedDoc.poDate}</span>
                </div>
              </div>
              <div>
                <div style={styles.metaRowItem}>
                  <span style={styles.metaLabel}>Invoice Date:</span>
                  <span style={styles.metaValue}>{selectedDoc.invoiceDate}</span>
                </div>
                <div style={styles.metaRowItem}>
                  <span style={styles.metaLabel}>Due Date:</span>
                  <span style={styles.metaValue}>{selectedDoc.dueDate}</span>
                </div>
              </div>
            </div>

            <div style={styles.invoiceDivider} />

            {/* Pricing Table */}
            <div style={styles.tableResponsiveContainer}>
              <table style={styles.listTable}>
                <thead>
                  <tr style={styles.tableHeaderRow}>
                    <th style={{ ...styles.th, color: '#ffffff' }}>Item / Description</th>
                    <th style={{ ...styles.th, color: '#ffffff', width: '15%', textAlign: 'right' }}>Qty</th>
                    <th style={{ ...styles.th, color: '#ffffff', width: '20%', textAlign: 'right' }}>Unit Price</th>
                    <th style={{ ...styles.th, color: '#ffffff', width: '20%', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDoc.items.map((item, idx) => (
                    <tr key={idx} style={styles.tr}>
                      <td style={{ ...styles.td, fontWeight: '500', color: '#ffffff' }}>{item.name}</td>
                      <td style={{ ...styles.td, textAlign: 'right' }}>{item.qty}</td>
                      <td style={{ ...styles.td, textAlign: 'right' }}>${item.unitPrice.toLocaleString()}</td>
                      <td style={{ ...styles.td, textAlign: 'right', fontWeight: 'bold', color: '#ffffff' }}>
                        ${(item.qty * item.unitPrice).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  
                  {/* Totals Section */}
                  <tr style={{ border: 'none' }}>
                    <td colSpan="2" style={{ border: 'none' }}></td>
                    <td style={{ ...styles.td, border: 'none', textAlign: 'right', color: 'var(--text-muted)' }}>Subtotal</td>
                    <td style={{ ...styles.td, border: 'none', textAlign: 'right', fontWeight: 'bold', color: '#ffffff' }}>
                      ${getSubtotal(selectedDoc).toLocaleString()}
                    </td>
                  </tr>

                  <tr style={{ border: 'none' }}>
                    <td colSpan="2" style={{ border: 'none' }}></td>
                    <td style={{ ...styles.td, border: 'none', textAlign: 'right', color: 'var(--text-muted)' }}>CGST (9%)</td>
                    <td style={{ ...styles.td, border: 'none', textAlign: 'right', color: '#ffffff' }}>
                      ${Math.round(getSubtotal(selectedDoc) * 0.09).toLocaleString()}
                    </td>
                  </tr>

                  <tr style={{ border: 'none' }}>
                    <td colSpan="2" style={{ border: 'none' }}></td>
                    <td style={{ ...styles.td, border: 'none', textAlign: 'right', color: 'var(--text-muted)' }}>SGST (9%)</td>
                    <td style={{ ...styles.td, border: 'none', textAlign: 'right', color: '#ffffff' }}>
                      ${Math.round(getSubtotal(selectedDoc) * 0.09).toLocaleString()}
                    </td>
                  </tr>

                  <tr style={{ border: 'none' }}>
                    <td colSpan="2" style={{ border: 'none' }}></td>
                    <td style={{ ...styles.td, border: 'none', textAlign: 'right', borderTop: '1px solid rgba(255,255,255,0.08)', fontWeight: 'bold', color: '#ffffff' }}>Grand Total</td>
                    <td style={{ ...styles.td, border: 'none', textAlign: 'right', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '1.15rem', fontWeight: 'bold', color: '#ffffff' }}>
                      ${(
                        getSubtotal(selectedDoc) + 
                        Math.round(getSubtotal(selectedDoc) * 0.09) * 2
                      ).toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer status bar */}
            <div style={styles.invoiceFooterBar}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-dark)' }}>Status:</span>
                <span className={`badge-status status-${selectedDoc.status.replace(' ', '-').toLowerCase()}`}>
                  {selectedDoc.status}
                </span>
              </div>
              
              {selectedDoc.status !== 'Paid' && (
                <button 
                  onClick={() => handleMarkAsPaid(selectedDoc.id)}
                  style={styles.markPaidLink}
                  className="no-print"
                >
                  Mark as Paid
                </button>
              )}
            </div>

          </div>

        </div>
      )}

      {/* Email Invoice Modal overlay */}
      {showEmailModal && (
        <div style={styles.modalOverlay} className="no-print">
          <div className="glass-panel animate-fade-in" style={styles.modalContent}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '1.2rem' }}>
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1.1rem' }}>Dispatch Invoice via Email</h3>
              <button style={styles.closeBtn} onClick={() => setShowEmailModal(false)}>
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSendEmail} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', textAlign: 'left' }}>
                <label style={styles.label}>Recipient Vendor Email</label>
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="e.g. finance@vendor.com"
                  required
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={isSendingEmail}
              >
                {isSendingEmail ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                <span>{isSendingEmail ? 'Sending...' : 'Send Invoice'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// Scoped custom CSS rules for printable sheets and layouts
const customCSS = `
  .document-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #ffffff;
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .document-action-btn:hover {
    background: rgba(99, 102, 241, 0.1);
    border-color: rgba(99, 102, 241, 0.3);
    transform: translateY(-2px);
  }

  .document-action-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Status Colors */
  .badge-status.status-pending-payment {
    background: rgba(245, 158, 11, 0.12);
    color: #fbbf24;
    border: 1px solid rgba(245, 158, 11, 0.2);
  }

  .badge-status.status-paid {
    background: rgba(16, 185, 129, 0.12);
    color: #10b981;
    border: 1px solid rgba(16, 185, 129, 0.2);
  }

  /* Print Media Layout Customization */
  @media print {
    /* Hide background wrapper elements, sidebar and action buttons */
    body {
      background: white !important;
      color: black !important;
    }
    
    .no-print, 
    aside, 
    header,
    .no-print * {
      display: none !important;
      height: 0 !important;
      padding: 0 !important;
      margin: 0 !important;
    }

    .main-content {
      padding: 0 !important;
      margin: 0 !important;
    }

    /* Target document sheet specifically for clean print formats */
    .print-invoice-sheet {
      position: absolute !important;
      left: 0 !important;
      top: 0 !important;
      width: 100% !important;
      background: white !important;
      color: #000000 !important;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
      margin: 0 !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }

    .print-invoice-sheet th,
    .print-invoice-sheet td,
    .print-invoice-sheet h4,
    .print-invoice-sheet span,
    .print-invoice-sheet p {
      color: #000000 !important;
    }

    .print-invoice-sheet line {
      stroke: #cccccc !important;
    }

    .tableHeaderRow {
      background: #f3f4f6 !important;
      border-bottom: 2px solid #000000 !important;
    }
  }
`;

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  toastContainer: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    zIndex: 99999,
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    pointerEvents: 'none',
  },
  toastItem: {
    // Defined in .toast-alert
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  title: {
    fontSize: '2rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    marginBottom: '0.4rem',
  },
  subtitle: {
    color: 'var(--text-muted)',
    fontSize: '1rem',
  },
  togglePillContainer: {
    display: 'flex',
    background: 'rgba(0,0,0,0.25)',
    padding: '4px',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.05)',
  },
  togglePillBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    padding: '6px 14px',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  togglePillActive: {
    background: 'rgba(255,255,255,0.06)',
    color: '#ffffff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  listContainer: {
    display: 'flex',
    flexDirection: 'column',
  },
  listCard: {
    padding: '2rem',
  },
  sectionHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.2rem',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    paddingBottom: '12px',
  },
  sectionTitle: {
    fontSize: '1.15rem',
    fontWeight: 600,
    color: 'var(--text-main)',
    margin: 0,
  },
  tableResponsiveContainer: {
    width: '100%',
    overflowX: 'auto',
    background: 'rgba(0, 0, 0, 0.15)',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
  },
  listTable: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeaderRow: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    background: 'rgba(255, 255, 255, 0.02)',
  },
  th: {
    textAlign: 'left',
    padding: '12px 14px',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--text-dark)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tr: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
    transition: 'background 0.2s ease',
  },
  td: {
    padding: '12px 14px',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    verticalAlign: 'middle',
  },
  docViewLayout: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  backBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: 'none',
    border: 'none',
    color: '#ffffff',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  docActionsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    background: 'rgba(16, 18, 27, 0.4)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '16px',
    padding: '1.2rem 1.8rem',
  },
  actionBtnGrid: {
    display: 'flex',
    gap: '10px',
  },
  invoiceSheet: {
    padding: '2.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  invoiceHeaderGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
  },
  invoiceMetaLabel: {
    display: 'block',
    fontSize: '0.75rem',
    color: 'var(--text-dark)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '6px',
  },
  invoiceNameText: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#ffffff',
    margin: '0 0 4px 0',
  },
  invoiceAddressText: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    margin: 0,
    lineHeight: '1.4',
  },
  invoiceDivider: {
    height: '1px',
    background: 'rgba(255,255,255,0.06)',
    width: '100%',
  },
  invoiceMetaGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
  },
  metaRowItem: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.88rem',
    marginBottom: '8px',
  },
  metaLabel: {
    color: 'var(--text-muted)',
    fontWeight: 500,
  },
  metaValue: {
    color: '#ffffff',
    fontWeight: 600,
  },
  invoiceFooterBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '1.5rem',
    borderTop: '1px solid rgba(255,255,255,0.06)',
    paddingTop: '1.2rem',
  },
  markPaidLink: {
    background: 'none',
    border: 'none',
    color: 'var(--primary)',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    textDecoration: 'underline',
  },

  // Modals
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(7,8,13,0.7)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99999,
  },
  modalContent: {
    width: '90%',
    maxWidth: '400px',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '4px',
  },
  label: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: 500,
  }
};
