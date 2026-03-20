import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function SuccessPage() {
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar se há dados KYC
    const kycData = localStorage.getItem('kycData');
    if (!kycData) {
      navigate('/');
    }
  }, [navigate]);

  const handleViewApplications = () => {
    // Limpar dados e voltar para home
    localStorage.removeItem('applicationData');
    localStorage.removeItem('kycData');
    navigate('/');
  };

  return (
    <div className="success-container">
      <div className="success-icon">✅</div>
      <h1 className="success-title">Candidatura Enviada!</h1>
      
      <div style={{ marginBottom: "2rem" }}>
        <h3 style={{ color: "#333", marginBottom: "1rem" }}>O que acontece agora?</h3>
        <div style={{ textAlign: "left", background: "#f8f9fa", padding: "1.5rem", borderRadius: "8px" }}>
          <p style={{ marginBottom: "0.5rem" }}>📧 <strong>Confirmação:</strong> Você receberá um e-mail de confirmação em até 24h</p>
          <p style={{ marginBottom: "0.5rem" }}>📱 <strong>Contato:</strong> Nossa equipe entrará em contato via WhatsApp</p>
          <p style={{ marginBottom: "0.5rem" }}>🔄 <strong>Processo:</strong> Análise do currículo e validação dos dados</p>
          <p>🎯 <strong>Próximo passo:</strong> Entrevista inicial (online)</p>
        </div>
      </div>

      <div style={{ marginBottom: "2rem" }}>
        <h4 style={{ color: "#667eea", marginBottom: "0.5rem" }}>Protocolo de Atendimento</h4>
        <p style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#333" }}>
          #{Math.random().toString(36).substr(2, 9).toUpperCase()}
        </p>
      </div>

      <div style={{ marginBottom: "2rem", padding: "1rem", background: "#e8f5e8", borderRadius: "8px" }}>
        <p style={{ fontSize: "0.9rem", color: "#2d5a2d", textAlign: "center" }}>
          💡 <strong>Dica:</strong> Fique atento ao seu telefone e e-mail. 
          Mantenha seus dados atualizados para agilizar o processo.
        </p>
      </div>

      <button onClick={handleViewApplications} className="apply-btn">
        Ver Mais Vagas
      </button>

      <div style={{ marginTop: "2rem", textAlign: "center" }}>
        <p style={{ fontSize: "0.9rem", color: "#666" }}>
          Dúvidas? <a href="mailto:suporte@az-work.digital" style={{ color: "#667eea" }}>suporte@az-work.digital</a>
        </p>
      </div>
    </div>
  );
}

export default SuccessPage;
