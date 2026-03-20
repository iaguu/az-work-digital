import { storageService } from './storageService.js';

// Job Service - Gerenciamento de vagas
export class JobService {
  constructor() {
    this.jobsKey = 'jobs';
    this.applicationsKey = 'applications';
    this.mockJobs = this.getMockJobs();
  }

  // Obter todas as vagas
  getJobs() {
    const savedJobs = storageService.load(this.jobsKey);
    return savedJobs || this.mockJobs;
  }

  // Salvar vagas
  saveJobs(jobs) {
    return storageService.save(this.jobsKey, jobs);
  }

  // Obter vaga por ID
  getJobById(id) {
    const jobs = this.getJobs();
    return jobs.find(job => job.id === parseInt(id)) || null;
  }

  // Adicionar nova vaga
  addJob(job) {
    const jobs = this.getJobs();
    const newJob = {
      id: Date.now(),
      ...job,
      posted: new Date().toISOString().split('T')[0]
    };
    jobs.push(newJob);
    return this.saveJobs(jobs) ? newJob : null;
  }

  // Atualizar vaga
  updateJob(id, updates) {
    const jobs = this.getJobs();
    const index = jobs.findIndex(job => job.id === parseInt(id));
    if (index !== -1) {
      jobs[index] = { ...jobs[index], ...updates };
      return this.saveJobs(jobs) ? jobs[index] : null;
    }
    return null;
  }

  // Remover vaga
  removeJob(id) {
    const jobs = this.getJobs();
    const filteredJobs = jobs.filter(job => job.id !== parseInt(id));
    return this.saveJobs(filteredJobs);
  }

  // Candidatar-se à vaga
  applyToJob(jobId, applicationData) {
    const applications = this.getApplications();
    const newApplication = {
      id: Date.now(),
      jobId: parseInt(jobId),
      ...applicationData,
      appliedAt: new Date().toISOString(),
      status: 'pending'
    };
    applications.push(newApplication);
    return storageService.save(this.applicationsKey, applications) ? newApplication : null;
  }

  // Obter todas as candidaturas
  getApplications() {
    return storageService.load(this.applicationsKey) || [];
  }

  // Obter candidaturas por vaga
  getApplicationsByJob(jobId) {
    const applications = this.getApplications();
    return applications.filter(app => app.jobId === parseInt(jobId));
  }

  // Atualizar status da candidatura
  updateApplicationStatus(id, status) {
    const applications = this.getApplications();
    const index = applications.findIndex(app => app.id === parseInt(id));
    if (index !== -1) {
      applications[index].status = status;
      applications[index].updatedAt = new Date().toISOString();
      return storageService.save(this.applicationsKey, applications) ? applications[index] : null;
    }
    return null;
  }

  // Mock de vagas
  getMockJobs() {
    return [
      {
        id: 1,
        title: "Operador de Telemarketing",
        company: "Nexus Contact Center",
        location: "São Paulo, SP (Centro)",
        salary: "R$ 2.450,00",
        salaryDetail: "1.5x salário mínimo",
        benefits: ["🍽️ Vale Refeição e Transporte", "📈 Plano de carreira", "⏰ Escala 6x1 (6 horas diárias)"],
        requirements: ["18+ anos", "Ensino Médio completo", "Conhecimentos básicos de computador", "⭐ NÃO É NECESSÁRIA EXPERIÊNCIA"],
        description: "Realizar atendimento telefônico ao cliente, seguir roteiros de diálogo e oferecer suporte ou produtos de forma clara e educada.",
        category: "telemarketing",
        posted: "2024-02-07"
      },
      {
        id: 2,
        title: "Auxiliar Administrativo",
        company: "Office Solutions Ltda",
        location: "São Paulo, SP (Pinheiros)",
        salary: "R$ 1.800,00",
        salaryDetail: "CLT + benefícios",
        benefits: ["🍽️ Vale Refeição", "🏥 Plano de saúde", "📈 Vale transporte", "🎓 Treinamentos"],
        requirements: ["Ensino Médio completo", "Excel básico", "Organização", "Comunicação"],
        description: "Suporte administrativo geral, organização de documentos e atendimento ao cliente.",
        category: "administrativo",
        posted: "2024-02-06"
      },
      {
        id: 3,
        title: "Recepcionista Bilingue",
        company: "Global Business Center",
        location: "São Paulo, SP (Paulista)",
        salary: "R$ 2.200,00",
        salaryDetail: "CLT + benefícios",
        benefits: ["🍽️ Vale Refeição", "🏥 Plano de saúde", "📈 Auxílio home office", "🎓 Cursos de idiomas"],
        requirements: ["Inglês fluente", "Ensino Médio", "Atendimento ao cliente", "Boa aparência"],
        description: "Recepção de clientes internacionais, tradução simultânea e suporte administrativo.",
        category: "recepcao",
        posted: "2024-02-05"
      }
    ];
  }

  // Estatísticas
  getStats() {
    const jobs = this.getJobs();
    const applications = this.getApplications();
    
    return {
      totalJobs: jobs.length,
      totalApplications: applications.length,
      pendingApplications: applications.filter(app => app.status === 'pending').length,
      approvedApplications: applications.filter(app => app.status === 'approved').length,
      rejectedApplications: applications.filter(app => app.status === 'rejected').length,
      jobsByCategory: jobs.reduce((acc, job) => {
        acc[job.category] = (acc[job.category] || 0) + 1;
        return acc;
      }, {})
    };
  }
}

// Instância única do serviço
export const jobService = new JobService();
