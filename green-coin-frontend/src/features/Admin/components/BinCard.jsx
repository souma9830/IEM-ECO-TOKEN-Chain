import React from 'react'
import { Trash2, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { updateDustbinStatus } from '../services/admin.service';

function BinCard({ bin, onStatusUpdate }) {
  const percentage = ((bin.currentFillLevel / bin.capacity) * 100).toFixed(1);

  const getColor = () => {
    if (percentage > 85) return "red"
    if (percentage > 50) return "orange"
    return "green"
  }

  const getStatusIcon = () => {
    if (percentage > 85) return <TrendingUp size={16} style={{ color: '#ef4444' }} />
    if (percentage > 50) return <Minus size={16} style={{ color: 'var(--color-accent-500)' }} />
    return <TrendingDown size={16} style={{ color: 'var(--color-primary-500)' }} />
  }

  return (
    <div className='bin-card'>
      <div className='bin-left'>
        <div className='icon-wrapper'>
          <Trash2 size={24} />
        </div>

        <div className='bin-info'>
          <p className='bin-name'>{bin.name}</p>
          <p className='bin-capacity'>
            Max Capacity: {bin.capacity / 1000}kg
          </p>
          <p className='bin-capacity'>
            Waste Type: {bin.wasteType}
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
            <span style={{
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '0.7rem',
              fontWeight: 600,
              backgroundColor: bin.status === 'approved' ? '#dcfce7' : bin.status === 'rejected' ? '#fee2e2' : '#fef9c3',
              color: bin.status === 'approved' ? '#15803d' : bin.status === 'rejected' ? '#b91c1c' : '#a16207',
              textTransform: 'capitalize'
            }}>
              {bin.status || 'pending'}
            </span>
            {(!bin.status || bin.status === 'pending') && (
              <>
                <button
                  onClick={async () => {
                    try {
                      await updateDustbinStatus(bin._id, 'approved');
                      if (onStatusUpdate) onStatusUpdate();
                    } catch (err) {
                      alert(err.response?.data?.message || 'Failed to approve bin');
                    }
                  }}
                  style={{
                    background: '#22c55e',
                    color: '#fff',
                    border: 'none',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.7rem',
                    fontWeight: 600
                  }}
                >
                  Accept
                </button>
                <button
                  onClick={async () => {
                    try {
                      await updateDustbinStatus(bin._id, 'rejected');
                      if (onStatusUpdate) onStatusUpdate();
                    } catch (err) {
                      alert(err.response?.data?.message || 'Failed to reject bin');
                    }
                  }}
                  style={{
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.7rem',
                    fontWeight: 600
                  }}
                >
                  Reject
                </button>
              </>
            )}
            {bin.status === 'rejected' && (
              <button
                onClick={async () => {
                  try {
                    await updateDustbinStatus(bin._id, 'approved');
                    if (onStatusUpdate) onStatusUpdate();
                  } catch (err) {
                    alert(err.response?.data?.message || 'Failed to approve bin');
                  }
                }}
                style={{
                  background: '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.7rem',
                  fontWeight: 600
                }}
              >
                Approve
              </button>
            )}
          </div>
        </div>
      </div>

      <div className='bin-right'>
        <div className="percentage-container">
          <span className="label">Fill Level</span>
          <div className="flex items-center gap-1">
            {getStatusIcon()}
            <span className={`percentage ${getColor()}`}>
              {percentage}%
            </span>
          </div>
        </div>

        <div className='progress-bar'>
          <div
            className={`fill ${getColor()}`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export default BinCard
