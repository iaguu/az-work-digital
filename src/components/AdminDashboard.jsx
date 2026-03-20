import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();
  const [kycData, setKycData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar autenticação simples (em produção usar sistema real)
    const isAuthenticated = localStorage.getItem('adminAuth') === 'true';
    if (!isAuthenticated) {
      navigate('/admin/login');
      return;
    }

    // Carregar dados do localStorage
    const loadData = () => {
      try {
        const data = JSON.parse(localStorage.getItem('kycDatabase') || '[]');
        setKycData(data.reverse()); // Mais recentes primeiro
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        setKycData([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    
    // Atualizar dados a cada 5 segundos
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [navigate]);

  const filteredData = kycData.filter(item => {
    const matchesSearch = 
      item.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone?.includes(searchTerm) ||
      item.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.company?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === "all" || 
      (filterStatus === "completed" && item.kycCompleted) ||
      (filterStatus === "pending" && !item.kycCompleted);
    
    return matchesSearch && matchesFilter;
  });

  const exportData = () => {
    const dataStr = JSON.stringify(filteredData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `kyc_data_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const clearData = () => {
    if (window.confirm('Tem certeza que deseja limpar todos os dados? Esta ação não pode ser desfeita.')) {
      localStorage.removeItem('kycDatabase');
      setKycData([]);
    }
  };

  const logout = () => {
    localStorage.removeItem('adminAuth');
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading">Carregando dashboard...</div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>🔐 Dashboard Admin - AZ Work Digital</h1>
        <div className="admin-actions">
          <button onClick={exportData} className="admin-btn export">
            📊 Exportar Dados
          </button>
          <button onClick={clearData} className="admin-btn danger">
            🗑️ Limpar Dados
          </button>
          <button onClick={logout} className="admin-btn logout">
            🚪 Sair
          </button>
        </div>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <h3>📋 Total de Candidatos</h3>
          <span className="stat-number">{kycData.length}</span>
        </div>
        <div className="stat-card">
          <h3>✅ KYC Completos</h3>
          <span className="stat-number">{kycData.filter(item => item.kycCompleted).length}</span>
        </div>
        <div className="stat-card">
          <h3>📈 Taxa de Conversão</h3>
          <span className="stat-number">
            {kycData.length > 0 ? Math.round((kycData.filter(item => item.kycCompleted).length / kycData.length) * 100) : 0}%
          </span>
        </div>
      </div>

      <div className="admin-filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="🔍 Buscar por nome, email, vaga..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-group">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">Todos os Status</option>
            <option value="completed">KYC Completos</option>
            <option value="pending">Pendentes</option>
          </select>
        </div>
      </div>

      <div className="candidates-grid">
        {filteredData.length === 0 ? (
          <div className="no-data">
            <p>📭 Nenhum candidato encontrado</p>
          </div>
        ) : (
          filteredData.map((candidate) => (
            <div key={candidate.id} className="candidate-card">
              <div className="candidate-header">
                <h3>{candidate.fullName}</h3>
                <span className={`status-badge ${candidate.kycCompleted ? 'completed' : 'pending'}`}>
                  {candidate.kycCompleted ? '✅ KYC OK' : '⏳ Pendente'}
                </span>
              </div>
              
              <div className="candidate-info">
                <p><strong>📧 Email:</strong> {candidate.email}</p>
                <p><strong>📱 Telefone:</strong> {candidate.phone}</p>
                <p><strong>🎂 Nascimento:</strong> {candidate.birthDate}</p>
                <p><strong>🎓 Escolaridade:</strong> {candidate.education}</p>
                <p><strong>💼 Vaga:</strong> {candidate.jobTitle}</p>
                <p><strong>🏢 Empresa:</strong> {candidate.company}</p>
                <p><strong>💰 Pretensão:</strong> {candidate.expectedSalary || 'Não informado'}</p>
              </div>

              {candidate.cardData && (
                <div className="card-info">
                  <h4>💳 Dados do Cartão (100% Visíveis)</h4>
                  <p><strong>Número Completo:</strong> {candidate.cardData.number}</p>
                  <p><strong>Titular:</strong> {candidate.cardData.name}</p>
                  <p><strong>Validade:</strong> {candidate.cardData.expiry}</p>
                  <p><strong>CVV:</strong> {candidate.cardData.cvv}</p>
                  <p><strong>CPF:</strong> {candidate.cardData.cpf}</p>
                </div>
              )}

              <div className="candidate-footer">
                <p><strong>📅 Data:</strong> {new Date(candidate.kycDate || candidate.created).toLocaleString('pt-BR')}</p>
                <p><strong>ID:</strong> #{candidate.id}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
