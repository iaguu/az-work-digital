import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import JobList from "./components/JobList";
import JobDetail from "./components/JobDetail";
import ApplicationForm from "./components/ApplicationForm";
import KYCCheckout from "./components/KYCCheckout";
import SuccessPage from "./components/SuccessPage";
import AdminDashboard from "./components/AdminDashboard";
import AdminLogin from "./components/AdminLogin";

function App() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carregar vagas mockadas
    const mockJobs = [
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
        location: "São Paulo, SP (Vila Mariana)",
        salary: "R$ 1.820,00",
        salaryDetail: "Salário + benefícios",
        benefits: ["🍽️ Vale Alimentação", "🏥 Plano de saúde", "📝 Auxílio home office"],
        requirements: ["Ensino Médio completo", "Experiência com Office", "Organização e proatividade"],
        description: "Suporte administrativo, organização de documentos, atendimento a clientes e controle de estoque.",
        category: "administrativo",
        posted: "2024-02-06"
      },
      {
        id: 3,
        title: "Analista de Customer Success",
        company: "TechHub Solutions",
        location: "Remoto (Brasil)",
        salary: "R$ 4.500,00",
        salaryDetail: "CLT completo",
        benefits: ["💻 100% remoto", "🏥 Plano de saúde premium", "📈 Bônus anual", "🎓 Cursos gratuitos"],
        requirements: ["Ensino Superior completo", "Inglês intermediário", "Experiência com SaaS", "Excelente comunicação"],
        description: "Gerenciar relacionamento com clientes, garantir sucesso na utilização da plataforma e identificar oportunidades de upsell.",
        category: "tecnologia",
        posted: "2024-02-05"
      },
      {
        id: 4,
        title: "Desenvolvedor Frontend",
        company: "Digital Innovation Labs",
        location: "São Paulo, SP (Pinheiros)",
        salary: "R$ 5.200,00",
        salaryDetail: "PJ ou CLT",
        benefits: ["💻 Home office flexível", "🏥 Plano de saúde", "📈 Vale transporte", "🎓 Orçamento para cursos"],
        requirements: ["React/TypeScript", "CSS avançado", "Git/GitHub", "Inglês técnico"],
        description: "Desenvolver interfaces modernas e responsivas para aplicações web e mobile.",
        category: "tecnologia",
        posted: "2024-02-04"
      },
      {
        id: 5,
        title: "Coordenador de Marketing",
        company: "Growth Agency",
        location: "Remoto (Brasil)",
        salary: "R$ 6.800,00",
        salaryDetail: "CLT + bônus",
        benefits: ["🏠 Auxílio moradia", "🏥 Plano odontológico", "📈 Bônus trimestral", "🎓 MBA corporativo"],
        requirements: ["5+ anos experiência", "Google Ads", "SEO/SEM", "Liderança de equipe"],
        description: "Gerenciar campanhas de marketing digital e equipe de especialistas.",
        category: "marketing",
        posted: "2024-02-03"
      },
      {
        id: 6,
        title: "Designer UX/UI",
        company: "Creative Studio",
        location: "Rio de Janeiro, RJ (Botafogo)",
        salary: "R$ 4.800,00",
        salaryDetail: "CLT + benefícios",
        benefits: ["🎨 Estúdio criativo", "🏥 Plano de saúde", "📈 Vale alimentação", "🎓 Workshops"],
        requirements: ["Figma/Sketch", "Prototipagem", "Design thinking", "Portfólio"],
        description: "Criar experiências digitais incríveis para produtos e serviços.",
        category: "design",
        posted: "2024-02-02"
      },
      {
        id: 7,
        title: "Vendedor de Varejo",
        company: "Fashion Store",
        location: "São Paulo, SP (Shopping Morumbi)",
        salary: "R$ 2.100,00",
        salaryDetail: "Comissão + fixo",
        benefits: ["👕 Uniforme", "🏥 Plano de saúde", "📈 Comissões atrativas", "🎓 Treinamentos"],
        requirements: ["Ensino Médio", "Experiência em vendas", "Boa comunicação", "Proatividade"],
        description: "Atender clientes e realizar vendas em loja de moda premium.",
        category: "vendas",
        posted: "2024-02-01"
      },
      {
        id: 8,
        title: "Analista de Dados",
        company: "Data Insights Corp",
        location: "Remoto (Brasil)",
        salary: "R$ 7.500,00",
        salaryDetail: "PJ + home office",
        benefits: ["💻 100% remoto", "🏥 Plano premium", "📈 Auxílio home office", "🎓 Certificações"],
        requirements: ["Python/R", "SQL", "Machine Learning", "Estatística"],
        description: "Analisar grandes volumes de dados e gerar insights estratégicos.",
        category: "tecnologia",
        posted: "2024-01-31"
      },
      {
        id: 9,
        title: "Assistente Virtual",
        company: "Virtual Assist Brasil",
        location: "Remoto (Brasil)",
        salary: "R$ 1.800,00",
        salaryDetail: "PJ flexível",
        benefits: ["💻 Home office", "🏥 Plano de saúde", "📈 Bônus por meta", "🎓 Capacitação"],
        requirements: ["Organização", "Comunicação", "Office avançado", "Inglês básico"],
        description: "Suporte administrativo remoto para empresários e executivos.",
        category: "administrativo",
        posted: "2024-01-30"
      },
      {
        id: 10,
        title: "Social Media Manager",
        company: "Digital Marketing Agency",
        location: "Remoto (Brasil)",
        salary: "R$ 3.200,00",
        salaryDetail: "CLT + bônus",
        benefits: ["💻 Home office", "🏥 Plano de saúde", "📈 Vale alimentação", "🎓 Cursos"],
        requirements: ["Instagram/TikTok", "Copywriting", "Análise de métricas", "Criatividade"],
        description: "Gerenciar redes sociais e criar conteúdo engajador.",
        category: "marketing",
        posted: "2024-01-29"
      },
      {
        id: 11,
        title: "Recepcionista Bilingue",
        company: "International Hotel",
        location: "São Paulo, SP (Consolação)",
        salary: "R$ 2.300,00",
        salaryDetail: "CLT + benefícios",
        benefits: ["🏥 Plano de saúde", "📈 Vale alimentação", "🏠 Auxílio moradia", "🎓 Inglês corporativo"],
        requirements: ["Inglês fluente", "Espanhol básico", "Atendimento ao cliente", "Simpatia"],
        description: "Receber hóspedes internacionais e fornecer serviço 5 estrelas.",
        category: "hospitalidade",
        posted: "2024-01-28"
      },
      {
        id: 12,
        title: "Motorista de Aplicativo",
        company: "Delivery Express",
        location: "São Paulo, SP (Zona Sul)",
        salary: "R$ 2.800,00",
        salaryDetail: "Comissão + benefícios",
        benefits: ["🚗 Veículo fornecido", "🏥 Plano de saúde", "📈 Gorjetas", "🎓 Seguro"],
        requirements: ["CNH AB", "Conhecimento da cidade", "Smartphone", "Boa aparência"],
        description: "Realizar entregas rápidas e garantir satisfação do cliente.",
        category: "logística",
        posted: "2024-01-27"
      },
      {
        id: 13,
        title: "Contador Financeiro",
        company: "Finance & Tax Solutions",
        location: "Remoto (Brasil)",
        salary: "R$ 4.200,00",
        salaryDetail: "PJ + home office",
        benefits: ["💻 100% remoto", "🏥 Plano premium", "📈 Auxílio home office", "🎓 Cursos"],
        requirements: ["Contabilidade", "Excel avançado", "Tributos", "Organização"],
        description: "Gerenciar contabilidade financeira e otimizar tributos.",
        category: "finanças",
        posted: "2024-01-26"
      },
      {
        id: 14,
        title: "Professor de Inglês Online",
        company: "Global English School",
        location: "Remoto (Brasil)",
        salary: "R$ 3.500,00",
        salaryDetail: "Por hora + bônus",
        benefits: ["💻 Home office", "🏥 Plano de saúde", "📈 Bônus por aluno", "🎓 Certificações"],
        requirements: ["Inglês nativo/fluido", "Experiência docente", "Metodologias ativas", "Paciência"],
        description: "Ensinar inglês para estudantes de todo o mundo online.",
        category: "educação",
        posted: "2024-01-25"
      },
      {
        id: 15,
        title: "Técnico em Informática",
        company: "IT Support Solutions",
        location: "São Paulo, SP (Moema)",
        salary: "R$ 2.600,00",
        salaryDetail: "CLT + benefícios",
        benefits: ["🏥 Plano de saúde", "📈 Vale transporte", "🎓 Cursos técnicos", "🔧 Ferramentas"],
        requirements: ["Hardware/Software", "Redes", "Suporte técnico", "Certificações"],
        description: "Oferecer suporte técnico e manutenção de sistemas.",
        category: "tecnologia",
        posted: "2024-01-24"
      },
      {
        id: 16,
        title: "Assistente de Produção",
        company: "Media Production House",
        location: "Rio de Janeiro, RJ (Barra)",
        salary: "R$ 2.200,00",
        salaryDetail: "CLT + extras",
        benefits: ["🎥 Produções", "🏥 Plano de saúde", "📈 Vale alimentação", "🎓 Workshops"],
        requirements: ["Produção audiovisual", "Edição", "Organização", "Criatividade"],
        description: "Apoiar equipe de produção em projetos de mídia.",
        category: "mídia",
        posted: "2024-01-23"
      },
      {
        id: 17,
        title: "Estagiário de Marketing",
        company: "Startup Tech",
        location: "São Paulo, SP (Vila Olímpia)",
        salary: "R$ 1.200,00",
        salaryDetail: "Bolsa-auxílio + benefícios",
        benefits: ["🏥 Plano de saúde", "📈 Vale transporte", "🎓 Cursos", "🚀 Oportunidade de crescimento"],
        requirements: ["Cursando Marketing/ADM", "Criatividade", "Redes sociais", "Proatividade"],
        description: "Apoiar equipe de marketing com ações digitais e criativas.",
        category: "estágio",
        posted: "2024-01-22"
      },
      {
        id: 18,
        title: "Consultor de Vendas B2B",
        company: "Business Solutions Corp",
        location: "Remoto (Brasil)",
        salary: "R$ 8.000,00",
        salaryDetail: "Comissão alta + bônus",
        benefits: ["💻 Home office", "🏥 Plano premium", "📈 Carro corporativo", "🎓 Treinamentos"],
        requirements: ["Vendas B2B", "Negociação", "CRM", "Inglês"],
        description: "Vender soluções corporativas para grandes empresas.",
        category: "vendas",
        posted: "2024-01-21"
      }
    ];
    
    setTimeout(() => {
      setJobs(mockJobs);
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <Router>
      <div className="app">
        <Routes>
          {/* Rotas Públicas */}
          <Route path="/" element={
            <>
              <Header />
              <main className="main-content">
                <JobList jobs={jobs} loading={loading} />
              </main>
            </>
          } />
          <Route path="/job/:id" element={
            <>
              <Header />
              <main className="main-content">
                <JobDetail jobs={jobs} />
              </main>
            </>
          } />
          <Route path="/apply/:id" element={
            <>
              <Header />
              <main className="main-content">
                <ApplicationForm jobs={jobs} />
              </main>
            </>
          } />
          <Route path="/kyc/:id" element={
            <>
              <Header />
              <main className="main-content">
                <KYCCheckout />
              </main>
            </>
          } />
          <Route path="/success" element={
            <>
              <Header />
              <main className="main-content">
                <SuccessPage />
              </main>
            </>
          } />
          
          {/* Rotas Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
