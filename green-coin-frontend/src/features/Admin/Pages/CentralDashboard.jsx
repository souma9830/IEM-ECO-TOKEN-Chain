import React, { useState } from 'react';
import BasicdataCard from '../components/BasicdataCard';
import { 
  LayoutDashboard, 
  Users, 
  MapPin, 
  Recycle, 
  Banknote, 
  Plus, 
  X, 
  Loader2, 
  Trash2, 
  Search, 
  Maximize2 
} from 'lucide-react';
import useCentralAdmin from '../hooks/useCentralAdmin';
import { createPanchayat, getPanchayatDetails, updatePanchayatStatus } from '../services/central.service';
import { useQuery } from '@tanstack/react-query';
import "../styles/dashboard.style.scss";
import "../styles/central_dashboard.style.scss";

function CentralDashboard() {
  const { stats, panchayats, dustbins, isLoading, refetchAll } = useCentralAdmin();
  
  // Registration Form State
  const [formData, setFormData] = useState({ name: '', region: '', contactEmail: '', location: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  
  // Drilldown Modal State
  const [selectedPanchayatId, setSelectedPanchayatId] = useState(null);
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'bins'

  // Selected Dustbin State for Map
  const [selectedBin, setSelectedBin] = useState(null);

  // Fetch Panchayat Details for Drilldown
  const { data: detailsData, isLoading: isDetailsLoading } = useQuery({
    queryKey: ["panchayatDetails", selectedPanchayatId],
    queryFn: () => getPanchayatDetails(selectedPanchayatId),
    enabled: !!selectedPanchayatId,
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegisterPanchayat = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    try {
      await createPanchayat(formData);
      setFormData({ name: '', region: '', contactEmail: '', location: '' });
      refetchAll();
      alert("Panchayat registered successfully!");
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to register Panchayat");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePanchayatStatus = async (id, status, e) => {
    e.stopPropagation();
    try {
      await updatePanchayatStatus(id, status);
      refetchAll();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to update status to ${status}`);
    }
  };

  // Helper to determine dustbin status color
  const getBinStatusClass = (bin) => {
    if (bin.status === 'offline') return 'offline';
    const fill = bin.fillLevel || 0;
    if (fill >= 90) return 'critical';
    if (fill >= 70) return 'warning';
    return 'normal';
  };

  if (isLoading) return <div className="loading-state">Loading Central Government Dashboard...</div>;

  const drilldownData = detailsData?.data;

  return (
    <div className='central-dashboard-container'>
      
      {/* HEADER */}
      <div className="dashboard-header">
        <div>
          <h2>Central Government <span>Overview</span></h2>
          <p className="subtitle">Real-time civic monitoring and analytical overview of all Panchayat areas.</p>
        </div>
      </div>

      {/* METRICS */}
      <div className='basic-data'>
        <BasicdataCard icon={<MapPin size={30} />} title="Total Panchayats" value={stats?.totalPanchayats || 0} text="Registered local bodies" />
        <BasicdataCard icon={<Users size={30} />} title="Total Citizens" value={stats?.totalUsers || 0} text="Active user count" />
        <BasicdataCard color={"green"} icon={<LayoutDashboard size={30} />} title="Deployed Dustbins" value={stats?.totalDustbins || 0} text="Smart IoT waste bins" />
        <BasicdataCard color={"yellow"} icon={<Recycle size={30} />} title="Total Waste" value={(stats?.totalWasteGram / 1000).toFixed(2) + " kg"} text="Waste collected across regions" />
        <BasicdataCard color={"yellow"} icon={<Banknote size={30} />} title="Total GreenCoins" value={stats?.totalGreenCoin || 0} text="Reward tokens distributed" />
      </div>

      {/* MAP & REGISTER FORM SECTION */}
      <div className="main-layout">
        
        {/* MAP VISUALIZATION */}
        <div className="map-card">
          <h3>Centralized Smart Dustbin Map</h3>
          <div className="map-wrapper">
            <div className="map-grid-bg"></div>
            
            {/* Render mock/real dustbin locations onto simulated 2D map */}
            {dustbins && dustbins.map((bin, index) => {
              // Generate coordinates based on bin ID hash so they stay in fixed spots
              const hashCode = bin._id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
              const left = 15 + (hashCode % 70); // Keep between 15% and 85%
              const top = 15 + ((hashCode >> 2) % 70); // Keep between 15% and 85%

              return (
                <div 
                  key={bin._id}
                  className={`map-pin ${getBinStatusClass(bin)}`}
                  style={{ left: `${left}%`, top: `${top}%` }}
                  onClick={() => setSelectedBin(bin)}
                  title={`${bin.name} (${bin.location || 'Unknown location'})`}
                />
              );
            })}

            {!dustbins || dustbins.length === 0 && (
              <p style={{ color: '#94a3b8', zIndex: 1 }}>No active bins to display on map.</p>
            )}
          </div>

          <div className="map-legend">
            <div className="legend-item"><span className="normal"></span> Normal (&lt;70%)</div>
            <div className="legend-item"><span className="warning"></span> Near Full (&gt;70%)</div>
            <div className="legend-item"><span className="critical"></span> Critical (&gt;90%)</div>
            <div className="legend-item"><span className="offline"></span> Offline</div>
          </div>

          {/* Map Bin details view */}
          {selectedBin && (
            <div className="bin-detail-popover">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4>{selectedBin.name} Details</h4>
                <button 
                  onClick={() => setSelectedBin(null)} 
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={16} />
                </button>
              </div>
              <p><strong>Panchayat:</strong> {selectedBin.panchayat?.name || 'Unassigned'}</p>
              <p><strong>Location:</strong> {selectedBin.location || 'N/A'}</p>
              <p><strong>Capacity:</strong> {selectedBin.capacity || 100} Liters</p>
              <p><strong>Current Fill:</strong> {selectedBin.fillLevel || 0}%</p>
              <p><strong>Status:</strong> <span style={{ 
                color: selectedBin.status === 'offline' ? '#ef4444' : '#22c55e',
                fontWeight: 600 
              }}>{selectedBin.status || 'Active'}</span></p>
            </div>
          )}
        </div>

        {/* REGISTER PANCHAYAT FORM */}
        <div className="form-card">
          <h3>Register Panchayat</h3>
          <p className="form-subtitle">Enroll a new local government administrative region.</p>
          
          <form onSubmit={handleRegisterPanchayat}>
            <div className="input-group">
              <label htmlFor="panchayat-name">Panchayat Name *</label>
              <input 
                id="panchayat-name"
                name="name" 
                type="text" 
                placeholder="e.g. Rampur Panchayat" 
                value={formData.name} 
                onChange={handleInputChange} 
                required 
              />
            </div>
            
            <div className="input-group">
              <label htmlFor="panchayat-region">Region / State Code</label>
              <input 
                id="panchayat-region"
                name="region" 
                type="text" 
                placeholder="e.g. Block A / Dist 3" 
                value={formData.region} 
                onChange={handleInputChange} 
              />
            </div>

            <div className="input-group">
              <label htmlFor="panchayat-email">Admin Contact Email</label>
              <input 
                id="panchayat-email"
                name="contactEmail" 
                type="email" 
                placeholder="e.g. admin@rampur.gov.in" 
                value={formData.contactEmail} 
                onChange={handleInputChange} 
              />
            </div>

            <div className="input-group">
              <label htmlFor="panchayat-location">Headquarters Location</label>
              <input 
                id="panchayat-location"
                name="location" 
                type="text" 
                placeholder="e.g. Central Block Building" 
                value={formData.location} 
                onChange={handleInputChange} 
              />
            </div>

            {formError && <p style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem' }}>{formError}</p>}

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 size={16} className="spinner" /> : <Plus size={16} />}
              Create Panchayat
            </button>
          </form>
        </div>

      </div>

      {/* PANCHAYAT COMPARISON TABLE */}
      <div className="table-section">
        <h3>Panchayat Administration Details</h3>
        <p className="subtitle" style={{ marginBottom: '1rem', color: '#64748b', fontSize: '0.85rem' }}>
          Click on any row to open the detailed drill-down report containing local citizens and smart dustbins.
        </p>
        
        <div className='table-wrapper' style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}>
                <th style={{ padding: '12px' }}>Panchayat Name</th>
                <th style={{ padding: '12px' }}>Region / Code</th>
                <th style={{ padding: '12px' }}>Contact Email</th>
                <th style={{ padding: '12px' }}>Headquarters</th>
                <th style={{ padding: '12px' }}>Approval Status</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {panchayats && panchayats.length > 0 ? (
                panchayats.map((p) => (
                  <tr 
                    key={p._id} 
                    className="clickable-row"
                    onClick={() => { setSelectedPanchayatId(p._id); setActiveTab('users'); }}
                    style={{ borderBottom: '1px solid #f1f5f9' }}
                  >
                    <td style={{ padding: '12px' }}><strong>{p.name}</strong></td>
                    <td style={{ padding: '12px' }}>{p.region || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>{p.contactEmail || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>{p.location || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: p.status === 'approved' ? '#dcfce7' : p.status === 'rejected' ? '#fee2e2' : '#fef9c3',
                        color: p.status === 'approved' ? '#15803d' : p.status === 'rejected' ? '#b91c1c' : '#a16207',
                        textTransform: 'capitalize'
                      }}>
                        {p.status || 'pending'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                      {(!p.status || p.status === 'pending') && (
                        <>
                          <button
                            onClick={(e) => handleUpdatePanchayatStatus(p._id, 'approved', e)}
                            style={{
                              background: '#22c55e',
                              color: '#fff',
                              border: 'none',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.75rem',
                              fontWeight: 600
                            }}
                          >
                            Accept
                          </button>
                          <button
                            onClick={(e) => handleUpdatePanchayatStatus(p._id, 'rejected', e)}
                            style={{
                              background: '#ef4444',
                              color: '#fff',
                              border: 'none',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.75rem',
                              fontWeight: 600
                            }}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {p.status === 'rejected' && (
                        <button
                          onClick={(e) => handleUpdatePanchayatStatus(p._id, 'approved', e)}
                          style={{
                            background: '#3b82f6',
                            color: '#fff',
                            border: 'none',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            fontWeight: 600
                          }}
                        >
                          Approve
                        </button>
                      )}
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedPanchayatId(p._id); setActiveTab('users'); }}
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          color: '#22c55e', 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '0.25rem', 
                          cursor: 'pointer',
                          fontWeight: 600
                        }}
                      >
                        <Maximize2 size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#94a3b8' }}>
                    No panchayats registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DRILLDOWN MODAL */}
      {selectedPanchayatId && (
        <div className="drilldown-modal">
          <div className="modal-content">
            <button className="close-btn" onClick={() => setSelectedPanchayatId(null)}>
              <X size={20} />
            </button>

            {isDetailsLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem' }}>
                <Loader2 size={32} className="spinner" style={{ color: '#22c55e', marginBottom: '1rem' }} />
                <p>Fetching local government analytics...</p>
              </div>
            ) : (
              <>
                <div className="modal-header">
                  <h3>{drilldownData?.panchayat?.name} Detailed Report</h3>
                  <p>{drilldownData?.panchayat?.region || 'No region code'} — {drilldownData?.panchayat?.location || 'No headquarters'}</p>
                </div>

                <div className="modal-stats">
                  <div className="mini-card">
                    <div className="label">Registered Citizens</div>
                    <div className="value">{drilldownData?.totalUsers}</div>
                  </div>
                  <div className="mini-card">
                    <div className="label">Total Bins</div>
                    <div className="value">{drilldownData?.totalDustbins}</div>
                  </div>
                  <div className="mini-card">
                    <div className="label">Active Bins</div>
                    <div className="value">{drilldownData?.activeDustbins}</div>
                  </div>
                  <div className="mini-card">
                    <div className="label">Waste Collected</div>
                    <div className="value">{(drilldownData?.totalWasteGram / 1000).toFixed(2)} kg</div>
                  </div>
                </div>

                <div className="section-tabs">
                  <button 
                    className={activeTab === 'users' ? 'active' : ''} 
                    onClick={() => setActiveTab('users')}
                  >
                    Local Citizens ({drilldownData?.users?.length || 0})
                  </button>
                  <button 
                    className={activeTab === 'bins' ? 'active' : ''} 
                    onClick={() => setActiveTab('bins')}
                  >
                    Assigned Dustbins ({drilldownData?.dustbins?.length || 0})
                  </button>
                </div>

                {activeTab === 'users' && (
                  <div className="tab-pane">
                    <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ padding: '8px', textAlign: 'left' }}>Name</th>
                            <th style={{ padding: '8px', textAlign: 'left' }}>Mobile Number</th>
                            <th style={{ padding: '8px', textAlign: 'left' }}>RFID UID</th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>Points</th>
                          </tr>
                        </thead>
                        <tbody>
                          {drilldownData?.users && drilldownData.users.length > 0 ? (
                            drilldownData.users.map(u => (
                              <tr key={u._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '8px' }}><strong>{u.name}</strong></td>
                                <td style={{ padding: '8px' }}>{u.rollNo || 'N/A'}</td>
                                <td style={{ padding: '8px' }}>{u.uid || 'Not Assigned'}</td>
                                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600, color: '#22c55e' }}>{u.points || 0} GC</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="4" style={{ padding: '16px', textAlign: 'center', color: '#94a3b8' }}>
                                No citizens registered in this Panchayat yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'bins' && (
                  <div className="tab-pane">
                    <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ padding: '8px', textAlign: 'left' }}>Bin Name</th>
                            <th style={{ padding: '8px', textAlign: 'left' }}>Location</th>
                            <th style={{ padding: '8px', textAlign: 'left' }}>Fill level</th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {drilldownData?.dustbins && drilldownData.dustbins.length > 0 ? (
                            drilldownData.dustbins.map(b => (
                              <tr key={b._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '8px' }}><strong>{b.name}</strong></td>
                                <td style={{ padding: '8px' }}>{b.location || 'N/A'}</td>
                                <td style={{ padding: '8px' }}>{b.fillLevel || 0}%</td>
                                <td style={{ padding: '8px', textAlign: 'right' }}>
                                  <span style={{ 
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    background: b.status === 'offline' ? '#fee2e2' : '#dcfce7',
                                    color: b.status === 'offline' ? '#ef4444' : '#22c55e'
                                  }}>
                                    {b.status || 'Active'}
                                  </span>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="4" style={{ padding: '16px', textAlign: 'center', color: '#94a3b8' }}>
                                No dustbins assigned to this Panchayat.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default CentralDashboard;
