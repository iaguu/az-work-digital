import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import JobList from '../../components/JobList.jsx';
import { jobService } from '../../services/jobService.js';

// Mock do jobService
vi.mock('../../services/jobService.js', () => ({
  jobService: {
    getJobs: vi.fn(),
    getApplicationsByJob: vi.fn()
  }
}));

const mockJobs = [
  {
    id: 1,
    title: "Desenvolvedor Frontend",
    company: "Tech Company",
    location: "São Paulo, SP",
    salary: "R$ 5.000,00",
    benefits: ["🍽️ Vale Refeição", "🏥 Plano de saúde"],
    requirements: ["React", "TypeScript", "CSS"],
    description: "Desenvolvimento de interfaces modernas",
    category: "tecnologia",
    posted: "2024-02-07"
  },
  {
    id: 2,
    title: "Designer UX/UI",
    company: "Design Studio",
    location: "Remoto",
    salary: "R$ 4.000,00",
    benefits: ["💻 Home office", "🏥 Plano de saúde"],
    requirements: ["Figma", "Adobe XD", "Prototipagem"],
    description: "Criação de experiências de usuário",
    category: "design",
    posted: "2024-02-06"
  }
];

const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('JobList Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve mostrar loading state', () => {
    jobService.getJobs.mockReturnValue([]);
    
    renderWithRouter(<JobList loading={true} />);
    
    expect(screen.getByText('Carregando vagas...')).toBeInTheDocument();
  });

  it('deve renderizar lista de vagas', async () => {
    jobService.getJobs.mockReturnValue(mockJobs);
    jobService.getApplicationsByJob.mockReturnValue([]);
    
    renderWithRouter(<JobList loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('🚀 Encontre Sua Oportunidade Perfeita')).toBeInTheDocument();
    });
    
    expect(screen.getByText('Desenvolvedor Frontend')).toBeInTheDocument();
    expect(screen.getByText('Tech Company')).toBeInTheDocument();
    expect(screen.getByText('Designer UX/UI')).toBeInTheDocument();
    expect(screen.getByText('Design Studio')).toBeInTheDocument();
  });

  it('deve mostrar mensagem quando não há vagas', () => {
    jobService.getJobs.mockReturnValue([]);
    
    renderWithRouter(<JobList loading={false} />);
    
    expect(screen.getByText('Nenhuma vaga disponível no momento.')).toBeInTheDocument();
  });

  it('deve exibir informações detalhadas da vaga', async () => {
    jobService.getJobs.mockReturnValue(mockJobs);
    jobService.getApplicationsByJob.mockReturnValue([]);
    
    renderWithRouter(<JobList loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('R$ 5.000,00')).toBeInTheDocument();
      expect(screen.getByText('São Paulo, SP')).toBeInTheDocument();
      expect(screen.getByText('React')).toBeInTheDocument();
      expect(screen.getByText('TypeScript')).toBeInTheDocument();
    });
  });

  it('deve mostrar contador de candidaturas', async () => {
    jobService.getJobs.mockReturnValue(mockJobs);
    jobService.getApplicationsByJob.mockReturnValue([
      { id: 1, name: 'John Doe' },
      { id: 2, name: 'Jane Smith' }
    ]);
    
    renderWithRouter(<JobList loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('2 candidaturas')).toBeInTheDocument();
    });
  });

  it('deve renderizar botão de candidatura', async () => {
    jobService.getJobs.mockReturnValue(mockJobs);
    jobService.getApplicationsByJob.mockReturnValue([]);
    
    renderWithRouter(<JobList loading={false} />);
    
    await waitFor(() => {
      const applyButtons = screen.getAllByText('Ver Detalhes e Candidatar');
      expect(applyButtons.length).toBe(2);
    });
  });

  it('deve ter link correto para detalhes da vaga', async () => {
    jobService.getJobs.mockReturnValue(mockJobs);
    jobService.getApplicationsByJob.mockReturnValue([]);
    
    renderWithRouter(<JobList loading={false} />);
    
    await waitFor(() => {
      const applyButton = screen.getAllByText('Ver Detalhes e Candidatar')[0];
      expect(applyButton.closest('a')).toHaveAttribute('href', '/job/1');
    });
  });

  it('deve mostrar benefícios formatados', async () => {
    jobService.getJobs.mockReturnValue(mockJobs);
    jobService.getApplicationsByJob.mockReturnValue([]);
    
    renderWithRouter(<JobList loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('🍽️ Vale Refeição')).toBeInTheDocument();
      expect(screen.getByText('🏥 Plano de saúde')).toBeInTheDocument();
    });
  });

  it('deve mostrar requisitos formatados', async () => {
    jobService.getJobs.mockReturnValue(mockJobs);
    jobService.getApplicationsByJob.mockReturnValue([]);
    
    renderWithRouter(<JobList loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('React')).toBeInTheDocument();
      expect(screen.getByText('TypeScript')).toBeInTheDocument();
      expect(screen.getByText('CSS')).toBeInTheDocument();
    });
  });

  it('deve mostrar estatísticas no header', async () => {
    jobService.getJobs.mockReturnValue(mockJobs);
    jobService.getApplicationsByJob.mockReturnValue([]);
    
    renderWithRouter(<JobList loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText(/🔥 Mais de \d+ vagas exclusivas/)).toBeInTheDocument();
    });
  });

  describe('Integração com localStorage', () => {
    it('deve carregar vagas do localStorage quando disponível', () => {
      const savedJobs = [
        { id: 3, title: 'Vaga Salva', company: 'Empresa Teste' }
      ];
      localStorage.setItem('azwork_jobs', JSON.stringify(savedJobs));
      
      jobService.getJobs.mockReturnValue(savedJobs);
      
      renderWithRouter(<JobList loading={false} />);
      
      expect(screen.getByText('Vaga Salva')).toBeInTheDocument();
      expect(screen.getByText('Empresa Teste')).toBeInTheDocument();
    });
  });

  describe('Responsividade', () => {
    it('deve ter classes CSS responsivas', async () => {
      jobService.getJobs.mockReturnValue(mockJobs);
      jobService.getApplicationsByJob.mockReturnValue([]);
      
      renderWithRouter(<JobList loading={false} />);
      
      await waitFor(() => {
        const jobCards = screen.getAllByTestId('job-card');
        jobCards.forEach(card => {
          expect(card).toHaveClass('job-card');
        });
      });
    });
  });
});
