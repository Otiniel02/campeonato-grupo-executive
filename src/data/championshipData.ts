import { CalendarEvent, CmsConfig, Colleague, GameInfo, PublicSettings, Registration } from '../types';

export const GAMES: GameInfo[] = [
  {
    id: 'matraquilhos',
    name: 'Matraquilhos',
    cardDescription: 'Torneio em duplas, com fase de grupos e eliminatórias.',
    shortSubtitle: 'Torneio em duplas (2 jogadores)',
    badgeLabel: 'Duplas',
    mode: 'doubles',
    image: '/images/matraquilhos-hd.jpg',
    maxSlots: 16,
    slotUnit: 'duplas',
    venue: 'Espaço Convívio — Piso 2',
    duration: '15 min / jogo',
    formatDescription:
      'Fase de grupos e eliminatórias à melhor de 3 partidas (até 7 golos por partida).',
    prize: 'Troféu Grupo Executive + Jantar de Equipa',
    highlights: [
      'Duplas de 2 colaboradores ou emparelhamento automático',
      'Proibido girar as barras 360° ("molinete")',
      'Final à melhor de 5 partidas',
    ],
  },
  {
    id: 'xadrez',
    name: 'Xadrez',
    cardDescription: 'Sistema suíço de 5 rondas em ritmo rápido.',
    shortSubtitle: 'Torneio individual',
    badgeLabel: 'Individual',
    mode: 'individual',
    image: '/images/xadrez-hd.jpg',
    maxSlots: 24,
    slotUnit: 'jogadores',
    venue: 'Sala Estratégia — Piso 3',
    duration: '10 min + 5 seg',
    formatDescription:
      'Sistema suíço em 5 rondas (10+5), com os 4 melhores apurados para as eliminatórias.',
    prize: 'Troféu Rei Dourado + Tabuleiro Profissional',
    highlights: [
      'Ritmo rápido oficial: 10 min + 5 seg por jogada',
      'Emparelhamento equilibrado por sistema suíço',
      'Relógios digitais disponibilizados pela organização',
    ],
  },
  {
    id: 'damas',
    name: 'Damas',
    cardDescription: 'Regras clássicas com fase de grupos e eliminatórias.',
    shortSubtitle: 'Torneio individual',
    badgeLabel: 'Individual',
    mode: 'individual',
    image: '/images/damas-hd.jpg',
    maxSlots: 24,
    slotUnit: 'jogadores',
    venue: 'Espaço Café — Piso 1',
    duration: '15 min / partida',
    formatDescription:
      'Regras clássicas em tabuleiro 8×8, com fase de grupos e eliminatórias directas.',
    prize: 'Troféu Executive Damas + Cabaz Gourmet',
    highlights: [
      'Captura obrigatória segundo as regras clássicas',
      'Controlo máximo de 15 minutos por partida',
      'Aberto a todos os níveis de experiência',
    ],
  },
  {
    id: 'tenis-de-mesa',
    name: 'Ténis de Mesa',
    cardDescription: 'Jogos rápidos à melhor de 3 partidas até 11 pontos.',
    shortSubtitle: 'Torneio individual',
    badgeLabel: 'Individual',
    mode: 'individual',
    image: '/images/tenis-de-mesa.jpg',
    maxSlots: 24,
    slotUnit: 'jogadores',
    venue: 'Zona Desportiva — Piso 0',
    duration: '15 min / jogo',
    formatDescription:
      'Fase de grupos e eliminatórias à melhor de 3 partidas (11 pontos, diferença de 2). Final à melhor de 5.',
    prize: 'Troféu Ténis de Mesa + Raquete Profissional',
    highlights: [
      'Partidas até 11 pontos com troca de serviço a cada 2 pontos',
      'Raquetes e bolas oficiais fornecidas no local',
      'Meias-finais e Final à melhor de 5 partidas',
    ],
  },
];

export const COMPANIES: string[] = ['Bee Executive', 'Blend', 'Edicenter'];

export const DEPARTMENTS: string[] = [
  'Direcção',
  'Administrativo',
  'Recursos Humanos',
  'Finanças',
  'Criativa',
  'Relações Públicas',
  'Web',
  'Redes Sociais',
  'Media',
  'Atendimento ao Cliente',
  'Serviços Gerais',
  'Outro',
];

export const COLLEAGUES: Colleague[] = [
  {
    id: 'tiago-martins',
    name: 'Tiago Martins',
    department: 'Web',
    email: 'tiago.martins@grupoexecutive.pt',
    avatarUrl: '/images/avatar-tiago.png',
    initials: 'TM',
    avatarBg: 'linear-gradient(135deg, #2e333d, #111317)',
  },
  {
    id: 'mariana-costa',
    name: 'Mariana Costa',
    department: 'Criativa',
    email: 'mariana.costa@grupoexecutive.pt',
    initials: 'MC',
    avatarBg: 'linear-gradient(135deg, #1f2937, #4b5563)',
  },
  {
    id: 'diogo-ferreira',
    name: 'Diogo Ferreira',
    department: 'Web',
    email: 'diogo.ferreira@grupoexecutive.pt',
    initials: 'DF',
    avatarBg: 'linear-gradient(135deg, #4b5563, #1f2937)',
  },
  {
    id: 'ines-oliveira',
    name: 'Inês Oliveira',
    department: 'Redes Sociais',
    email: 'ines.oliveira@grupoexecutive.pt',
    initials: 'IO',
    avatarBg: 'linear-gradient(135deg, #6b7280, #374151)',
  },
  {
    id: 'rui-almeida',
    name: 'Rui Almeida',
    department: 'Media',
    email: 'rui.almeida@grupoexecutive.pt',
    initials: 'RA',
    avatarBg: 'linear-gradient(135deg, #374151, #111827)',
  },
  {
    id: 'beatriz-santos',
    name: 'Beatriz Santos',
    department: 'Recursos Humanos',
    email: 'beatriz.santos@grupoexecutive.pt',
    initials: 'BS',
    avatarBg: 'linear-gradient(135deg, #1f2937, #111317)',
  },
  {
    id: 'joao-pereira',
    name: 'João Pereira',
    department: 'Atendimento ao Cliente',
    email: 'joao.pereira@grupoexecutive.pt',
    initials: 'JP',
    avatarBg: 'linear-gradient(135deg, #4b5563, #1f2937)',
  },
  {
    id: 'sofia-rodrigues',
    name: 'Sofia Rodrigues',
    department: 'Finanças',
    email: 'sofia.rodrigues@grupoexecutive.pt',
    initials: 'SR',
    avatarBg: 'linear-gradient(135deg, #525866, #1d2128)',
  },
];

export const INITIAL_REGISTRATIONS: Registration[] = [];

export const CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'ev-1',
    dateLabel: '1 de Fevereiro',
    dayNumber: '01',
    month: 'FEV',
    time: '00:00',
    title: 'Encerramento das Inscrições',
    description:
      'Fecho oficial das inscrições nas quatro modalidades. Após esta data será elaborado o calendário de jogos.',
    location: 'Portal Grupo Executive',
    gameId: 'todos',
    phase: 'Inscrições',
  },
  {
    id: 'ev-2',
    dateLabel: 'Após 1 de Fevereiro',
    dayNumber: 'TBD',
    month: 'FEV',
    time: 'A definir',
    title: 'Sorteio Oficial & Calendário de Jogos',
    description:
      'Publicação dos grupos, emparelhamento de duplas e calendário completo das jornadas.',
    location: 'Portal Grupo Executive',
    gameId: 'todos',
    phase: 'Sorteio',
  },
  {
    id: 'ev-3',
    dateLabel: 'A anunciar após encerramento',
    dayNumber: 'TBD',
    month: 'FEV',
    time: 'A definir',
    title: 'Fase de Grupos & Eliminatórias',
    description:
      'Matraquilhos, Xadrez, Damas e Ténis de Mesa conforme o calendário oficial divulgado após o fecho das inscrições.',
    location: 'Sede Grupo Executive',
    gameId: 'todos',
    phase: 'Fase de Grupos',
  },
  {
    id: 'ev-4',
    dateLabel: 'A anunciar após encerramento',
    dayNumber: 'TBD',
    month: 'FEV',
    time: 'A definir',
    title: 'Grandes Finais & Entrega de Troféus',
    description: 'Finais ao vivo e cerimónia oficial de entrega dos troféus.',
    location: 'Auditório Grupo Executive',
    gameId: 'todos',
    phase: 'Final',
  },
];

export const RULES_SECTIONS = [
  {
    id: 'gerais',
    title: 'Elegibilidade e Inscrições',
    items: [
      'Participação gratuita aberta a todos os colaboradores da Bee Executive, Blend e Edicenter.',
      'Inscrições abertas até 1 de Fevereiro nesta plataforma (encerramento automático no dia 1 de Fevereiro).',
      'O calendário oficial de jogos e o emparelhamento de duplas serão publicados após o fecho das inscrições.',
    ],
  },
  {
    id: 'matraquilhos',
    title: 'Regras de Matraquilhos',
    items: [
      'Duplas de 2 jogadores; troca de posição permitida apenas entre golos ou partidas.',
      'Fase de grupos à melhor de 3 partidas (7 golos); Final à melhor de 5.',
      'Proibido girar as barras 360° ("molinete"), revertendo a posse para o adversário.',
    ],
  },
  {
    id: 'xadrez',
    title: 'Regras de Xadrez',
    items: [
      'Sistema suíço de 5 rondas em ritmo rápido (10 minutos + 5 segundos).',
      'Aplicam-se as regras oficiais FIDE (peça tocada, peça jogada).',
      'Os 4 primeiros classificados avançam para as meias-finais.',
    ],
  },
  {
    id: 'damas',
    title: 'Regras de Damas',
    items: [
      'Tabuleiro clássico 8×8 com 12 peças por jogador.',
      'Captura obrigatória, privilegiando a sequência com mais peças capturadas.',
      'Limite máximo de 15 minutos por partida.',
    ],
  },
  {
    id: 'tenis-de-mesa',
    title: 'Regras de Ténis de Mesa',
    items: [
      'Jogos individuais à melhor de 3 partidas até 11 pontos (vantagem mínima de 2).',
      'Meias-finais e Final disputadas à melhor de 5 partidas.',
      'Dois serviços consecutivos por jogador; empate a 10-10 alterna a cada ponto.',
    ],
  },
  {
    id: 'desportivismo',
    title: 'Desportivismo, Pontualidade e Prémios',
    items: [
      'Respeito e espírito desportivo obrigatórios em todas as jornadas.',
      'Tolerância máxima de 10 minutos face à hora agendada.',
      'Os campeões de cada modalidade recebem o Troféu Oficial Grupo Executive.',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    id: 'faq-1',
    q: 'Posso inscrever-me em mais do que uma modalidade?',
    a: 'Sim. Podes participar em quantas modalidades desejares, com horários coordenados para evitar sobreposições.',
  },
  {
    id: 'faq-2',
    q: 'Preciso de levar raquete própria para Ténis de Mesa?',
    a: 'Não é obrigatório. A organização disponibiliza raquetes e bolas oficiais, mas podes usar equipamento próprio regulamentar.',
  },
  {
    id: 'faq-3',
    q: 'Posso inscrever-me em Matraquilhos sem parceiro?',
    a: 'Sim. Escolhe a opção individual no formulário e a organização fará o emparelhamento antes do sorteio.',
  },
  {
    id: 'faq-4',
    q: 'Em que horários decorrem os jogos?',
    a: 'Preferencialmente na pausa de almoço (12h30 – 14h00) ou no final do dia (17h30 – 19h00).',
  },
];

export const DEFAULT_CMS_FALLBACK: CmsConfig = {
  brand: {
    siteName: 'Grupo Executive',
    tagline: 'Campeonatos Internos',
    logoUrl: '/images/logo-grupo-executive.png',
    trophyImageUrl: '/images/hero-trophy-gold.png',
    heroAccentImageUrl: '/images/xadrez-hd.jpg',
    heroImageUrl: '/images/executive-hero-mono.jpg',
    footerCopyright: '© 2026 Grupo Executive. Todos os direitos reservados.',
    institutionalEmail: 'campeonatos@grupoexecutive.pt',
    institutionalPhone: '+351 210 000 420',
    headquarters: 'Sede Grupo Executive · Lisboa',
    socialLinks: {
      linkedin: 'https://www.linkedin.com',
      instagram: 'https://www.instagram.com',
      youtube: 'https://www.youtube.com',
    },
  },
  ui: {
    statsButtonLabel: 'Minhas Estatísticas',
    loginButtonLabel: 'Entrar',
    accountButtonLabel: 'A minha conta',
  },
  home: {
    heroBadge: 'Competições Internas · 2026',
    heroTitleLine1: 'Competições Internas',
    heroTitlePrefix: 'do Grupo',
    heroTitleHighlight: 'Executive',
    heroSubtitle:
      'Participa, representa o teu departamento e conquista o título.',
    heroPrimaryCta: 'Inscreve-te Agora',
    heroSecondaryCta: 'Ver Classificação',
    statsDatesLabel: 'Inscrições até',
    statsDatesValue: '1 de Fevereiro',
    statsParticipantsLabel: 'Participantes inscritos',
    statsFinalsLabel: 'Calendário de Jogos',
    statsFinalsValue: 'Após 1 de Fevereiro',
    modalitiesHeading: 'Jogos Disponíveis',
    ctaTitleLine1: 'Mais do que competição,',
    ctaTitleLine2: 'fortalecemos a nossa equipa.',
    ctaDescription:
      'Um espaço de convívio, respeito e espírito desportivo entre todos os colaboradores do Grupo Executive.',
    ctaButtonLabel: 'Participa Já',
  },
  pages: {
    competicoes: {
      badge: '4 Modalidades Oficiais',
      title: 'Competições',
      subtitle: 'Formatos, locais, prémios e disponibilidade em tempo real.',
    },
    classificacao: {
      badge: 'Resultados Oficiais',
      title: 'Classificação Geral',
      subtitle: 'Acompanha o desempenho e a tabela actualizada de todas as modalidades.',
    },
    calendario: {
      badge: 'Inscrições até 1 de Fevereiro',
      title: 'Calendário Oficial',
      subtitle:
        'As inscrições encerram a 1 de Fevereiro. Após o encerramento será definido e publicado o calendário completo de jogos.',
      programHeading: 'Etapas do Campeonato',
    },
    regulamento: {
      badge: 'Documento Oficial · 2026',
      title: 'Regulamento',
      subtitle: 'Normas de participação, regras técnicas e princípios de desportivismo.',
      rulesHeading: 'Normas por Modalidade',
      ctaTitle: 'Pronto para competir?',
      ctaSubtitle: 'Consulta as datas das eliminatórias ou confirma já a tua inscrição.',
    },
    sobre: {
      badge: 'Cultura Interna',
      title: 'Sobre Nós',
      subtitle: 'Uma iniciativa do Grupo Executive dedicada ao bem-estar e à união entre equipas.',
      missionBadge: 'A Nossa Missão',
      missionTitle: 'Transformar pausas do quotidiano em momentos memoráveis.',
      missionText:
        'Unimos colaboradores de todas as áreas em quatro modalidades clássicas, promovendo a proximidade, a confiança e o orgulho de representar cada departamento.',
      missionCtaPrimary: 'Inscreve-te Agora',
      missionCtaSecondary: 'Ver Regulamento',
      committeeHeading: 'Comissão Organizadora',
      faqHeading: 'Perguntas Frequentes',
      contactHeading: 'Contactar Organização',
    },
    inscricao: {
      badge: 'Inscrições até 1 de Fevereiro',
      title: 'Inscrição Oficial',
      subtitle: 'Escolhe a modalidade e confirma a tua participação antes de 1 de Fevereiro.',
    },
    auth: {
      loginTitle: 'Iniciar Sessão',
      loginSubtitle: 'Acede às tuas estatísticas, resultados e classificação.',
      registerTitle: 'Criar Conta',
      registerSubtitle: 'Regista-te para acompanhar o teu percurso nas Competições Internas.',
    },
  },
  rulesPillars: [
    { id: 'pil-1', icon: 'users', title: 'Inscrição Gratuita', desc: 'Aberto a todos os colaboradores.' },
    { id: 'pil-2', icon: 'clock', title: 'Tolerância 10 min', desc: 'Pontualidade em cada jornada.' },
    { id: 'pil-3', icon: 'shield', title: 'Desportivismo', desc: 'Respeito e transparência.' },
    { id: 'pil-4', icon: 'trophy', title: 'Prémios Oficiais', desc: 'Troféus em todas as modalidades.' },
  ],
  values: [
    {
      id: 'val-1',
      icon: 'handshake',
      title: 'Espírito de Equipa',
      description: 'Aproximamos departamentos e reforçamos ligações além do trabalho diário.',
    },
    {
      id: 'val-2',
      icon: 'target',
      title: 'Competição Saudável',
      description: 'Estratégia, foco e superação com o respeito sempre em primeiro lugar.',
    },
    {
      id: 'val-3',
      icon: 'sparkles',
      title: 'Aberto a Todos',
      description: 'Do iniciante ao experiente, quatro modalidades pensadas para todos.',
    },
  ],
  committee: [
    {
      id: 'com-1',
      role: 'Coordenação Geral',
      team: 'Cultura & Pessoas',
      location: 'Sede · Piso 2',
      description: 'Logística, inscrições, emparelhamento de duplas e entrega de prémios.',
    },
    {
      id: 'com-2',
      role: 'Arbitragem & Tabela',
      team: 'Comissão Desportiva',
      location: 'Zona Desportiva',
      description: 'Sorteio oficial, validação de resultados e gestão das classificações.',
    },
    {
      id: 'com-3',
      role: 'Comunicação Interna',
      team: 'Marketing & Eventos',
      location: 'Intranet Executive',
      description: 'Destaques das jornadas, fotografia e acompanhamento das Finais.',
    },
  ],
  games: GAMES,
  calendarEvents: CALENDAR_EVENTS,
  rulesSections: RULES_SECTIONS,
  faqItems: FAQ_ITEMS,
  customSections: [],
  navItems: [
    { id: 'nav-inicio', label: 'Início', target: 'inicio', visibleInHeader: true, visibleInFooter: false, order: 1 },
    { id: 'nav-competicoes', label: 'Competições', target: 'competicoes', visibleInHeader: true, visibleInFooter: true, order: 2 },
    { id: 'nav-classificacao', label: 'Classificação', target: 'classificacao', visibleInHeader: true, visibleInFooter: true, order: 3 },
    { id: 'nav-calendario', label: 'Calendário', target: 'calendario', visibleInHeader: true, visibleInFooter: true, order: 4 },
    { id: 'nav-regulamento', label: 'Regulamento', target: 'regulamento', visibleInHeader: true, visibleInFooter: true, order: 5 },
    { id: 'nav-sobre', label: 'Sobre Nós', target: 'sobre', visibleInHeader: true, visibleInFooter: true, order: 6 },
  ],
};

export const DEFAULT_PUBLIC_SETTINGS: PublicSettings = {
  registrationsOpen: true,
  registrationDeadline: '2027-02-01',
  allowUserSignup: true,
  pointsWin: 3,
  pointsDraw: 1,
  pointsLoss: 0,
  maintenanceNotice: '',
};

export function getGameName(gameId: string, games: GameInfo[] = GAMES): string {
  return games.find((g) => g.id === gameId)?.name || gameId;
}

export function getInitials(name: string): string {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .map((p) => p[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
