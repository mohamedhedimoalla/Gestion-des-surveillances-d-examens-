import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";

const PrintView = () => {
  const { user } = useAuth();
  const [mySessions, setMySessions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMySessions = async () => {
      try {
        const res = await client.get("/sessions");
        const all = res.data;
        const filtered = all.filter((s) => user.reservedSessionIds.includes(s.id));
        filtered.sort((a, b) => new Date(a.dateExam) - new Date(b.dateExam));
        setMySessions(filtered);
      } catch (err) {
        console.error("Error fetching sessions for print");
      }
    };
    if (user) fetchMySessions();
  }, [user]);

  return (
    <div className="bg-white min-vh-100 p-4 text-dark">
      {/* Top Buttons */}
      <div className="d-flex justify-content-between mb-4 no-print">
        <button
          className="btn btn-link text-primary"
          onClick={() => navigate("/dashboard")}
        >
          ← Retour
        </button>
        <button
          className="btn btn-primary"
          onClick={() => window.print()}
        >
          Lancer l'impression
        </button>
      </div>

      <div className="container border p-4" style={{ maxWidth: "900px" }}>
        {/* Header */}
        <div className="text-center border-bottom pb-3 mb-3">
          <h1 className="h4 fw-bold text-uppercase mb-1">
            Fiche de Vœux de Surveillance
          </h1>
          <p className="text-muted mb-0">Année Universitaire 2025/2026</p>
        </div>

        {/* Teacher Info */}
        <div className="d-flex justify-content-between mb-4">
          <div>
            <p className="mb-1 fw-bold">Enseignant:</p>
            <p className="mb-0">{user?.teacherName}</p>
            <p className="mb-0">{user?.email}</p>
          </div>
          <div className="text-end">
            <p className="mb-1 fw-bold">Date d'édition:</p>
            <p className="mb-0">{new Date().toLocaleDateString("fr-FR")}</p>
          </div>
        </div>

        {/* Sessions Table */}
        <table className="table table-bordered table-striped">
          <thead className="table-light">
            <tr>
              <th>Date</th>
              <th>Horaire</th>
              <th>Matières</th>
              <th>Durée (Charge)</th>
            </tr>
          </thead>
          <tbody>
            {mySessions.map((s, idx) => (
              <tr key={s.id}>
                <td>{new Date(s.dateExam).toLocaleDateString("fr-FR")}</td>
                <td>{s.horaire?.hdebut} - {s.horaire?.hfin}</td>
                <td>{s.matieres.map((m) => m.nomMat).join(", ")}</td>
                <td>1.5 h</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="fw-bold">
              <td colSpan="3" className="text-end">Total Séances Réservées:</td>
              <td>{mySessions.length}</td>
            </tr>
          </tfoot>
        </table>

        {/* Signatures */}
        <div className="d-flex justify-content-between mt-5 text-center">
          <div className="border-top pt-2" style={{ width: "45%" }}>
            Signature de l'enseignant
          </div>
          <div className="border-top pt-2" style={{ width: "45%" }}>
            Signature Responsable SE
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { -webkit-print-color-adjust: exact; }
        }
      `}</style>
    </div>
  );
};

export default PrintView;
