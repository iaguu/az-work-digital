import { Link } from "react-router-dom";

function JobList({ jobs, loading }) {
  if (loading) {
    return <div className="loading">Carregando vagas...</div>;
  }

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <h1 style={{ color: "white", fontSize: "3rem", marginBottom: "1.5rem", textShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
          🚀 Encontre Sua Oportunidade Perfeita
        </h1>
        <p style={{ color: "rgba(255,255,255,0.95)", fontSize: "1.4rem", textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>
          🔥 Mais de {jobs.length} vagas exclusivas com benefícios incríveis!
        </p>
        <div style={{ 
          background: "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.2))",
          padding: "1.5rem",
          borderRadius: "15px",
          border: "2px solid rgba(255,255,255,0.3)",
          margin: "2rem 0",
          textAlign: "center"
        }}>
          <p style={{ 
            color: "white", 
            fontSize: "1.1rem", 
            margin: "0",
            fontWeight: "600"
          }}>
            ⏰ Processo seletivo 100% online • KYC instantâneo • Suporte humano
          </p>
        </div>
      </div>

      <div className="job-list">
        {jobs.map((job) => (
          <div key={job.id} className="job-card">
            <div className="job-header">
              <h3>{job.title}</h3>
              <div className="company-info">
                <h4>{job.company}</h4>
                <p className="location">📍 {job.location}</p>
              </div>
            </div>
            
            <div className="salary-section">
              <span className="salary-amount">{job.salary}</span>
              <span className="salary-detail">{job.salaryDetail}</span>
            </div>

            <div className="benefits-section">
              <h3>✨ Benefícios</h3>
              <ul>
                {job.benefits.slice(0, 3).map((benefit, index) => (
                  <li key={index}>{benefit}</li>
                ))}
              </ul>
            </div>

            <div className="requirements-section">
              <h3>📋 Requisitos Principais</h3>
              <ul>
                {job.requirements.slice(0, 3).map((req, index) => (
                  <li key={index}>{req}</li>
                ))}
              </ul>
            </div>

            <Link to={`/job/${job.id}`}>
              <button className="apply-btn">Ver Detalhes e Candidatar</button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default JobList;
