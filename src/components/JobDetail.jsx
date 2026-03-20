import { useParams, Link } from "react-router-dom";

function JobDetail({ jobs }) {
  const { id } = useParams();
  const job = jobs.find(j => j.id === parseInt(id));

  if (!job) {
    return (
      <div className="form-container">
        <h2>Vaga não encontrada</h2>
        <Link to="/">
          <button className="apply-btn">Voltar para as Vagas</button>
        </Link>
      </div>
    );
  }

  return (
    <div className="form-container">
      <div className="job-header">
        <h1>{job.title}</h1>
        <div className="company-info">
          <h2>{job.company}</h2>
          <p className="location">📍 {job.location}</p>
        </div>
      </div>
      
      <div className="salary-section">
        <div className="salary-box">
          <span className="salary-amount">{job.salary}</span>
          <span className="salary-detail">{job.salaryDetail}</span>
        </div>
      </div>

      <div className="benefits-section">
        <h3>✨ Benefícios</h3>
        <ul>
          {job.benefits.map((benefit, index) => (
            <li key={index}>{benefit}</li>
          ))}
        </ul>
      </div>

      <div className="requirements-section">
        <h3>📋 Requisitos</h3>
        <ul>
          {job.requirements.map((req, index) => (
            <li key={index}>{req}</li>
          ))}
        </ul>
      </div>

      <div className="function-section">
        <h3>🎯 Descrição da Função</h3>
        <p>{job.description}</p>
      </div>

      <div className="apply-cta">
        <div className="cta-box">
          <p>🚀 VAGAS LIMITADAS!</p>
          <p>Para se candidatar, preencha o formulário abaixo e valide seu cartão para processamento da inscrição.</p>
        </div>
      </div>

      <Link to={`/apply/${job.id}`}>
        <button className="apply-btn">Quero me Candidatar</button>
      </Link>
      
      <Link to="/" style={{ display: "block", textAlign: "center", marginTop: "1rem" }}>
        ← Voltar para todas as vagas
      </Link>
    </div>
  );
}

export default JobDetail;
