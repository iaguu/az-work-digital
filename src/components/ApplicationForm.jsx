import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function ApplicationForm({ jobs }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const job = jobs.find(j => j.id === parseInt(id));

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    birthDate: '',
    education: '',
    hasExperience: false,
    experience: '',
    linkedin: '',
    expectedSalary: ''
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Nome completo é obrigatório';
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = 'E-mail inválido';
    if (!formData.phone.match(/^(\d{11}|\d{10})$/)) newErrors.phone = 'Telefone inválido (DDD + número)';
    if (!formData.birthDate) newErrors.birthDate = 'Data de nascimento é obrigatória';
    if (!formData.education) newErrors.education = 'Nível de escolaridade é obrigatório';
    
    const age = new Date().getFullYear() - new Date(formData.birthDate).getFullYear();
    if (age < 18) newErrors.birthDate = 'É necessário ter 18+ anos';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      // Salvar dados no localStorage para simulação
      localStorage.setItem('applicationData', JSON.stringify({
        ...formData,
        jobId: job.id,
        jobTitle: job.title,
        company: job.company
      }));
      
      // Redirecionar para KYC
      navigate(`/kyc/${job.id}`);
    }
  };

  if (!job) {
    return (
      <div className="form-container">
        <h2>Vaga não encontrada</h2>
      </div>
    );
  }

  return (
    <div className="form-container">
      <div style={{ marginBottom: "2rem", textAlign: "center" }}>
        <h2>Candidatura: {job.title}</h2>
        <p style={{ color: "#666" }}>{job.company} - {job.location}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nome Completo*</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            className={errors.fullName ? 'error' : ''}
            placeholder="Seu nome completo"
          />
          {errors.fullName && <span className="error-message">{errors.fullName}</span>}
        </div>

        <div className="form-group">
          <label>E-mail*</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={errors.email ? 'error' : ''}
            placeholder="seu@email.com"
          />
          {errors.email && <span className="error-message">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label>WhatsApp*</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className={errors.phone ? 'error' : ''}
            placeholder="(11) 98765-4321"
          />
          {errors.phone && <span className="error-message">{errors.phone}</span>}
        </div>

        <div className="form-group">
          <label>Data de Nascimento*</label>
          <input
            type="date"
            name="birthDate"
            value={formData.birthDate}
            onChange={handleChange}
            className={errors.birthDate ? 'error' : ''}
          />
          {errors.birthDate && <span className="error-message">{errors.birthDate}</span>}
        </div>

        <div className="form-group">
          <label>Escolaridade*</label>
          <select
            name="education"
            value={formData.education}
            onChange={handleChange}
            className={errors.education ? 'error' : ''}
          >
            <option value="">Selecione...</option>
            <option value="fundamental">Ensino Fundamental</option>
            <option value="medio">Ensino Médio Completo</option>
            <option value="superior">Ensino Superior</option>
            <option value="pos">Pós-graduação</option>
          </select>
          {errors.education && <span className="error-message">{errors.education}</span>}
        </div>

        <div className="form-group">
          <label>LinkedIn (opcional)</label>
          <input
            type="url"
            name="linkedin"
            value={formData.linkedin}
            onChange={handleChange}
            placeholder="https://linkedin.com/in/seuperfil"
          />
        </div>

        <div className="form-group">
          <label>Pretensão Salarial</label>
          <input
            type="text"
            name="expectedSalary"
            value={formData.expectedSalary}
            onChange={handleChange}
            placeholder="R$ 2.500,00"
          />
        </div>

        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              name="hasExperience"
              checked={formData.hasExperience}
              onChange={handleChange}
            />
            Possuo experiência relevante (opcional)
          </label>
        </div>

        {formData.hasExperience && (
          <div className="form-group">
            <label>Descreva sua experiência</label>
            <textarea
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              rows="4"
              placeholder="Descreva brevemente sua experiência profissional..."
            />
          </div>
        )}

        <button type="submit" className="apply-btn">
          Prosseguir para Validação
        </button>
      </form>

      <div style={{ marginTop: "2rem", padding: "1rem", background: "#f8f9fa", borderRadius: "8px" }}>
        <p style={{ fontSize: "0.9rem", color: "#666", textAlign: "center" }}>
          🔒 Seus dados estão seguros. Próximo passo: validação de identidade via cartão de crédito.
        </p>
      </div>
    </div>
  );
}

export default ApplicationForm;
