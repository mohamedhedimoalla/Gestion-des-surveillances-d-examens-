import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, LogOut, Printer, BookOpen, AlertCircle, Check } from "lucide-react";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";
import SessionCard from "./SessionCard";

const Dashboard = () => {
  const { user, logout, refreshUser } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  // Fetch sessions
  const fetchSessions = async () => {
    try {
      setLoading(true);
      const res = await client.get("/sessions");
      const data = Array.isArray(res.data) ? res.data : [];

      // Sort by date
      const sorted = data.sort(
        (a, b) => new Date(a.dateExam).getTime() - new Date(b.dateExam).getTime()
      );

      setSessions(sorted);
    } catch (err) {
      setMessage({ type: "danger", text: "Failed to load sessions" });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get total reserved count for a session
  const getSessionReservedCount = (sessionId) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session && session.reservedCount !== undefined) {
      return session.reservedCount;
    }
    // Fallback to surveillants count if reservedCount not available
    return session?.surveillants?.length || 0;
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  // Toggle reservation
  const handleToggle = async (sessionId) => {
    // Check for user existence before proceeding
    if (!user) {
      setMessage({ type: "danger", text: "User not authenticated." });
      return;
    }

    setProcessingId(sessionId);
    setMessage(null);
    const isReserved = user.reservedSessionIds?.includes(sessionId);

    try {
      // Check if the user has reached their quota (client-side check for better UX)
      if (!isReserved && user.reservedCount >= user.maxCapacity) {
         setMessage({ type: "danger", text: "Quota exceeded: Cannot reserve more sessions." });
         setProcessingId(null);
         return;
      }
      
      if (isReserved) {
        await client.delete(`/reserve?seanceId=${sessionId}`);
      } else {
        await client.post(`/reserve?seanceId=${sessionId}`);
      }

      await refreshUser();
      await fetchSessions();
      
      // Show success message
      setMessage({ 
        type: "success", 
        text: isReserved ? "Session cancelled successfully" : "Session reserved successfully" 
      });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      const msg = err.response?.data?.error || "An error occurred";
      setMessage({ type: "danger", text: msg });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setProcessingId(null);
    }
  };

  // --- CRITICAL FIX: CONFLICT LOGIC ---
  const checkConflict = (session) => {
    // 1. Safety Check: User ID must be present. (User ID comes from the 'id' field in the 'me' endpoint)
    if (!user || !user.id) return false; 
    if (!session.matieres) return false;

    return session.matieres.some(matiere => {
        // 2. Determine the teacher's ID from the subject object
        // Use 'enseignantId' (flat) if available, otherwise check nested 'enseignant.idEns'
        const subjectTeacherId = matiere.enseignantId || matiere.enseignant?.idEns;

        if (subjectTeacherId) {
            // 3. Compare IDs: Convert both to String to handle potential type mismatches (Integer vs String)
            return String(subjectTeacherId) === String(user.id);
        }
        return false;
    });
  };

  // Group sessions by date
  const groupedSessions = sessions.reduce((acc, session) => {
    // Ensure date is correctly formatted (stripping time if present)
    const date = session.dateExam?.split("T")[0] || session.dateExam;
    if (!acc[date]) acc[date] = [];
    acc[date].push(session);
    return acc;
  }, {});

  return (
    <div className="min-vh-100 bg-light d-flex flex-column">
      {/* NAVBAR */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
        <div className="container-fluid px-4">
          <div className="navbar-brand d-flex align-items-center">
            <BookOpen className="me-2 text-primary" />
            <span className="fw-bold fs-4">ExamManager</span>
          </div>

          <div className="d-flex align-items-center">
            <div className="text-end me-3 d-none d-sm-block">
              <div className="fw-bold">{user?.teacherName}</div>
              <div className="small text-muted">{user?.email}</div>
            </div>

            <button className="btn btn-outline-danger btn-sm" onClick={logout}>
              <LogOut size={18} className="me-1" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* STATS BAR */}
      <div className="bg-gradient-to-r text-white py-4 shadow-sm" style={{
        background: 'linear-gradient(135deg, #0d6efd 0%, #0b5ed7 100%)'
      }}>
        <div className="container-fluid d-flex flex-column flex-sm-row align-items-center justify-content-between px-4">
          <div className="d-flex align-items-center gap-5 w-100 w-sm-auto">
            <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
              <div className="text-white-50 small text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Charge Max</div>
              <div className="fs-3 fw-bold text-white">{user?.maxCapacity || 0}</div>
            </div>

            <div style={{ height: '40px', borderLeft: '2px solid rgba(255,255,255,0.3)' }}></div>

            <div style={{ animation: 'fadeIn 0.5s ease-out 0.1s both' }}>
              <div className="text-white-50 small text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Reserved</div>
              <div className="fs-3 fw-bold text-white">{user?.reservedCount || 0}</div>
            </div>

            <div style={{ height: '40px', borderLeft: '2px solid rgba(255,255,255,0.3)' }}></div>

            <div style={{ animation: 'fadeIn 0.5s ease-out 0.2s both' }}>
              <div className="text-white-50 small text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Remaining</div>
              <div className="fs-3 fw-bold text-white">
                {((user?.maxCapacity || 0) - (user?.reservedCount || 0)).toFixed(0)}
              </div>
            </div>
          </div>

          <button 
            className="btn btn-light fw-bold shadow-sm mt-3 mt-sm-0"
            onClick={() => navigate("/print")}
            style={{
              transition: 'all 0.3s ease',
              border: '2px solid white'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '';
            }}
          >
            <Printer size={18} className="me-2" /> Print Choices
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="container-fluid py-4 flex-grow-1 px-4" style={{ backgroundColor: '#f8f9fa' }}>
        {message && (
          <div
            className={`alert d-flex align-items-center position-fixed bottom-0 end-0 m-4 shadow-lg ${
              message.type === "danger" ? 'alert-danger' : 'alert-success'
            }`}
            style={{ zIndex: 1050, maxWidth: "400px", animation: 'slideIn 0.3s ease-out' }}
          >
            {message.type === "danger" ? (
              <AlertCircle className="me-2" />
            ) : (
              <Check className="me-2" />
            )}
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="text-center text-muted py-5">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading calendar...</p>
          </div>
        ) : Object.keys(groupedSessions).length === 0 ? (
          <div className="text-center text-muted py-5">
            <Calendar size={48} className="mb-3 opacity-50" />
            <p>No sessions available.</p>
          </div>
        ) : (
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {Object.entries(groupedSessions).map(([date, dateSessions]) => (
              <div key={date} className="mb-5">
                {/* DATE HEADER */}
                <div 
                  className="d-flex align-items-center mb-3 pb-3"
                  style={{
                    borderBottom: '3px solid #0d6efd',
                    animation: 'fadeIn 0.5s ease-out'
                  }}
                >
                  <Calendar className="me-3 text-primary" size={28} />
                  <h3 className="m-0 fw-bold text-primary" style={{ fontSize: '1.5rem' }}>
                    {new Date(date).toLocaleDateString("fr-FR", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }).charAt(0).toUpperCase() + new Date(date).toLocaleDateString("fr-FR", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }).slice(1)}
                  </h3>
                </div>

                {/* SESSIONS GRID */}
                <div className="row g-4">
                  {dateSessions.map((session, index) => (
                    <div 
                      className="col-12 col-sm-6 col-lg-4 col-xl-3"
                      key={session.id}
                      style={{
                        animation: `slideUp 0.4s ease-out ${index * 0.1}s both`
                      }}
                    >
                      <SessionCard
                        session={session}
                        isReserved={user?.reservedSessionIds?.includes(session.id)}
                        onToggle={handleToggle}
                        isProcessing={processingId === session.id}
                        conflict={checkConflict(session)}
                        totalReserved={getSessionReservedCount(session.id)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CSS Animations */}
        <style>{`
          @keyframes slideIn {
            from {
              transform: translateX(400px);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }

          @keyframes slideUp {
            from {
              transform: translateY(30px);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }

          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
        `}</style>
      </main>
    </div>
  );
};

export default Dashboard;