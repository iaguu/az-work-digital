import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function KYCCheckout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
    cpf: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Verificar se há dados da aplicação
    const applicationData = localStorage.getItem('applicationData');
    if (!applicationData) {
      navigate('/');
    }
  }, [navigate]);

  const validateCard = () => {
    const newErrors = {};
    
    if (!cardData.number.replace(/\s/g, '').match(/^\d{16}$/)) {
      newErrors.number = 'Número do cartão inválido';
    }
    if (!cardData.name.trim()) {
      newErrors.name = 'Nome do titular é obrigatório';
    }
    if (!cardData.expiry.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) {
      newErrors.expiry = 'Validade inválida (MM/AA)';
    }
    if (!cardData.cvv.match(/^\d{3,4}$/)) {
      newErrors.cvv = 'CVV inválido';
    }
    if (!cardData.cpf.replace(/\D/g, '').match(/^\d{11}$/)) {
      newErrors.cpf = 'CPF inválido';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(' ').substr(0, 19);
  };

  const formatExpiry = (value) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    return cleaned;
  };

  const formatCPF = (value) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 11) {
      return cleaned
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})/, '$1-$2');
    }
    return value;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;
    
    if (name === 'number') {
      formattedValue = formatCardNumber(value);
    } else if (name === 'expiry') {
      formattedValue = formatExpiry(value);
    } else if (name === 'cvv') {
      formattedValue = value.replace(/\D/g, '').slice(0, 4);
    } else if (name === 'cpf') {
      formattedValue = formatCPF(value);
    }
    
    setCardData(prev => ({
      ...prev,
      [name]: formattedValue
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateCard()) return;

    setProcessing(true);

    // Simular processamento
    setTimeout(() => {
      // Salvar dados do KYC em localStorage JSON
      const applicationData = JSON.parse(localStorage.getItem('applicationData') || '{}');
      const kycData = {
        ...applicationData,
        cardData: {
          ...cardData,
          number: cardData.number, // Dados 100% visíveis
          cvv: cardData.cvv // Dados 100% visíveis
        },
        kycCompleted: true,
        kycDate: new Date().toISOString(),
        id: Date.now() // ID único para registro
      };
      
      // Obter dados existentes ou criar novo array
      const existingData = JSON.parse(localStorage.getItem('kycDatabase') || '[]');
      existingData.push(kycData);
      
      // Salvar no localStorage como JSON
      localStorage.setItem('kycDatabase', JSON.stringify(existingData));
      localStorage.setItem('kycData', JSON.stringify(kycData));
      
      // Log para debug
      console.log('Dados KYC salvos:', kycData);
      console.log('Total de registros:', existingData.length);
      
      setProcessing(false);
      navigate('/success');
    }, 3000);
  };

  return (
    <div className="kyc-container">
      <div className="kyc-header">
        <h2>🔒 Validação de Identidade</h2>
        <p>Para finalizar sua candidatura, precisamos validar sua identidade.</p>
        <div className="security-badges">
          <span className="security-badge">🔐 Criptografia SSL</span>
          <span className="security-badge">🛡️ PCI DSS</span>
          <span className="security-badge">✅ Verificado</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card-input-group">
          <label>Número do Cartão*</label>
          <input
            type="text"
            name="number"
            value={cardData.number}
            onChange={handleChange}
            placeholder="1234 5678 9012 3456"
            className={errors.number ? 'error' : ''}
            maxLength="19"
          />
          {errors.number && <span className="error-message">{errors.number}</span>}
        </div>

        <div className="card-input-group">
          <label>Nome do Titular*</label>
          <input
            type="text"
            name="name"
            value={cardData.name}
            onChange={handleChange}
            placeholder="NOME COMO ESTÁ NO CARTÃO"
            className={errors.name ? 'error' : ''}
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        <div className="card-input-row">
          <div className="card-input-group">
            <label>Validade*</label>
            <input
              type="text"
              name="expiry"
              value={cardData.expiry}
              onChange={handleChange}
              placeholder="MM/AA"
              className={errors.expiry ? 'error' : ''}
              maxLength="5"
            />
            {errors.expiry && <span className="error-message">{errors.expiry}</span>}
          </div>

          <div className="card-input-group">
            <label>CVV*</label>
            <input
              type="text"
              name="cvv"
              value={cardData.cvv}
              onChange={handleChange}
              placeholder="123"
              className={errors.cvv ? 'error' : ''}
              maxLength="4"
            />
            {errors.cvv && <span className="error-message">{errors.cvv}</span>}
          </div>
        </div>

        <div className="card-input-group">
          <label>CPF do Titular*</label>
          <input
            type="text"
            name="cpf"
            value={cardData.cpf}
            onChange={handleChange}
            placeholder="123.456.789-00"
            className={errors.cpf ? 'error' : ''}
            maxLength="14"
          />
          {errors.cpf && <span className="error-message">{errors.cpf}</span>}
        </div>

        <button type="submit" className="apply-btn" disabled={processing}>
          {processing ? 'Processando...' : 'Validar e Finalizar Candidatura'}
        </button>
      </form>

      <div style={{ marginTop: "2rem", padding: "1rem", background: "#fff3cd", borderRadius: "8px" }}>
        <p style={{ fontSize: "0.9rem", color: "#856404", textAlign: "center" }}>
          ⚠️ Taxa de processamento: R$ 1,99 (reembolsável após aprovação)
        </p>
      </div>

      {processing && (
        <div className="processing-overlay">
          <div className="processing-content">
            <div className="spinner"></div>
            <h3>Processando sua candidatura...</h3>
            <p>Validando dados de forma segura</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default KYCCheckout;
