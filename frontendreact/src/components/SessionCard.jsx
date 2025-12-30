import React from 'react';
import { Clock, Check, AlertTriangle, Users, BookOpen } from 'lucide-react';

const SessionCard = ({ session, isReserved, onToggle, isProcessing, conflict, totalReserved = 0 }) => {
  // Compute total paquets across matieres
  const totalPaquets = session.matieres?.reduce((acc, m) => acc + (m.nbPaquet || 0), 0) || 0;
  const capacityNeeded = Math.ceil(totalPaquets * 1.5); // Teachers needed
  // Use totalReserved from props (passed from parent), fallback to surveillants length
  const currentSupervisors = totalReserved > 0 ? totalReserved : (session.surveillants?.length || 0);

  const isSaturated = currentSupervisors >= capacityNeeded;
  const progressPercent = Math.min((currentSupervisors / (capacityNeeded || 1)) * 100, 100);
  const percentageText = ((currentSupervisors / (capacityNeeded || 1)) * 100).toFixed(0);

  return (
    <div
      className={`border rounded-lg shadow-sm transition-all h-100`}
      style={{
        padding: '16px',
        backgroundColor: isReserved ? '#e7f3ff' : '#ffffff',
        borderLeft: isReserved ? '4px solid #0d6efd' : '4px solid #e0e0e0',
        borderWidth: '1px',
        borderColor: isReserved ? '#0d6efd' : '#ddd',
        cursor: isProcessing ? 'wait' : 'pointer',
        animation: isReserved ? 'pulse 2s infinite' : 'none',
        transition: 'all 0.3s ease'
      }}
      onMouseEnter={(e) => {
        if (!isProcessing && !isReserved) {
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 110, 253, 0.2)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Header: Horaire + Reserved Badge */}
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div className="d-flex align-items-center" style={{ color: '#495057', fontWeight: '600' }}>
          <Clock className="me-2" size={18} style={{ color: '#0d6efd' }} />
          <span>{session.horaire?.hDebut} - {session.horaire?.hFin}</span>
        </div>
        {isReserved && (
          <span 
            className="badge"
            style={{
              backgroundColor: '#0d6efd',
              color: 'white',
              padding: '6px 10px',
              borderRadius: '12px',
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Check size={12} /> Reserved
          </span>
        )}
      </div>

      {/* Matières */}
      <div className="mb-3">
        <p style={{ fontSize: '0.75rem', color: '#6c757d', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Épreuves
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {session.matieres?.map((m) => (
            <div 
              key={m.idMat}
              style={{
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#f0f0f0',
                padding: '6px 8px',
                borderRadius: '6px',
                border: '1px solid #e0e0e0'
              }}
            >
              <span 
                style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#333' }}
                title={`${m.nomMat} - Prof: ${m.enseignant?.nom}`}
              >
                <BookOpen size={14} style={{ display: 'inline-block', marginRight: '4px', color: '#6c757d' }} />
                {m.nomMat} {m.enseignant ? `(${m.enseignant.nom})` : ''}
              </span>
              <span 
                style={{
                  fontSize: '0.75rem',
                  backgroundColor: '#d4d4d4',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  marginLeft: '8px',
                  color: '#333',
                  fontWeight: '600'
                }}
              >
                {m.nbPaquet} paq.
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Occupation Bar */}
      <div 
        style={{
          marginBottom: '16px',
          padding: '12px',
          borderRadius: '8px',
          backgroundColor: '#f8f9fa',
          border: '1px solid #dee2e6'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', color: '#495057', fontWeight: '600', fontSize: '0.95rem' }}>
            <Users size={16} style={{ marginRight: '8px', color: '#6c757d' }} />
            Occupation
          </div>
          <span 
            style={{
              fontWeight: '700',
              fontSize: '0.9rem',
              padding: '4px 10px',
              borderRadius: '8px',
              backgroundColor: isSaturated ? '#f8d7da' : '#d1ecf1',
              color: isSaturated ? '#721c24' : '#0c5460'
            }}
          >
            {currentSupervisors} / {capacityNeeded}
          </span>
        </div>
        <div 
          style={{
            width: '100%',
            height: '8px',
            backgroundColor: '#dee2e6',
            borderRadius: '8px',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              height: '8px',
              borderRadius: '8px',
              transition: 'width 0.3s ease',
              background: isSaturated 
                ? 'linear-gradient(90deg, #dc3545, #c82333)' 
                : 'linear-gradient(90deg, #28a745, #20c997)',
              width: `${progressPercent}%`
            }}
          ></div>
        </div>
        <div style={{ fontSize: '0.75rem', color: '#6c757d', marginTop: '6px', textAlign: 'right' }}>
          {percentageText}% occupied
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={() => onToggle(session.id)}
        disabled={isProcessing || (isSaturated && !isReserved) || conflict}
        style={{
          width: '100%',
          padding: '10px',
          borderRadius: '6px',
          fontSize: '0.95rem',
          fontWeight: '600',
          border: 'none',
          transition: 'all 0.3s ease',
          cursor: isProcessing || (isSaturated && !isReserved) || conflict ? 'not-allowed' : 'pointer',
          backgroundColor: isReserved
            ? '#dc3545'
            : (isSaturated || conflict)
              ? '#e9ecef'
              : '#0d6efd',
          color: isReserved
            ? 'white'
            : (isSaturated || conflict)
              ? '#6c757d'
              : 'white',
          opacity: isProcessing ? 0.7 : 1
        }}
        onMouseEnter={(e) => {
          if (!isProcessing && !isSaturated && !conflict) {
            e.currentTarget.style.backgroundColor = isReserved ? '#bd2130' : '#0b5ed7';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(13, 110, 253, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = isReserved ? '#dc3545' : '#0d6efd';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        {isProcessing
          ? '⏳ Processing...'
          : isReserved
            ? '✓ Cancel Reservation'
            : conflict
              ? '⚠️ Conflict (Your Subject)'
              : isSaturated
                ? '❌ Full'
                : '✨ Reserve'}
      </button>

      {/* Conflict warning */}
      {conflict && (
        <div 
          style={{
            marginTop: '10px',
            fontSize: '0.85rem',
            color: '#ff6b6b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px',
            backgroundColor: '#fff3cd',
            borderRadius: '6px'
          }}
        >
          <AlertTriangle size={16} style={{ marginRight: '6px' }} /> You teach this subject
        </div>
      )}

      {/* Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(13, 110, 253, 0.3);
          }
          50% {
            box-shadow: 0 0 0 6px rgba(13, 110, 253, 0);
          }
        }
      `}</style>
    </div>
  );
};

export default SessionCard;
