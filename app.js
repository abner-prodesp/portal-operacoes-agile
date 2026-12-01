(() => {
  'use strict';

  const STORAGE_KEY = 'portal_operacoes_spm_v1';
  const SESSION_USER_KEY = 'portal_operacoes_session_user_v1';
  const THEME_STORAGE_KEY = 'portal_operacoes_theme_v1';
  const DEFAULT_FIREBASE_URL = 'https://portal-operacoes-spm-default-rtdb.firebaseio.com';

  const ROLES_CATALOG = ['PM', 'LT', 'REQ', 'DEV', 'QA'];
  const EXTRA_ROLES = ['LT', 'REQ', 'DEV', 'QA'];

  const MODULE_PERMISSIONS_CATALOG = [
    { key: 'board', label: 'Board SPM' },
    { key: 'backlog', label: 'Backlog (Poker)' },
    { key: 'apontamento', label: 'Meu Apontamento' },
    { key: 'capacity', label: 'Gestão de Capacity' },
    { key: 'dashboard', label: 'Dashboard Executivo' },
    { key: 'faturamento', label: 'Faturamento' },
    { key: 'integrations', label: 'Avisos & Config' }
  ];

  const BILLING_STATUS_OPTIONS = [
    'Não Faturado',
    'Aguardando Aceite / Link',
    'Pronto p/ Faturar',
    'Faturado'
  ];

  const BILLING_APPROVERS_PRESET = [
    'Roseli',
    'Júlio César',
    'Abner Maciel',
    'Susana Maria',
    'Sheyla Aparecida',
    'Bruna Manali'
  ];

  const HEALTH_OPTIONS = ['Verde', 'Amarelo', 'Vermelho', 'Cinza'];

  const GATE_OPTIONS = [
    { id: 'none', label: 'Sem trava adicional' },
    { id: 'assign', label: 'Link SharePoint/OneDrive + Alocação' },
    { id: 'homol', label: 'Evidência SharePoint/OneDrive' },
    { id: 'gmud', label: 'Número da GMUD obrigatório' },
    { id: 'block', label: 'Motivo + Tipo de Bloqueio' },
    { id: 'cancel', label: 'Justificativa de Cancelamento' }
  ];

  const ROUTINE_CATEGORIES = [
    'Reuniões / Alinhamentos',
    'Code Review / Git / PR',
    'GMUD / Implantação',
    'Suporte / Dúvidas / Outros'
  ];

  const DEFAULT_WORKFLOW = [
    { id: 'backlog', label: 'Backlog', roles: ['PM', 'REQ', 'LT'], from: [], gate: 'none' },
    { id: 'afazer', label: 'A Fazer', roles: ['PM', 'LT', 'REQ'], from: ['backlog', 'pronto_dev'], gate: 'none' },
    { id: 'pronto_dev', label: 'Pronto p/ Dev', roles: ['PM', 'LT', 'REQ'], from: ['afazer'], gate: 'assign' },
    { id: 'em_dev', label: 'Em Desenvolvimento', roles: ['PM', 'DEV'], from: ['pronto_dev', 'em_revisao_lt', 'reprovado_qa'], gate: 'none' },
    { id: 'em_revisao_lt', label: 'Em Revisão LT', roles: ['PM', 'LT'], from: ['em_dev'], gate: 'none' },
    { id: 'em_teste_qa', label: 'Em Teste / QA', roles: ['PM', 'QA'], from: ['em_revisao_lt'], gate: 'none' },
    { id: 'reprovado_qa', label: 'Reprovado QA', roles: ['PM', 'QA'], from: ['em_teste_qa'], gate: 'none' },
    { id: 'aguard_homol', label: 'Aguard. Homologação', roles: ['PM', 'LT', 'QA'], from: ['em_teste_qa'], gate: 'none' },
    { id: 'em_homol', label: 'Em Homologação', roles: ['PM', 'LT', 'QA'], from: ['aguard_homol'], gate: 'none' },
    { id: 'aguard_gmud', label: 'Aguard. GMUD / Prod.', roles: ['PM', 'LT'], from: ['em_homol'], gate: 'homol' },
    { id: 'concluido', label: 'Concluído', roles: ['PM'], from: ['aguard_gmud'], gate: 'gmud' },
    { id: 'bloqueado', label: 'Bloqueado / Impedido', roles: ['PM', 'LT', 'DEV', 'QA'], from: ['ANY'], gate: 'block' },
    { id: 'cancelado', label: 'Cancelado', roles: ['PM'], from: ['ANY'], gate: 'cancel' }
  ];

  const DEFAULT_USERS = [
    {
      id: 'pm_abner',
      name: 'Abner Maciel',
      menuLabel: 'Abner Maciel (GP / PM)',
      role: 'PM',
      perms: ['PM', 'LT', 'REQ', 'DEV', 'QA'],
      modules: ['board', 'backlog', 'apontamento', 'capacity', 'dashboard', 'faturamento', 'integrations'],
      pass: 'pm123',
      email: 'abner.maciel@prodesp.sp.gov.br',
      mustChangePassword: false,
      active: true
    },
    {
      id: 'lt_susana',
      name: 'Susana Maria',
      menuLabel: 'Susana Maria (Líder Técnica)',
      role: 'LT',
      perms: ['LT'],
      modules: ['board', 'backlog', 'apontamento', 'capacity', 'dashboard', 'faturamento'],
      pass: 'lt123',
      email: 'susana.carvalho@prodesp.sp.gov.br',
      mustChangePassword: false,
      active: true
    },
    {
      id: 'req_diego',
      name: 'Diego Fernandes',
      menuLabel: 'Diego Fernandes (Req / QA)',
      role: 'REQ/QA',
      perms: ['REQ', 'QA'],
      modules: ['board', 'backlog', 'apontamento'],
      pass: 'qa123',
      email: 'diego.melo@prodesp.sp.gov.br',
      mustChangePassword: false,
      active: true
    },
    {
      id: 'dev_alan',
      name: 'Alan Raposo',
      menuLabel: 'Alan Raposo (DEV)',
      role: 'DEV',
      perms: ['DEV'],
      modules: ['board', 'apontamento'],
      pass: 'dev123',
      email: 'alan.raposo@prodesp.sp.gov.br',
      mustChangePassword: false,
      active: true
    },
    {
      id: 'dev_gabriel',
      name: 'Gabriel Ramos',
      menuLabel: 'Gabriel Ramos (DEV)',
      role: 'DEV',
      perms: ['DEV'],
      modules: ['board', 'apontamento'],
      pass: 'dev123',
      email: 'gabriel.sousa@prodesp.sp.gov.br',
      mustChangePassword: false,
      active: true
    },
    {
      id: 'dev_guilherme',
      name: 'Guilherme Eubank',
      menuLabel: 'Guilherme Eubank (DEV)',
      role: 'DEV',
      perms: ['DEV'],
      modules: ['board', 'apontamento'],
      pass: 'dev123',
      email: 'guilherme.pereira@prodesp.sp.gov.br',
      mustChangePassword: false,
      active: true
    },
    {
      id: 'dev_paulo',
      name: 'Paulo Bernardino',
      menuLabel: 'Paulo Bernardino (DEV)',
      role: 'DEV',
      perms: ['DEV'],
      modules: ['board', 'apontamento'],
      pass: 'dev123',
      email: 'paulo.bernardino@prodesp.sp.gov.br',
      mustChangePassword: false,
      active: true
    }
  ];

  const DEFAULT_SPRINTS = [
    {
      id: 'sp_15',
      name: 'Sprint 15',
      startDate: '2026-11-16',
      endDate: '2026-11-27',
      workDays: 10,
      baseHours: 80,
      status: 'liberada',
      bh: { dev_alan: 1, dev_gabriel: 0, dev_guilherme: 0.5, dev_paulo: 0 }
    },
    {
      id: 'sp_14',
      name: 'Sprint 14',
      startDate: '2026-11-02',
      endDate: '2026-11-13',
      workDays: 10,
      baseHours: 80,
      status: 'encerrada',
      bh: {}
    }
  ];
  const INITIAL_CARDS = [
    {
      id: 'c_101',
      sprintId: 'sp_15',
      dmd: 'DMND0003499 • STRY0042199',
      storyId: '',
      title: 'Novo Fluxo de Transferência Digital',
      assigneeId: 'UNASSIGNED',
      sp: 8,
      planned: 16,
      originalPlanned: 16,
      executed: 0,
      rolloverPlanned: 0,
      sei: '140.00492000/2026-55',
      gmud: '',
      status: 'afazer',
      homolEvidence: null,
      source: 'Manual',
      reqDoc: null,
      createdAt: Date.now() - 86400000 * 3,
      startedAt: null,
      completedAt: null,
      workLogs: [],
      statusHistory: [{ date: '16/11/2026 09:00', from: 'Backlog', to: 'A Fazer', by: 'Abner Maciel (PM)' }],
      alertedLevels: [],
      blockType: '',
      blockReason: '',
      prevStatus: ''
    },
    {
      id: 'c_102',
      sprintId: 'sp_15',
      dmd: 'PRJ0032398 • STRY0029533',
      storyId: '',
      title: 'FAST TRACK - Ajuste novo formato CNPJ-A',
      assigneeId: 'dev_alan',
      sp: 10,
      planned: 20,
      originalPlanned: 20,
      executed: 17,
      rolloverPlanned: 0,
      sei: '140.00290227/2026-99',
      gmud: 'CRQ000000755120',
      status: 'em_dev',
      homolEvidence: null,
      source: 'Manual',
      reqDoc: {
        name: 'Especificacao_CNPJ_Alfanumerico.docx',
        title: 'Especificação CNPJ Alfanumérico',
        url: 'https://prodesp.sharepoint.com/sites/PortalOperacoes/Documentos/Especificacao_CNPJ_Alfanumerico.docx',
        repo: 'SharePoint / OneDrive (Prodesp)',
        uploadedBy: 'Diego Fernandes (REQ)',
        uploadedAt: '15/11/2026 14:20'
      },
      createdAt: Date.now() - 86400000 * 5,
      startedAt: '16/11/2026 10:15',
      completedAt: null,
      workLogs: [
        { date: '2026-11-18', userId: 'dev_alan', userName: 'Alan Raposo', sprintName: 'Sprint 15', hours: 8, detail: 'Validador de máscara alfanumérica e testes unitários' },
        { date: '2026-11-19', userId: 'dev_alan', userName: 'Alan Raposo', sprintName: 'Sprint 15', hours: 9, detail: 'Integração com serviço de consulta e tratamento de exceções' }
      ],
      statusHistory: [
        { date: '16/11/2026 09:30', from: 'A Fazer', to: 'Pronto p/ Dev', by: 'Susana Maria (LT)' },
        { date: '16/11/2026 10:15', from: 'Pronto p/ Dev', to: 'Em Desenvolvimento', by: 'Alan Raposo (DEV)' }
      ],
      alertedLevels: [75],
      blockType: '',
      blockReason: '',
      prevStatus: ''
    }
  ];

  const INITIAL_DETAILED_LOGS = {
    sp_15: [
      {
        id: 'dl_1',
        date: '2026-11-18',
        userId: 'dev_alan',
        userName: 'Alan Raposo',
        type: 'DEMANDA',
        cardId: 'c_102',
        refId: 'PRJ0032398 • STRY0029533',
        title: 'FAST TRACK - Ajuste novo formato CNPJ-A',
        detail: 'Validador de máscara alfanumérica e testes unitários',
        hours: 8
      },
      {
        id: 'dl_2',
        date: '2026-11-19',
        userId: 'dev_alan',
        userName: 'Alan Raposo',
        type: 'DEMANDA',
        cardId: 'c_102',
        refId: 'PRJ0032398 • STRY0029533',
        title: 'FAST TRACK - Ajuste novo formato CNPJ-A',
        detail: 'Integração com serviço de consulta e tratamento de exceções',
        hours: 9
      }
    ]
  };

  const INITIAL_BILLING_SHEET_ROWS = [
    {
      id: 'bm_init_1',
      title: 'RF17 - Verificação de Veículo para Agendamento do Exame Prático 2ª Fase',
      dmd: 'DMND0001987 • STRY0035329',
      storyId: '',
      sei: '140.00102262/2026-60',
      devName: 'Alan',
      estimatedHours: 86,
      completedHours: 51.6,
      progressPct: 60,
      dueDate: '10/28/2026',
      health: 'Amarelo',
      statusText: 'Entregue em homologação',
      billingStatus: 'Não Faturado',
      evidenceUrl: '',
      approved: false,
      approvedBy: '',
      approvedAt: ''
    },
    {
      id: 'bm_init_2',
      title: '#250774 [PUC] Alterações no Portal do Detran-SP sobre a Renúncia no Processo Único',
      dmd: 'DMND0001811 • STRY0030049',
      storyId: '',
      sei: '140.00206613/2026-19',
      devName: 'Alan',
      estimatedHours: 112,
      completedHours: 44.8,
      progressPct: 40,
      dueDate: 'A partir de 30/10/26',
      health: 'Amarelo',
      statusText: 'Aguardando a finalização da DMND0001987',
      billingStatus: 'Não Faturado',
      evidenceUrl: '',
      approved: false,
      approvedBy: '',
      approvedAt: ''
    },
    {
      id: 'bm_init_3',
      title: '#259188 - Exame Teórico - Resultado do Exame de cursos especializados no Portal Detran',
      dmd: 'DMND0001467 • STRY0039295',
      storyId: '',
      sei: '',
      devName: 'Guilherme',
      estimatedHours: 80,
      completedHours: 24,
      progressPct: 30,
      dueDate: '5/12/2026',
      health: 'Verde',
      statusText: 'Em Desenvolvimento',
      billingStatus: 'Não Faturado',
      evidenceUrl: '',
      approved: false,
      approvedBy: '',
      approvedAt: ''
    },
    {
      id: 'bm_init_4',
      title: 'Certidão de propriedade de veículo na categoria aluguel (táxi)',
      dmd: 'DMND0002466 • STRY0037688',
      storyId: '',
      sei: '',
      devName: 'Alan',
      estimatedHours: 56,
      completedHours: 56,
      progressPct: 100,
      dueDate: '10/21/2026',
      health: 'Verde',
      statusText: 'Entregue em produção, aguardando PH',
      billingStatus: 'Não Faturado',
      evidenceUrl: '',
      approved: false,
      approvedBy: '',
      approvedAt: ''
    },
    {
      id: 'bm_init_5',
      title: 'Inclusão do Pix no Transferência de Propriedade de Veículo',
      dmd: 'DMND0002908 • STRY0035069',
      storyId: '',
      sei: '140.00290227/2026-99',
      devName: 'Guilherme',
      estimatedHours: 74,
      completedHours: 74,
      progressPct: 100,
      dueDate: 'Concluído',
      health: 'Verde',
      statusText: 'Entregue em produção',
      billingStatus: 'Não Faturado',
      evidenceUrl: '',
      approved: false,
      approvedBy: '',
      approvedAt: ''
    },
    {
      id: 'bm_init_6',
      title: 'Consultar Código de Segurança',
      dmd: 'DMND0001894 • STRY0024588',
      storyId: '',
      sei: '140.00089162/2026-31',
      devName: 'Alan',
      estimatedHours: 40,
      completedHours: 40,
      progressPct: 100,
      dueDate: 'Concluído',
      health: 'Verde',
      statusText: 'Entregue em produção',
      billingStatus: 'Não Faturado',
      evidenceUrl: '',
      approved: false,
      approvedBy: '',
      approvedAt: ''
    },
    {
      id: 'bm_init_7',
      title: 'Adequação do serviço de Indicação de Condutor PJ para o aceite de condutores não habilitados',
      dmd: 'DMND0002847',
      storyId: '',
      sei: '140.00271082/2026-27',
      devName: 'A definir',
      estimatedHours: 0,
      completedHours: 0,
      progressPct: 0,
      dueDate: 'Pendente',
      health: 'Cinza',
      statusText: 'A Iniciar',
      billingStatus: 'Não Faturado',
      evidenceUrl: '',
      approved: false,
      approvedBy: '',
      approvedAt: ''
    },
    {
      id: 'bm_init_8',
      title: 'Adequação do serviço Emitir Autorização para Transferência de Veículo (ATPV-e)',
      dmd: 'DMND0003175 • F1: STRY0034192',
      storyId: '',
      sei: '140.00338608/2026-66',
      devName: 'Guilherme',
      estimatedHours: 40,
      completedHours: 40,
      progressPct: 100,
      dueDate: 'Concluído',
      health: 'Verde',
      statusText: 'Fase 1 (100%): Entregue (21/08)',
      billingStatus: 'Não Faturado',
      evidenceUrl: '',
      approved: false,
      approvedBy: '',
      approvedAt: ''
    }
  ];
  const SoundFX = (() => {
    let ctx = null;
    let enabled = true;
    function getCtx() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function tone(freq, type = 'sine', duration = 0.14, delay = 0, gainVal = 0.12) {
      if (!enabled) return;
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration);
    }
    return {
      toggle() { enabled = !enabled; return enabled; },
      chime() { tone(587.33, 'triangle', 0.12, 0, 0.12); tone(880, 'sine', 0.18, 0.08, 0.12); },
      drop() { tone(440, 'sine', 0.09, 0, 0.1); },
      denied() { tone(190, 'sawtooth', 0.16, 0, 0.13); tone(145, 'sawtooth', 0.2, 0.11, 0.13); },
      critical() { tone(740, 'square', 0.11, 0, 0.09); tone(554.37, 'square', 0.11, 0.12, 0.09); tone(740, 'square', 0.14, 0.24, 0.09); },
      celebrate() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 'triangle', 0.18, i * 0.09, 0.13));
        launchConfetti();
      }
    };
  })();

  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#00f3ff', '#b026ff', '#00ff9d', '#ffb800', '#ff3366'];
    const parts = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 120,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 4,
      vy: 2.5 + Math.random() * 4,
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 8,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frames = 0;
    function draw() {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (frames < 140) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    draw();
  }

  function applySavedTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light') document.body.classList.add('light-mode');
    else document.body.classList.remove('light-mode');
  }

  function toggleTheme() {
    const isLight = document.body.classList.toggle('light-mode');
    localStorage.setItem(THEME_STORAGE_KEY, isLight ? 'light' : 'dark');
    SoundFX.drop();
  }

  let state = loadState();
  let currentUserId = sessionStorage.getItem(SESSION_USER_KEY) || null;
  let pendingTransition = null;
  let draggedCardId = null;
  let createTargetStatus = 'backlog';
  let selectedAdminUserId = null;

  function mergeDemandIdAndStory(dmdVal, storyVal) {
    const a = (dmdVal || '').trim();
    const b = (storyVal || '').trim();
    if (!a && !b) return '';
    if (!a) return b;
    if (!b || b === '—') return a;
    if (a.toLowerCase().includes(b.toLowerCase())) return a;
    return `${a} • ${b}`;
  }

  function isValidProdespLink(url) {
    if (!url) return false;
    try {
      const parsed = new URL(url.trim());
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function getCardDoc(card) {
    if (!card) return null;
    if (card.reqDoc && card.reqDoc.url) return card.reqDoc;
    if (card.reqPdf && card.reqPdf.url) return card.reqPdf;
    return null;
  }

  function buildDocObject(url, customTitle = '') {
    const cleanUrl = (url || '').trim();
    let label = (customTitle || '').trim();
    if (!label) {
      try {
        const u = new URL(cleanUrl);
        const lastSeg = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || '');
        label = lastSeg || u.hostname;
      } catch {
        label = 'Documento SharePoint / OneDrive';
      }
    }
    const uObj = getUser();
    return {
      name: label,
      title: label,
      url: cleanUrl,
      repo: 'SharePoint / OneDrive (Prodesp)',
      uploadedBy: `${uObj.name} (${uObj.role})`,
      uploadedAt: formatNowBr()
    };
  }

  function getUsers() {
    if (!Array.isArray(state.users) || !state.users.length) {
      state.users = structuredClone(DEFAULT_USERS);
    }
    return state.users;
  }

  function normalizeStateSchema(raw) {
    const fallback = {
      activeSprintId: 'sp_15',
      sprints: structuredClone(DEFAULT_SPRINTS),
      cards: structuredClone(INITIAL_CARDS),
      detailedLogs: structuredClone(INITIAL_DETAILED_LOGS),
      workflow: structuredClone(DEFAULT_WORKFLOW),
      users: structuredClone(DEFAULT_USERS),
      billingManualRows: structuredClone(INITIAL_BILLING_SHEET_ROWS),
      billingByCard: {},
      billingPermissions: { operators: [], manualCreators: [] },
      notifications: [],
      sprintClosingAlerts: {},
      config: {
        teamsUrl: '', teamsEnabled: false,
        emailService: '', emailTemplate: '', emailKey: '', emailEnabled: false,
        firebaseJson: DEFAULT_FIREBASE_URL,
        wipLimit: 2, pmBypassSequence: false
      }
    };
    if (!raw || typeof raw !== 'object') return fallback;

    const merged = {
      ...fallback,
      ...raw,
      config: { ...fallback.config, ...(raw.config || {}) },
      billingByCard: { ...(raw.billingByCard || {}) },
      billingPermissions: {
        operators: Array.isArray(raw.billingPermissions?.operators) ? raw.billingPermissions.operators : [],
        manualCreators: Array.isArray(raw.billingPermissions?.manualCreators) ? raw.billingPermissions.manualCreators : []
      },
      detailedLogs: { ...(raw.detailedLogs || {}) },
      sprintClosingAlerts: { ...(raw.sprintClosingAlerts || {}) }
    };

    if (!merged.config.firebaseJson) {
      merged.config.firebaseJson = DEFAULT_FIREBASE_URL;
    }

    if (!Array.isArray(merged.sprints) || !merged.sprints.length) {
      merged.sprints = structuredClone(DEFAULT_SPRINTS);
    } else {
      merged.sprints = merged.sprints.map(s => ({
        ...s,
        baseHours: s.baseHours !== undefined ? parseFloat(s.baseHours) : ((s.workDays || 10) * 8)
      }));
    }

    if (!Array.isArray(merged.users) || !merged.users.length) {
      merged.users = structuredClone(DEFAULT_USERS);
    } else {
      merged.users = merged.users.map(u => {
        const def = DEFAULT_USERS.find(d => d.id === u.id) || DEFAULT_USERS[3];
        return {
          ...def,
          ...u,
          modules: Array.isArray(u.modules) ? u.modules : structuredClone(def.modules),
          mustChangePassword: u.mustChangePassword !== undefined ? !!u.mustChangePassword : false,
          active: u.active !== undefined ? !!u.active : true
        };
      });
    }

    if (!Array.isArray(merged.cards)) {
      merged.cards = structuredClone(INITIAL_CARDS);
    } else {
      merged.cards = merged.cards.map(c => {
        const mergedId = mergeDemandIdAndStory(c.dmd, c.storyId);
        const existingDoc = c.reqDoc || c.reqPdf || null;
        return {
          ...c,
          dmd: mergedId,
          storyId: '',
          reqDoc: existingDoc ? { ...existingDoc, repo: 'SharePoint / OneDrive (Prodesp)' } : null,
          reqPdf: null
        };
      });
    }

    if (!Array.isArray(merged.billingManualRows)) {
      merged.billingManualRows = structuredClone(INITIAL_BILLING_SHEET_ROWS);
    } else {
      merged.billingManualRows = merged.billingManualRows.map(m => ({
        ...m,
        dmd: mergeDemandIdAndStory(m.dmd, m.storyId),
        storyId: ''
      }));
    }

    if (!Array.isArray(merged.workflow) || !merged.workflow.length) {
      merged.workflow = structuredClone(DEFAULT_WORKFLOW);
    } else {
      merged.workflow = merged.workflow.map(col => {
        const defCol = DEFAULT_WORKFLOW.find(d => d.id === col.id);
        return {
          ...col,
          gate: defCol ? defCol.gate : (col.gate || 'none')
        };
      });
    }

    if (!Array.isArray(merged.notifications)) {
      merged.notifications = [];
    }

    return merged;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return normalizeStateSchema(JSON.parse(raw));
      }
    } catch (e) {
      console.warn('Erro ao ler localStorage:', e);
    }
    return normalizeStateSchema(null);
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Erro ao salvar localStorage:', e);
    }
    pushFirebaseState();
  }

  let firebasePollTimer = null;
  let lastRemoteSignature = '';

  function getFirebaseBaseUrl() {
    const raw = (state.config?.firebaseJson || DEFAULT_FIREBASE_URL).trim();
    return raw.replace(/\/+$/, '');
  }

  function setSyncIndicator(online, labelText) {
    const el = $('.sync-status');
    if (!el) return;
    el.classList.toggle('online', !!online);
    const span = el.querySelector('span:last-child');
    if (span && labelText) span.textContent = labelText;
  }

  async function pushFirebaseState() {
    const base = getFirebaseBaseUrl();
    if (!base) return;
    try {
      const payload = {
        ...state,
        updatedAt: Date.now(),
        updatedBy: getUser()?.id || 'system'
      };
      const serialized = JSON.stringify(payload);
      lastRemoteSignature = JSON.stringify({
        activeSprintId: state.activeSprintId,
        sprints: state.sprints,
        cards: state.cards,
        detailedLogs: state.detailedLogs,
        workflow: state.workflow,
        users: state.users,
        billingManualRows: state.billingManualRows,
        billingByCard: state.billingByCard,
        billingPermissions: state.billingPermissions,
        notifications: state.notifications,
        config: state.config
      });
      const res = await fetch(`${base}/portal_operacoes_state.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: serialized
      });
      if (res.ok) setSyncIndicator(true, 'Online (Firebase)');
    } catch (e) {
      setSyncIndicator(false, 'Offline / Local');
    }
  }

  async function pullFirebaseState() {
    const base = getFirebaseBaseUrl();
    if (!base) return;
    try {
      const res = await fetch(`${base}/portal_operacoes_state.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) {
        setSyncIndicator(false, 'LocalStorage');
        return;
      }
      const remote = await res.json();
      setSyncIndicator(true, 'Online (Firebase)');
      if (!remote || typeof remote !== 'object') return;

      const remoteComparable = {
        activeSprintId: remote.activeSprintId,
        sprints: remote.sprints,
        cards: remote.cards,
        detailedLogs: remote.detailedLogs,
        workflow: remote.workflow,
        users: remote.users,
        billingManualRows: remote.billingManualRows,
        billingByCard: remote.billingByCard,
        billingPermissions: remote.billingPermissions,
        notifications: remote.notifications,
        config: remote.config
      };
      const sig = JSON.stringify(remoteComparable);
      if (sig && sig !== lastRemoteSignature) {
        lastRemoteSignature = sig;
        const mergedCfg = { ...remote.config, firebaseJson: state.config.firebaseJson || remote.config?.firebaseJson || DEFAULT_FIREBASE_URL };
        state = normalizeStateSchema({ ...remote, config: mergedCfg });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        renderAll();
      }
    } catch (e) {
      setSyncIndicator(false, 'LocalStorage');
    }
  }

  function initFirebaseSync() {
    pullFirebaseState();
    if (firebasePollTimer) clearInterval(firebasePollTimer);
    firebasePollTimer = setInterval(pullFirebaseState, 5000);
  }

  function resetDemoDataForProduction() {
    if (!isPM()) return toast('Apenas o PM pode limpar dados de teste.', 'error');
    const ok = confirm('Deseja limpar todos os cards, apontamentos e notificações de teste para iniciar com base limpa?');
    if (!ok) return;
    state.cards = [];
    state.detailedLogs = {};
    state.billingByCard = {};
    state.billingManualRows = [];
    state.notifications = [];
    state.sprintClosingAlerts = {};
    saveState();
    SoundFX.chime();
    toast('Base limpa para operação real!', 'success');
    renderAll();
  }

  function getSprintDetailedLogs(sprintId) {
    const sid = sprintId || state.activeSprintId;
    if (!state.detailedLogs[sid]) state.detailedLogs[sid] = [];
    return state.detailedLogs[sid];
  }

  function getUserRoutineHours(userId, sprintId) {
    const logs = getSprintDetailedLogs(sprintId);
    return +logs
      .filter(l => l.userId === userId && l.type === 'ROTINA')
      .reduce((a, l) => a + (parseFloat(l.hours) || 0), 0)
      .toFixed(1);
  }

  function getUserCardLoggedHours(userId, cardId, sprintId) {
    const logs = getSprintDetailedLogs(sprintId);
    return +logs
      .filter(l => l.userId === userId && l.type === 'DEMANDA' && l.cardId === cardId)
      .reduce((a, l) => a + (parseFloat(l.hours) || 0), 0)
      .toFixed(1);
  }

  function getDaysUntilEnd(endDateIso) {
    if (!endDateIso) return null;
    const parts = endDateIso.split('-').map(Number);
    if (parts.length !== 3) return null;
    const endUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((endUtc - todayUtc) / 86400000);
  }

  function checkSprintClosingAlert(forceNotify = false) {
    const sp = getSprint();
    if (!sp || sp.status === 'encerrada') return;
    const daysLeft = getDaysUntilEnd(sp.endDate);
    if (daysLeft === null) return;

    if (daysLeft <= 1) {
      const alertKey = `${sp.id}_${sp.endDate}_d${daysLeft}`;
      if (!state.sprintClosingAlerts) state.sprintClosingAlerts = {};
      if (!forceNotify && state.sprintClosingAlerts[alertKey]) return;

      state.sprintClosingAlerts[alertKey] = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

      const msg = daysLeft === 1
        ? `A ${sp.name} encerra amanhã (${formatDateBr(sp.endDate)}). Prepare o encerramento e o rollover das demandas pendentes.`
        : daysLeft === 0
          ? `A ${sp.name} encerra hoje (${formatDateBr(sp.endDate)})! Realize o fechamento da Sprint.`
          : `A ${sp.name} atingiu a data final em ${formatDateBr(sp.endDate)} (há ${Math.abs(daysLeft)} dia(s)).`;

      SoundFX.critical();
      toast(`⏳ Fechamento de Sprint: ${msg}`, 'warn');
      if (forceNotify || isPM()) {
        notify(`⏳ Fechamento Próximo — ${sp.name}`, msg, 'warn');
      }
    } else if (forceNotify) {
      toast(`A ${sp.name} encerra em ${formatDateBr(sp.endDate)} (${daysLeft} dia(s) restantes).`, 'info');
    }
  }
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);
  const getWorkflow = () => state.workflow;
  const getCol = (id) => getWorkflow().find(c => c.id === id);
  const getUser = (id) => {
    const users = getUsers();
    return users.find(u => u.id === (id || currentUserId)) || users[0];
  };
  const hasAnyRole = (allowedList) => {
    const u = getUser();
    if (!u) return false;
    return allowedList.some(r => (u.perms || []).includes(r));
  };
  const canAccessModule = (modKey) => {
    const u = getUser();
    if (!u) return false;
    if (u.role === 'PM') return true;
    if (Array.isArray(u.modules)) return u.modules.includes(modKey);
    return true;
  };
  const isPM = () => getUser().role === 'PM';
  const canEditDoc = () => hasAnyRole(['PM', 'REQ']);
  const canOperateBilling = () => {
    const u = getUser();
    if (!u) return false;
    return u.role === 'PM' || (state.billingPermissions?.operators || []).includes(u.id);
  };
  const canCreateManualBilling = () => {
    const u = getUser();
    if (!u) return false;
    return u.role === 'PM' || (state.billingPermissions?.manualCreators || []).includes(u.id);
  };
  const getSprint = (id) => state.sprints.find(s => s.id === (id || state.activeSprintId));
  const getSprintBaseHours = (sp) => {
    const s = sp || getSprint();
    return s.baseHours !== undefined ? parseFloat(s.baseHours) : ((s.workDays || 10) * 8);
  };
  const getTechUsers = () => getUsers().filter(u => u.active !== false && u.role !== 'PM' && ((u.perms || []).includes('DEV') || (u.perms || []).includes('QA')));
  const getBacklogCards = () => state.cards.filter(c => c.status === 'backlog');
  const getSprintCards = (sid) => state.cards.filter(c => c.sprintId === (sid || state.activeSprintId) && c.status !== 'backlog');

  function formatNowBr() {
    const d = new Date();
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function formatDateBr(iso) {
    if (!iso) return '—';
    const parts = iso.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso;
  }

  function getUserCapacityStats(userId, sprintId, excludeCardId = null) {
    const sp = getSprint(sprintId);
    const baseHours = getSprintBaseHours(sp);
    const bh = (sp.bh && sp.bh[userId]) || 0;
    const capNet = Math.max(0, +(baseHours - (bh * 8)).toFixed(1));
    const uCards = getSprintCards(sp.id).filter(c => c.assigneeId === userId && c.id !== excludeCardId && c.status !== 'cancelado');
    const plannedCards = uCards.reduce((a, c) => a + (parseFloat(c.planned) || 0), 0);
    const execCards = uCards.reduce((a, c) => a + (parseFloat(c.executed) || 0), 0);
    const execRoutine = getUserRoutineHours(userId, sp.id);
    const pendCards = uCards.filter(c => c.status !== 'concluido')
      .reduce((a, c) => a + Math.max(0, (parseFloat(c.planned) || 0) - (parseFloat(c.executed) || 0)), 0);
    const available = +(capNet - plannedCards - execRoutine).toFixed(1);
    const saldo = +(capNet - execCards - execRoutine - pendCards).toFixed(1);
    return { baseHours, bh, capNet, plannedCards, execCards, execRoutine, execTotal: +(execCards + execRoutine).toFixed(1), pendCards, available, saldo };
  }

  function formatOwnerLabel(roles) {
    const others = roles.filter(r => r !== 'PM');
    if (!others.length) return 'PM (Exclusivo)';
    return `${others.join(' / ')} (+PM)`;
  }

  function toast(msg, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    $('#toast-container').appendChild(el);
    setTimeout(() => el.remove(), 4800);
  }

  async function notify(title, message, level = 'info') {
    const entry = {
      id: Date.now(),
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      title, message, level
    };
    state.notifications.unshift(entry);
    if (state.notifications.length > 40) state.notifications.pop();
    saveState();
    renderNotifications();

    if (state.config.teamsEnabled && state.config.teamsUrl) {
      try {
        await fetch(state.config.teamsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'message',
            attachments: [{
              contentType: 'application/vnd.microsoft.card.adaptive',
              content: {
                type: 'AdaptiveCard',
                version: '1.4',
                body: [
                  { type: 'TextBlock', text: `Portal Operações — ${title}`, weight: 'Bolder', size: 'Medium' },
                  { type: 'TextBlock', text: message, wrap: true }
                ]
              }
            }]
          })
        });
      } catch (e) {
        console.warn('Teams webhook error:', e);
      }
    }

    if (state.config.emailEnabled && state.config.emailService && state.config.emailTemplate && state.config.emailKey) {
      try {
        await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: state.config.emailService,
            template_id: state.config.emailTemplate,
            user_id: state.config.emailKey,
            template_params: {
              title,
              message,
              level
            }
          })
        });
      } catch (e) {
        console.warn('EmailJS error:', e);
      }
    }
  }
  function ensureFirstPasswordModal() {
    if ($('#modal-force-password')) return;
    const modal = document.createElement('div');
    modal.id = 'modal-force-password';
    modal.className = 'modal-backdrop hidden';
    modal.style.zIndex = '3000';
    modal.innerHTML = `
      <div class="modal-box glass">
        <div class="modal-header">
          <div>
            <h3>🔐 Primeiro Acesso — Defina Sua Nova Senha</h3>
            <span class="hint">Você entrou com a senha provisória cadastrada pelo PM. Crie uma senha pessoal para continuar.</span>
          </div>
        </div>
        <form id="form-force-password" class="form-stack">
          <div class="form-group">
            <label>Nova Senha *</label>
            <input type="password" id="new-pass-input" class="input-dark" required minlength="6" placeholder="Mínimo 6 caracteres" />
          </div>
          <div class="form-group">
            <label>Confirmar Nova Senha *</label>
            <input type="password" id="new-pass-confirm" class="input-dark" required minlength="6" placeholder="Repita a nova senha" />
          </div>
          <div id="force-pass-error" class="neon-pink hint hidden">As senhas não conferem ou têm menos de 6 caracteres.</div>
          <div class="modal-footer">
            <button type="submit" class="btn-primary">Salvar Nova Senha e Acessar</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector('#form-force-password').addEventListener('submit', (e) => {
      e.preventDefault();
      const p1 = $('#new-pass-input').value;
      const p2 = $('#new-pass-confirm').value;
      if (p1.length < 6 || p1 !== p2) {
        SoundFX.denied();
        $('#force-pass-error').classList.remove('hidden');
        return;
      }
      const u = getUser();
      u.pass = p1;
      u.mustChangePassword = false;
      saveState();
      SoundFX.chime();
      $('#force-pass-error').classList.add('hidden');
      $('#new-pass-input').value = '';
      $('#new-pass-confirm').value = '';
      modal.classList.add('hidden');
      toast('Nova senha cadastrada com sucesso!', 'success');
    });
  }

  function openForcePasswordIfNeeded() {
    ensureFirstPasswordModal();
    const u = getUser();
    if (u && u.mustChangePassword) {
      $('#modal-force-password').classList.remove('hidden');
    }
  }

  function renderUserManagementSection() {
    if (!isPM()) return;
    const cfgSection = $('#tab-integrations');
    if (!cfgSection) return;

    let panel = $('#pm-user-management-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'pm-user-management-panel';
      panel.className = 'panel-box glass';
      panel.style.marginTop = '18px';
      cfgSection.appendChild(panel);
    }

    const users = getUsers();
    if (!selectedAdminUserId || !users.some(u => u.id === selectedAdminUserId)) {
      selectedAdminUserId = users[1]?.id || users[0]?.id;
    }
    const selUser = users.find(u => u.id === selectedAdminUserId) || users[0];

    panel.innerHTML = `
      <div class="table-header-row" style="margin-bottom:14px;">
        <div>
          <h3>👥 Gestão de Usuários, Senhas de Primeiro Acesso & Permissões por Módulo</h3>
          <span class="hint">Cadastre novos usuários com senha inicial (exigindo troca no 1º acesso) e clique em qualquer usuário para configurar o acesso aos módulos.</span>
        </div>
      </div>

      <form id="form-create-user" class="panel-box glass" style="margin-bottom:16px;padding:14px;">
        <h3 style="margin-bottom:10px;">➕ Cadastrar Novo Usuário</h3>
        <div class="grid-3" style="grid-template-columns:1.2fr 1.2fr 0.9fr 1fr auto;">
          <div class="form-group">
            <label>Nome Completo *</label>
            <input type="text" id="new-usr-name" class="input-dark" required placeholder="Ex: Carla Mendes" />
          </div>
          <div class="form-group">
            <label>E-mail *</label>
            <input type="email" id="new-usr-email" class="input-dark" required placeholder="carla@prodesp.sp.gov.br" />
          </div>
          <div class="form-group">
            <label>Papel Base *</label>
            <select id="new-usr-role" class="input-dark">
              <option value="DEV">DEV</option>
              <option value="LT">LT (Líder Técnico)</option>
              <option value="REQ/QA">REQ/QA</option>
              <option value="PM">PM (Gestão)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Senha Inicial (1º Acesso) *</label>
            <input type="text" id="new-usr-pass" class="input-dark" required minlength="6" placeholder="Ex: Prodesp@2026" />
          </div>
          <div class="form-group" style="align-self:end;">
            <button type="submit" class="btn-primary">+ Incluir Usuário</button>
          </div>
        </div>
        <div class="hint" style="margin-top:6px;">O usuário entrará pela primeira vez com essa senha e será solicitado a definir uma nova senha pessoal.</div>
      </form>

      <div class="dashboard-two-col" style="grid-template-columns:1.1fr 1.4fr;">
        <div class="panel-box glass" style="padding:14px;">
          <h3 style="margin-bottom:10px;">📋 Usuários Cadastrados (${users.length}) — Clique para Gerenciar</h3>
          <div style="display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto;">
            ${users.map(u => {
              const isSel = selUser && u.id === selUser.id;
              return `
                <div class="notif-item usr-select-item" data-uid="${u.id}" style="cursor:pointer;border-left-color:${isSel ? 'var(--cyan)' : (u.active === false ? 'var(--pink)' : 'var(--purple)')};background:${isSel ? 'rgba(0,243,255,0.1)' : 'var(--bg-surface-soft)'};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <div>
                      <strong>${u.name}</strong> <span class="badge badge-gmud">${u.role}</span>
                      ${u.active === false ? '<span class="badge badge-crit">Inativo</span>' : ''}
                      ${u.mustChangePassword ? '<span class="badge badge-sei-miss">🔑 Troca pendente no 1º acesso</span>' : ''}
                    </div>
                  </div>
                  <div class="hint" style="margin-top:3px;">${u.email || 'Sem e-mail'} • ${(u.modules || []).length} módulo(s)</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel-box glass" style="padding:14px;">
          <h3 style="margin-bottom:10px;">⚙️ Permissões & Senha de: <span class="neon-emerald">${selUser?.name || ''}</span></h3>
          ${selUser ? `
            <div class="hint" style="margin-bottom:10px;">
              <strong>E-mail:</strong> ${selUser.email || '—'} • <strong>Perfil:</strong> ${selUser.role}
              ${selUser.mustChangePassword ? ' • <span class="neon-amber">Aguardando troca de senha no 1º acesso</span>' : ' • <span class="neon-emerald">Senha pessoal definida</span>'}
            </div>

            <div class="form-group" style="margin-bottom:12px;">
              <label>Módulos Liberados para Este Usuário:</label>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin-top:6px;">
                ${MODULE_PERMISSIONS_CATALOG.map(m => {
                  const checked = selUser.role === 'PM' || (selUser.modules || []).includes(m.key);
                  return `
                    <label class="wf-chip ${checked ? 'active' : ''}" style="padding:8px 10px;">
                      <input type="checkbox" class="usr-mod-cb" data-mod="${m.key}" ${checked ? 'checked' : ''} ${selUser.role === 'PM' ? 'disabled' : ''} />
                      <span>${m.label}</span>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="grid-2" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border-glass);">
              <div class="form-group">
                <label>Redefinir / Atribuir Nova Senha Inicial</label>
                <div style="display:flex;gap:8px;">
                  <input type="text" id="usr-reset-pass-inp" class="input-dark" minlength="6" placeholder="Nova senha..." />
                  <button type="button" id="btn-usr-reset-pass" class="btn-secondary">Aplicar Senha</button>
                </div>
                <label class="checkbox-inline" style="margin-top:6px;">
                  <input type="checkbox" id="usr-force-first-cb" ${selUser.mustChangePassword ? 'checked' : ''} ${selUser.role === 'PM' ? 'disabled' : ''} />
                  <span>Exigir troca de senha no próximo login</span>
                </label>
              </div>
              <div style="display:flex;flex-direction:column;justify-content:flex-end;gap:8px;">
                <label class="checkbox-inline" style="margin-top:0;">
                  <input type="checkbox" id="usr-active-cb" ${selUser.active !== false ? 'checked' : ''} ${selUser.id === 'pm_abner' ? 'disabled' : ''} />
                  <span>Usuário ativo no sistema</span>
                </label>
                ${selUser.id !== 'pm_abner' ? `<button type="button" id="btn-usr-delete" class="btn-danger" style="align-self:flex-start;">🗑 Remover Usuário</button>` : ''}
              </div>
            </div>
          ` : '<p class="hint">Selecione um usuário à esquerda.</p>'}
        </div>
      </div>
    `;

    panel.querySelector('#form-create-user').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isPM()) return toast('Apenas o PM pode cadastrar usuários.', 'error');
      const name = $('#new-usr-name').value.trim();
      const email = $('#new-usr-email').value.trim();
      const role = $('#new-usr-role').value;
      const pass = $('#new-usr-pass').value;

      if (!name || !email || pass.length < 6) {
        SoundFX.denied();
        return toast('Preencha Nome, E-mail e Senha Inicial (mínimo 6 caracteres).', 'error');
      }

      const defaultModsByRole = {
        PM: ['board', 'backlog', 'apontamento', 'capacity', 'dashboard', 'faturamento', 'integrations'],
        LT: ['board', 'backlog', 'apontamento', 'capacity', 'dashboard', 'faturamento'],
        'REQ/QA': ['board', 'backlog', 'apontamento'],
        DEV: ['board', 'apontamento']
      };

      const permsByRole = {
        PM: ['PM', 'LT', 'REQ', 'DEV', 'QA'],
        LT: ['LT'],
        'REQ/QA': ['REQ', 'QA'],
        DEV: ['DEV']
      };

      const newUser = {
        id: 'usr_' + Date.now(),
        name,
        menuLabel: `${name} (${role})`,
        role,
        perms: permsByRole[role] || ['DEV'],
        modules: defaultModsByRole[role] || ['board', 'apontamento'],
        pass,
        email,
        mustChangePassword: true,
        active: true
      };

      state.users.push(newUser);
      selectedAdminUserId = newUser.id;
      saveState();
      SoundFX.chime();
      notify('Novo Usuário Cadastrado', `PM cadastrou ${name} (${email}) com perfil ${role} e troca de senha obrigatória no 1º acesso.`);
      toast(`Usuário "${name}" cadastrado! Ele deverá trocar a senha no 1º acesso.`, 'success');
      renderAll();
    });

    panel.querySelectorAll('.usr-select-item').forEach(item => {
      item.addEventListener('click', () => {
        selectedAdminUserId = item.dataset.uid;
        renderUserManagementSection();
      });
    });

    if (selUser) {
      panel.querySelectorAll('.usr-mod-cb').forEach(cb => {
        cb.addEventListener('change', () => {
          if (selUser.role === 'PM') return;
          const mod = cb.dataset.mod;
          const setMods = new Set(selUser.modules || []);
          if (cb.checked) setMods.add(mod);
          else setMods.delete(mod);
          selUser.modules = Array.from(setMods);
          cb.closest('.wf-chip')?.classList.toggle('active', cb.checked);
          saveState();
          SoundFX.drop();
          renderHeaderAndUser();
        });
      });

      panel.querySelector('#btn-usr-reset-pass')?.addEventListener('click', () => {
        const np = ($('#usr-reset-pass-inp')?.value || '').trim();
        if (np.length < 6) {
          SoundFX.denied();
          return toast('A nova senha deve ter pelo menos 6 caracteres.', 'error');
        }
        selUser.pass = np;
        selUser.mustChangePassword = !!$('#usr-force-first-cb')?.checked;
        saveState();
        SoundFX.chime();
        toast(`Senha atualizada para ${selUser.name}!`, 'success');
        renderUserManagementSection();
      });

      panel.querySelector('#usr-force-first-cb')?.addEventListener('change', (e) => {
        selUser.mustChangePassword = e.target.checked;
        saveState();
      });

      panel.querySelector('#usr-active-cb')?.addEventListener('change', (e) => {
        if (selUser.id === 'pm_abner') return;
        selUser.active = e.target.checked;
        saveState();
        SoundFX.drop();
        renderAll();
      });

      panel.querySelector('#btn-usr-delete')?.addEventListener('click', () => {
        if (selUser.id === 'pm_abner') return;
        if (!confirm(`Remover o usuário "${selUser.name}"?`)) return;
        state.users = state.users.filter(u => u.id !== selUser.id);
        selectedAdminUserId = state.users[0]?.id || null;
        saveState();
        SoundFX.drop();
        toast(`Usuário "${selUser.name}" removido.`, 'info');
        renderAll();
      });
    }
  }
  function renderHeaderAndUser() {
    const u = getUser();
    const users = getUsers();
    $('#user-role-badge').textContent = `PERFIL: ${u.role} (${(u.perms || []).join('+')})`;
    const uNameEl = $('#logged-user-name');
    if (uNameEl) uNameEl.textContent = u.name;

    const selRole = $('#current-role-select');
    if (selRole) {
      selRole.innerHTML = users
        .filter(usr => usr.active !== false || usr.id === u.id)
        .map(usr => `<option value="${usr.id}" ${usr.id === u.id ? 'selected' : ''}>${usr.menuLabel || (usr.name + ' (' + usr.role + ')')}</option>`)
        .join('');
    }

    document.querySelectorAll('.nav-item[data-tab]').forEach(btn => {
      const tab = btn.dataset.tab;
      const allowed = canAccessModule(tab);
      btn.classList.toggle('hidden', !allowed);
    });

    const activeTabBtn = document.querySelector('.nav-item.active');
    if (activeTabBtn && activeTabBtn.classList.contains('hidden')) {
      const firstAllowed = Array.from(document.querySelectorAll('.nav-item[data-tab]')).find(b => !b.classList.contains('hidden'));
      if (firstAllowed) switchTab(firstAllowed.dataset.tab);
    }

    const sp = getSprint();
    const selSp = $('#sprint-select');
    selSp.innerHTML = state.sprints.map(s => `<option value="${s.id}" ${s.id === sp.id ? 'selected' : ''}>${s.name}</option>`).join('');

    const badge = $('#sprint-lock-badge');
    badge.textContent = sp.status.toUpperCase();
    badge.className = `sprint-lock-badge ${sp.status}`;
    $('#sprint-dates').textContent = `${formatDateBr(sp.startDate)} → ${formatDateBr(sp.endDate)} (${getSprintBaseHours(sp)}h base)`;

    const canManageSprint = isPM() || hasAnyRole(['LT']);
    $('#btn-new-sprint').classList.toggle('hidden', !canManageSprint);
    $('#btn-close-sprint').classList.toggle('hidden', !canManageSprint || sp.status === 'encerrada');
    $('#btn-new-card').classList.toggle('hidden', sp.status === 'encerrada' || !canAccessModule('board'));
    $('#btn-whatif').classList.toggle('hidden', !canManageSprint);

    const pillNotif = $('#pill-notif-count');
    if (pillNotif) {
      pillNotif.textContent = state.notifications.length;
      pillNotif.classList.toggle('alert', state.notifications.some(n => n.level === 'danger' || n.level === 'warn'));
    }

    checkSprintClosingAlert(false);
  }

  function renderNotifications() {
    const list = $('#notif-list');
    if (!list) return;
    if (!state.notifications.length) {
      list.innerHTML = '<div class="notif-item">Nenhuma notificação registrada até o momento.</div>';
      return;
    }
    list.innerHTML = state.notifications.map(n => `
      <div class="notif-item ${n.level}">
        <strong>[${n.time}] ${n.title}</strong>
        <div>${n.message}</div>
      </div>
    `).join('');
  }

  function checkHourAlerts(card, prevExecuted) {
    if (!card.planned || card.planned <= 0) return;
    const pct = (card.executed / card.planned) * 100;
    const prevPct = (prevExecuted / card.planned) * 100;
    card.alertedLevels = card.alertedLevels || [];
    const devName = getUser(card.assigneeId).name;

    if (pct >= 100 && prevPct < 100) {
      SoundFX.critical();
      card.alertedLevels.push(100);
      toast(`🚨 100% das horas atingidas em ${card.dmd}!`, 'error');
      notify(`🚨 100% Horas Atingidas — ${card.dmd}`, `${card.title} (${devName}) consumiu ${card.executed}h de ${card.planned}h planejadas.`, 'danger');
    } else if (pct >= 75 && prevPct < 75 && !card.alertedLevels.includes(75)) {
      SoundFX.critical();
      card.alertedLevels.push(75);
      toast(`⚠️ 75% das horas consumidas em ${card.dmd}!`, 'warn');
      notify(`⚠️ Alerta 75% de Horas — ${card.dmd}`, `${card.title} (${devName}) atingiu ${pct.toFixed(0)}% (${card.executed}h / ${card.planned}h).`, 'warn');
    }
  }

  function renderWorkflowBuilder() {
    const diagram = $('#wf-diagram');
    const list = $('#wf-builder-list');
    if (!diagram || !list) return;

    const wf = getWorkflow();
    const canEditWf = isPM();

    diagram.innerHTML = wf.map((col, idx) => {
      const isEx = col.id === 'bloqueado' || col.id === 'cancelado' || col.id === 'reprovado_qa';
      const gateObj = GATE_OPTIONS.find(g => g.id === col.gate);
      return `
        <div class="wf-node ${isEx ? 'exception' : ''}">
          <div class="wf-node-title">${col.label}</div>
          <div class="wf-node-roles">${col.roles.join(' · ')}</div>
          ${col.gate && col.gate !== 'none' ? `<div class="wf-node-gate">🔒 ${gateObj ? gateObj.label : col.gate}</div>` : ''}
        </div>
        ${idx < wf.length - 1 ? '<div class="wf-arrow">→</div>' : ''}
      `;
    }).join('');

    list.innerHTML = wf.map(col => {
      const fromOptions = wf.filter(x => x.id !== col.id);
      const isAnyFrom = col.from.includes('ANY');

      return `
        <div class="wf-row" data-col-id="${col.id}">
          <div class="wf-row-title">${col.label}</div>

          <div class="wf-chip-group">
            <span class="wf-chip pm-locked" title="PM sempre possui acesso total">PM (Fixo)</span>
            ${EXTRA_ROLES.map(r => {
              const active = col.roles.includes(r);
              return `
                <label class="wf-chip ${active ? 'active' : ''}" data-role="${r}">
                  <input type="checkbox" class="wf-role-cb" value="${r}" ${active ? 'checked' : ''} ${!canEditWf ? 'disabled' : ''} />
                  <span>${r}</span>
                </label>
              `;
            }).join('')}
          </div>

          <div class="wf-chip-group">
            ${col.from.length === 0 && !isAnyFrom
              ? '<span class="hint">Etapa inicial (sem origem)</span>'
              : `
                <label class="wf-chip ${isAnyFrom ? 'active' : ''}">
                  <input type="checkbox" class="wf-from-any" ${isAnyFrom ? 'checked' : ''} ${!canEditWf ? 'disabled' : ''} />
                  <span>QUALQUER ETAPA</span>
                </label>
                ${fromOptions.map(src => {
                  const active = !isAnyFrom && col.from.includes(src.id);
                  return `
                    <label class="wf-chip ${active ? 'active' : ''}" data-from="${src.id}">
                      <input type="checkbox" class="wf-from-cb" value="${src.id}" ${active ? 'checked' : ''} ${isAnyFrom || !canEditWf ? 'disabled' : ''} />
                      <span>← ${src.label}</span>
                    </label>
                  `;
                }).join('')}
              `
            }
          </div>

          <div>
            <select class="select-dark wf-gate-select" style="width:100%" ${!canEditWf ? 'disabled' : ''}>
              ${GATE_OPTIONS.map(g => `<option value="${g.id}" ${col.gate === g.id ? 'selected' : ''}>${g.label}</option>`).join('')}
            </select>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.wf-role-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        const row = cb.closest('.wf-row');
        const col = getCol(row.dataset.colId);
        const checked = Array.from(row.querySelectorAll('.wf-role-cb:checked')).map(x => x.value);
        col.roles = ['PM', ...checked];
        cb.closest('.wf-chip').classList.toggle('active', cb.checked);
        saveState();
        renderWorkflowBuilder();
        renderBoard();
      });
    });

    list.querySelectorAll('.wf-from-any').forEach(cb => {
      cb.addEventListener('change', () => {
        const row = cb.closest('.wf-row');
        const col = getCol(row.dataset.colId);
        col.from = cb.checked ? ['ANY'] : [];
        saveState();
        renderWorkflowBuilder();
      });
    });

    list.querySelectorAll('.wf-from-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        const row = cb.closest('.wf-row');
        const col = getCol(row.dataset.colId);
        col.from = Array.from(row.querySelectorAll('.wf-from-cb:checked')).map(x => x.value);
        cb.closest('.wf-chip').classList.toggle('active', cb.checked);
        saveState();
        renderWorkflowBuilder();
      });
    });

    list.querySelectorAll('.wf-gate-select').forEach(sel => {
      sel.addEventListener('change', () => {
        const row = sel.closest('.wf-row');
        const col = getCol(row.dataset.colId);
        col.gate = sel.value;
        saveState();
        renderWorkflowBuilder();
        toast(`Regra de transição atualizada em "${col.label}".`, 'info');
      });
    });
  }
  function renderBoard() {
    const devFilter = $('#filter-dev').value;
    const tagFilter = $('#filter-tag').value;
    const sp = getSprint();
    const isLocked = sp.status === 'encerrada';
    const wf = getWorkflow();

    const selDev = $('#filter-dev');
    const prevDev = selDev.value;
    const techUsers = getTechUsers();
    selDev.innerHTML = `<option value="ALL">Todos os Devs</option>` +
      `<option value="UNASSIGNED" ${prevDev === 'UNASSIGNED' ? 'selected' : ''}>A Definir (Não Alocado)</option>` +
      techUsers.map(d => `<option value="${d.id}" ${prevDev === d.id ? 'selected' : ''}>${d.name}</option>`).join('');
    if (prevDev) selDev.value = prevDev;

    const cards = getSprintCards(sp.id).filter(c => {
      if (devFilter !== 'ALL' && c.assigneeId !== devFilter) return false;
      if (tagFilter === 'NO_SEI' && c.sei) return false;
      if (tagFilter === 'GMUD' && !c.gmud) return false;
      if (tagFilter === 'BLOCKED' && c.status !== 'bloqueado') return false;
      if (tagFilter === 'CRITICAL' && !(c.planned > 0 && c.executed / c.planned >= 0.75)) return false;
      return true;
    });

    const board = $('#kanban-board');
    board.innerHTML = '';

    wf.forEach(col => {
      const colCards = cards.filter(c => c.status === col.id);
      const colEl = document.createElement('div');
      colEl.className = 'kanban-col';
      colEl.dataset.status = col.id;

      colEl.innerHTML = `
        <div class="col-header">
          <div>
            <span class="col-title">${col.label}</span>
            <span class="col-owner">${formatOwnerLabel(col.roles)}</span>
          </div>
          <span class="col-count">${colCards.length}</span>
        </div>
      `;

      if (!isLocked) {
        colEl.addEventListener('dragover', (e) => {
          e.preventDefault();
          colEl.classList.add('drag-over');
        });
        colEl.addEventListener('dragleave', () => colEl.classList.remove('drag-over'));
        colEl.addEventListener('drop', (e) => {
          e.preventDefault();
          colEl.classList.remove('drag-over');
          const cid = draggedCardId || e.dataTransfer.getData('text/plain');
          if (cid) attemptMoveCard(cid, col.id);
        });
      }

      colCards.forEach(card => {
        const dev = card.assigneeId === 'UNASSIGNED'
          ? { name: 'A Definir', id: 'UNASSIGNED' }
          : getUser(card.assigneeId);
        const pct = card.planned > 0 ? Math.min(999, Math.round((card.executed / card.planned) * 100)) : 0;
        const isCrit = card.planned > 0 && (card.executed / card.planned) >= 0.75;
        const barClass = pct >= 100 ? 'danger' : pct >= 75 ? 'warn' : '';
        const ageDays = Math.max(1, Math.floor((Date.now() - (card.createdAt || Date.now())) / 86400000));
        const hasDoc = !!getCardDoc(card);

        const cardEl = document.createElement('div');
        cardEl.className = `kanban-card ${isCrit ? 'pulse-critical' : ''}`;
        cardEl.draggable = !isLocked;
        cardEl.dataset.id = card.id;

        const moveOptionsHtml = wf
          .filter(targetCol => targetCol.id !== card.status)
          .map(targetCol => `<option value="${targetCol.id}">Mover para: ${targetCol.label}</option>`)
          .join('');

        cardEl.innerHTML = `
          <div class="card-top">
            <span class="card-id">${card.dmd}</span>
            <span class="card-age">${ageDays}d</span>
          </div>
          <div class="card-title">${card.title}</div>
          <div class="card-badges">
            ${!card.sei ? '<span class="badge badge-sei-miss">SEM SEI</span>' : ''}
            ${card.gmud ? `<span class="badge badge-gmud">GMUD: ${card.gmud}</span>` : ''}
            ${hasDoc ? `<span class="badge badge-gmud">🔗 DOC</span>` : ''}
            ${card.status === 'bloqueado' ? `<span class="badge badge-ext-block">🔒 ${card.blockType || 'BLOQUEADO'}</span>` : ''}
            ${isCrit ? `<span class="badge badge-crit">🔥 ${pct}% HORAS</span>` : ''}
          </div>
          <div class="progress-wrap">
            <div class="progress-fill ${barClass}" style="width:${Math.min(100, pct)}%"></div>
          </div>
          <div class="card-footer">
            <span>👤 ${dev.name}</span>
            <span><strong>${card.executed}h</strong> / ${card.planned}h (${card.sp || 0} SP)</span>
          </div>
          ${!isLocked ? `
            <div class="card-move-bar">
              <select class="card-move-select" aria-label="Mover demanda">
                <option value="">⇄ Mover para etapa...</option>
                ${moveOptionsHtml}
              </select>
            </div>
          ` : ''}
        `;

        cardEl.addEventListener('dragstart', (e) => {
          draggedCardId = card.id;
          e.dataTransfer.setData('text/plain', card.id);
          cardEl.classList.add('dragging');
          SoundFX.drop();
        });
        cardEl.addEventListener('dragend', () => {
          cardEl.classList.remove('dragging');
          draggedCardId = null;
        });
        cardEl.addEventListener('click', (e) => {
          if (e.target.closest('.card-move-bar')) return;
          openCardModal(card.id);
        });

        const moveSel = cardEl.querySelector('.card-move-select');
        if (moveSel) {
          moveSel.addEventListener('click', (e) => e.stopPropagation());
          moveSel.addEventListener('change', (e) => {
            const targetStatus = e.target.value;
            e.target.value = '';
            if (targetStatus) attemptMoveCard(card.id, targetStatus);
          });
        }

        colEl.appendChild(cardEl);
      });

      board.appendChild(colEl);
    });

    const totalSp = cards.reduce((a, c) => a + (parseFloat(c.sp) || 0), 0);
    const totalPlanned = cards.reduce((a, c) => a + (parseFloat(c.planned) || 0), 0);
    const totalExec = cards.reduce((a, c) => a + (parseFloat(c.executed) || 0), 0);
    const capTotal = techUsers.reduce((a, d) => a + getUserCapacityStats(d.id, sp.id).capNet, 0);
    const saldoTotal = +(capTotal - totalExec).toFixed(1);
    const wipDev = getSprintCards(sp.id).filter(c => c.status === 'em_dev').length;
    const wipLimit = state.config.wipLimit || 2;

    $('#wip-summary').innerHTML = `
      <span>SP na Sprint: <strong>${totalSp} SP</strong></span>
      <span class="sep">|</span>
      <span>Horas Planejadas: <strong>${totalPlanned}h</strong></span>
      <span class="sep">|</span>
      <span>Executado: <strong>${totalExec}h</strong></span>
      <span class="sep">|</span>
      <span>Saldo vs Cap. Líquida (${capTotal}h): <strong style="color:${saldoTotal < 0 ? 'var(--pink)' : 'var(--emerald)'}">${saldoTotal}h</strong></span>
      <span class="sep">|</span>
      <span>WIP Dev: <strong style="color:${wipDev > wipLimit ? 'var(--pink)' : 'var(--cyan)'}">${wipDev}</strong></span>
    `;
  }
  function attemptMoveCard(cardId, targetStatus) {
    const card = state.cards.find(c => c.id === cardId);
    if (!card) return;
    const sp = getSprint(card.sprintId);
    if (sp && sp.status === 'encerrada') {
      SoundFX.denied();
      return toast('Sprint encerrada: movimentações bloqueadas.', 'error');
    }
    if (card.status === targetStatus) return;

    const targetCol = getCol(targetStatus);
    const fromCol = getCol(card.status);
    if (!targetCol) return;

    const isPMUser = isPM();
    const bypassSeq = isPMUser && !!state.config.pmBypassSequence;

    if (!isPMUser && !hasAnyRole(targetCol.roles)) {
      SoundFX.denied();
      shakeCard(cardId);
      return toast(`Acesso negado: etapa "${targetCol.label}" exige perfil ${targetCol.roles.join(' ou ')}.`, 'error');
    }

    if (!bypassSeq && targetCol.from.length > 0 && !targetCol.from.includes('ANY')) {
      if (!targetCol.from.includes(card.status)) {
        SoundFX.denied();
        shakeCard(cardId);
        const allowedNames = targetCol.from.map(id => getCol(id)?.label || id).join(' ou ');
        return toast(`Fluxo inválido: "${targetCol.label}" só pode vir de ${allowedNames}.`, 'error');
      }
    }

    if (targetStatus === 'em_dev' && !bypassSeq) {
      const wipLimit = state.config.wipLimit || 2;
      const devWip = getSprintCards(card.sprintId).filter(c => c.assigneeId === card.assigneeId && c.status === 'em_dev' && c.id !== card.id).length;
      if (devWip >= wipLimit) {
        SoundFX.denied();
        shakeCard(cardId);
        return toast(`Limite WIP (${wipLimit}) atingido para este desenvolvedor em "Em Desenvolvimento".`, 'error');
      }
    }

    const gate = targetCol.gate || 'none';
    if (gate === 'assign' && (!getCardDoc(card) || !card.assigneeId || card.assigneeId === 'UNASSIGNED')) {
      openGateModal(card, targetStatus, 'assign');
      return;
    }
    if (gate === 'homol' && !card.homolEvidence) {
      openGateModal(card, targetStatus, 'homol');
      return;
    }
    if (gate === 'gmud' && !card.gmud) {
      openGateModal(card, targetStatus, 'gmud');
      return;
    }
    if (gate === 'block') {
      openGateModal(card, targetStatus, 'block');
      return;
    }
    if (gate === 'cancel') {
      openGateModal(card, targetStatus, 'cancel');
      return;
    }

    finalizeCardMove(card, targetStatus, fromCol, targetCol);
  }

  function finalizeCardMove(card, targetStatus, fromCol, targetCol, extra = {}) {
    const prevStatus = card.status;
    if (targetStatus === 'bloqueado' && prevStatus !== 'bloqueado') {
      card.prevStatus = prevStatus;
    } else if (prevStatus === 'bloqueado' && targetStatus !== 'bloqueado') {
      card.blockType = '';
      card.blockReason = '';
      card.prevStatus = '';
    }

    if (extra.blockType) card.blockType = extra.blockType;
    if (extra.blockReason) card.blockReason = extra.blockReason;
    if (extra.gmud) card.gmud = extra.gmud;
    if (extra.homolEvidence) card.homolEvidence = extra.homolEvidence;

    card.status = targetStatus;
    if (!card.startedAt && targetStatus === 'em_dev') {
      card.startedAt = formatNowBr();
    }
    if (targetStatus === 'concluido' && !card.completedAt) {
      card.completedAt = formatNowBr();
    }

    const u = getUser();
    card.statusHistory = card.statusHistory || [];
    card.statusHistory.push({
      date: formatNowBr(),
      from: fromCol ? fromCol.label : prevStatus,
      to: targetCol.label,
      by: `${u.name} (${u.role})`,
      note: extra.blockReason ? `${extra.blockType || 'Bloqueio'}: ${extra.blockReason}` : (extra.gmud ? `GMUD: ${extra.gmud}` : '')
    });

    saveState();
    renderAll();

    if (targetStatus === 'concluido') {
      SoundFX.celebrate();
      toast(`🎉 ${card.dmd} concluída!`, 'success');
      notify(`✅ Demanda Concluída — ${card.dmd}`, `${card.title} movida para Concluído por ${u.name}.`, 'info');
    } else if (targetStatus === 'bloqueado') {
      SoundFX.critical();
      toast(`🔒 ${card.dmd} marcada como Bloqueada.`, 'warn');
      notify(`🔒 Demanda Bloqueada — ${card.dmd}`, `${card.title} bloqueada (${extra.blockType || 'Impedimento'}): ${extra.blockReason || ''}`, 'danger');
    } else {
      SoundFX.chime();
      toast(`${card.dmd} → ${targetCol.label}`, 'success');
    }
  }

  function shakeCard(cardId) {
    const el = document.querySelector(`.kanban-card[data-id="${cardId}"]`);
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  function openGateModal(card, targetStatus, gateType) {
    pendingTransition = { cardId: card.id, targetStatus, gateType };
    const targetCol = getCol(targetStatus);
    $('#gate-modal-title').textContent = `Regra de Etapa — ${targetCol ? targetCol.label : targetStatus}`;
    $('#gate-card-summary').textContent = `${card.dmd} — ${card.title}`;

    $$('.gate-step').forEach(s => s.classList.add('hidden'));
    $('#gate-error').classList.add('hidden');

    const techUsers = getTechUsers();
    const selDev = $('#gate-assignee');
    selDev.innerHTML = `<option value="UNASSIGNED">A Definir (Não Alocado)</option>` +
      techUsers.map(d => `<option value="${d.id}" ${card.assigneeId === d.id ? 'selected' : ''}>${d.name}</option>`).join('');

    const existingDoc = getCardDoc(card);
    if ($('#gate-doc-url')) $('#gate-doc-url').value = existingDoc?.url || '';
    if ($('#gate-doc-title')) $('#gate-doc-title').value = existingDoc?.title || existingDoc?.name || '';
    if ($('#gate-homol-url')) $('#gate-homol-url').value = card.homolEvidence?.url || '';
    if ($('#gate-homol-title')) $('#gate-homol-title').value = card.homolEvidence?.title || card.homolEvidence?.name || '';
    $('#gate-gmud-input').value = card.gmud || '';
    $('#gate-block-reason').value = '';

    if (gateType === 'assign') $('#gate-assign-fields').classList.remove('hidden');
    if (gateType === 'homol') $('#gate-homol-fields').classList.remove('hidden');
    if (gateType === 'gmud') $('#gate-gmud-fields').classList.remove('hidden');
    if (gateType === 'block') $('#gate-block-fields').classList.remove('hidden');
    if (gateType === 'cancel') $('#gate-cancel-fields').classList.remove('hidden');

    $('#modal-gate').classList.remove('hidden');
  }
  function handleGateConfirm(e) {
    e.preventDefault();
    if (!pendingTransition) return;
    const { cardId, targetStatus, gateType } = pendingTransition;
    const card = state.cards.find(c => c.id === cardId);
    if (!card) return;

    const fromCol = getCol(card.status);
    const targetCol = getCol(targetStatus);
    const errEl = $('#gate-error');
    errEl.classList.add('hidden');

    if (gateType === 'assign') {
      const assigneeId = $('#gate-assignee').value;
      const docUrl = ($('#gate-doc-url')?.value || '').trim();
      const docTitle = ($('#gate-doc-title')?.value || '').trim();
      const hasExistingDoc = !!getCardDoc(card);

      if (!assigneeId || assigneeId === 'UNASSIGNED') {
        SoundFX.denied();
        errEl.textContent = 'Selecione um desenvolvedor responsável para mover para Pronto p/ Dev.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!hasExistingDoc && !isValidProdespLink(docUrl)) {
        SoundFX.denied();
        errEl.textContent = 'Informe um link válido do SharePoint/OneDrive (https://...) para a especificação.';
        errEl.classList.remove('hidden');
        return;
      }

      card.assigneeId = assigneeId;
      if (docUrl && isValidProdespLink(docUrl)) {
        card.reqDoc = buildDocObject(docUrl, docTitle);
      }
      $('#modal-gate').classList.add('hidden');
      pendingTransition = null;
      finalizeCardMove(card, targetStatus, fromCol, targetCol);
      return;
    }

    if (gateType === 'homol') {
      const hUrl = ($('#gate-homol-url')?.value || '').trim();
      const hTitle = ($('#gate-homol-title')?.value || '').trim();
      if (!card.homolEvidence && !isValidProdespLink(hUrl)) {
        SoundFX.denied();
        errEl.textContent = 'Informe um link válido do SharePoint/OneDrive (https://...) para a evidência de homologação.';
        errEl.classList.remove('hidden');
        return;
      }
      if (hUrl && isValidProdespLink(hUrl)) {
        card.homolEvidence = buildDocObject(hUrl, hTitle || 'Evidência de Homologação');
      }
      $('#modal-gate').classList.add('hidden');
      pendingTransition = null;
      finalizeCardMove(card, targetStatus, fromCol, targetCol, { homolEvidence: card.homolEvidence });
      return;
    }

    if (gateType === 'gmud') {
      const gmud = $('#gate-gmud-input').value.trim();
      if (!gmud) {
        SoundFX.denied();
        errEl.textContent = 'Informe o número da GMUD / CRQ para concluir a demanda.';
        errEl.classList.remove('hidden');
        return;
      }
      $('#modal-gate').classList.add('hidden');
      pendingTransition = null;
      finalizeCardMove(card, targetStatus, fromCol, targetCol, { gmud });
      return;
    }

    if (gateType === 'block') {
      const blockType = $('#gate-block-type').value;
      const blockReason = $('#gate-block-reason').value.trim();
      if (!blockReason) {
        SoundFX.denied();
        errEl.textContent = 'Descreva o motivo do bloqueio/impedimento.';
        errEl.classList.remove('hidden');
        return;
      }
      $('#modal-gate').classList.add('hidden');
      pendingTransition = null;
      finalizeCardMove(card, targetStatus, fromCol, targetCol, { blockType, blockReason });
      return;
    }

    if (gateType === 'cancel') {
      const cancelReason = $('#gate-cancel-reason').value.trim();
      if (!cancelReason) {
        SoundFX.denied();
        errEl.textContent = 'Informe a justificativa de cancelamento.';
        errEl.classList.remove('hidden');
        return;
      }
      $('#modal-gate').classList.add('hidden');
      pendingTransition = null;
      finalizeCardMove(card, targetStatus, fromCol, targetCol, { blockType: 'Cancelamento', blockReason: cancelReason });
    }
  }

  function openCardModal(cardId = null, forcedStatus = null) {
    const isEdit = !!cardId;
    const card = isEdit ? state.cards.find(c => c.id === cardId) : null;
    const sp = getSprint(card ? card.sprintId : state.activeSprintId);
    const isLocked = sp && sp.status === 'encerrada';
    const techUsers = getTechUsers();

    $('#card-modal-title').textContent = isEdit ? `Demanda — ${card.dmd}` : 'Nova Demanda / Card';
    $('#card-edit-id').value = isEdit ? card.id : '';
    $('#card-dmd').value = isEdit ? card.dmd : '';
    $('#card-title').value = isEdit ? card.title : '';
    $('#card-sei').value = isEdit ? (card.sei || '') : '';
    $('#card-gmud').value = isEdit ? (card.gmud || '') : '';
    $('#card-sp').value = isEdit ? (card.sp || 0) : 5;
    $('#card-planned').value = isEdit ? (card.planned || 0) : 10;
    $('#card-executed').value = isEdit ? (card.executed || 0) : 0;

    const selStatus = $('#card-status');
    selStatus.innerHTML = getWorkflow().map(c => `<option value="${c.id}">${c.label}</option>`).join('');
    selStatus.value = isEdit ? card.status : (forcedStatus || createTargetStatus || 'backlog');

    const selAss = $('#card-assignee');
    selAss.innerHTML = `<option value="UNASSIGNED">A Definir (Não Alocado)</option>` +
      techUsers.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
    selAss.value = isEdit ? (card.assigneeId || 'UNASSIGNED') : 'UNASSIGNED';

    const docObj = isEdit ? getCardDoc(card) : null;
    const docUrlInput = $('#card-doc-url');
    const docTitleInput = $('#card-doc-title');
    if (docUrlInput) docUrlInput.value = docObj?.url || '';
    if (docTitleInput) docTitleInput.value = docObj?.title || docObj?.name || '';

    const docLinkArea = $('#card-doc-preview');
    if (docLinkArea) {
      if (docObj && docObj.url) {
        docLinkArea.innerHTML = `
          <a href="${docObj.url}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="display:inline-flex;align-items:center;gap:6px;text-decoration:none;">
            🔗 Abrir no SharePoint / OneDrive: ${docObj.title || docObj.name}
          </a>
          <span class="hint" style="display:block;margin-top:4px;">Atualizado por ${docObj.uploadedBy || 'Equipe'} em ${docObj.uploadedAt || ''}</span>
        `;
      } else {
        docLinkArea.innerHTML = `<span class="hint">Nenhum link SharePoint/OneDrive vinculado ainda.</span>`;
      }
    }

    const histEl = $('#card-history-list');
    if (histEl) {
      const hist = (card && card.statusHistory) || [];
      histEl.innerHTML = hist.length
        ? hist.slice().reverse().map(h => `<div class="notif-item"><strong>${h.date}</strong> • ${h.from} → <strong>${h.to}</strong> (${h.by})${h.note ? `<div class="hint">${h.note}</div>` : ''}</div>`).join('')
        : '<div class="hint">Sem histórico de movimentações.</div>';
    }

    const canSave = !isLocked && (isPM() || hasAnyRole(['LT', 'REQ', 'DEV', 'QA']));
    $('#btn-save-card').classList.toggle('hidden', !canSave);
    $('#btn-delete-card').classList.toggle('hidden', !isEdit || !isPM());

    $('#modal-card').classList.remove('hidden');
  }

  function handleCardSubmit(e) {
    e.preventDefault();
    const editId = $('#card-edit-id').value;
    const dmd = $('#card-dmd').value.trim();
    const title = $('#card-title').value.trim();
    const sei = $('#card-sei').value.trim();
    const gmud = $('#card-gmud').value.trim();
    const sp = Math.max(0, parseFloat($('#card-sp').value) || 0);
    const planned = Math.max(0, parseFloat($('#card-planned').value) || 0);
    const executed = Math.max(0, parseFloat($('#card-executed').value) || 0);
    const status = $('#card-status').value;
    const assigneeId = $('#card-assignee').value;
    const docUrl = ($('#card-doc-url')?.value || '').trim();
    const docTitle = ($('#card-doc-title')?.value || '').trim();

    if (!dmd || !title) {
      SoundFX.denied();
      return toast('Preencha o ID da Demanda/Story e o Título.', 'error');
    }
    if (docUrl && !isValidProdespLink(docUrl)) {
      SoundFX.denied();
      return toast('Informe uma URL válida começando com https:// ou http:// para o SharePoint/OneDrive.', 'error');
    }

    const u = getUser();
    if (editId) {
      const card = state.cards.find(c => c.id === editId);
      if (!card) return;
      const prevExec = card.executed || 0;
      const prevStatus = card.status;
      card.dmd = dmd;
      card.title = title;
      card.sei = sei;
      card.gmud = gmud;
      card.sp = sp;
      card.planned = planned;
      card.executed = executed;
      card.assigneeId = assigneeId;
      if (docUrl) {
        card.reqDoc = buildDocObject(docUrl, docTitle);
      }
      if (prevStatus !== status) {
        card.status = status;
        card.statusHistory = card.statusHistory || [];
        card.statusHistory.push({
          date: formatNowBr(),
          from: getCol(prevStatus)?.label || prevStatus,
          to: getCol(status)?.label || status,
          by: `${u.name} (${u.role})`
        });
      }
      checkHourAlerts(card, prevExec);
      saveState();
      SoundFX.chime();
      toast(`Card ${card.dmd} atualizado!`, 'success');
    } else {
      const newCard = {
        id: 'c_' + Date.now(),
        sprintId: status === 'backlog' ? null : state.activeSprintId,
        dmd,
        storyId: '',
        title,
        assigneeId,
        sp,
        planned,
        originalPlanned: planned,
        executed,
        rolloverPlanned: 0,
        sei,
        gmud,
        status,
        homolEvidence: null,
        source: 'Manual',
        reqDoc: docUrl ? buildDocObject(docUrl, docTitle) : null,
        createdAt: Date.now(),
        startedAt: status === 'em_dev' ? formatNowBr() : null,
        completedAt: status === 'concluido' ? formatNowBr() : null,
        workLogs: [],
        statusHistory: [{
          date: formatNowBr(),
          from: 'Criação',
          to: getCol(status)?.label || status,
          by: `${u.name} (${u.role})`
        }],
        alertedLevels: [],
        blockType: '',
        blockReason: '',
        prevStatus: ''
      };
      state.cards.push(newCard);
      saveState();
      SoundFX.chime();
      toast(`Demanda ${newCard.dmd} criada!`, 'success');
    }

    $('#modal-card').classList.add('hidden');
    renderAll();
  }

  function handleDeleteCard() {
    if (!isPM()) return toast('Apenas o PM pode excluir cards.', 'error');
    const id = $('#card-edit-id').value;
    if (!id) return;
    if (!confirm('Excluir permanentemente esta demanda?')) return;
    state.cards = state.cards.filter(c => c.id !== id);
    delete state.billingByCard[id];
    saveState();
    $('#modal-card').classList.add('hidden');
    SoundFX.drop();
    toast('Demanda removida.', 'info');
    renderAll();
  }
  function renderBacklog() {
    const container = $('#backlog-list');
    if (!container) return;
    const sp = getSprint();
    const isLocked = sp && sp.status === 'encerrada';
    const backlogCards = getBacklogCards();

    const pill = $('#pill-backlog-count');
    if (pill) pill.textContent = backlogCards.length;

    if (!backlogCards.length) {
      container.innerHTML = `
        <div class="panel-box glass" style="text-align:center;padding:28px;">
          <p class="hint" style="font-size:13px;">Nenhuma demanda no Backlog no momento.</p>
          <button type="button" class="btn-primary" style="margin-top:12px;" onclick="window.__openNewBacklogCard && window.__openNewBacklogCard()">+ Nova Demanda no Backlog</button>
        </div>
      `;
      return;
    }

    container.innerHTML = backlogCards.map(c => {
      const hasDoc = !!getCardDoc(c);
      return `
        <div class="glass" style="padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:10px;">
          <div style="flex:1;min-width:240px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="card-id">${c.dmd}</span>
              ${!c.sei ? '<span class="badge badge-sei-miss">SEM SEI</span>' : `<span class="badge badge-gmud">SEI: ${c.sei}</span>`}
              ${hasDoc ? '<span class="badge badge-gmud">🔗 DOC</span>' : ''}
              <span class="badge badge-ext-block">${c.sp || 0} SP • ${c.planned || 0}h</span>
            </div>
            <div style="font-size:14px;font-weight:700;">${c.title}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-secondary btn-edit-backlog" data-id="${c.id}">Editar / Doc</button>
            ${!isLocked ? `<button type="button" class="btn-primary btn-send-sprint" data-id="${c.id}">⚡ Enviar p/ ${sp.name}</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.btn-edit-backlog').forEach(btn => {
      btn.addEventListener('click', () => openCardModal(btn.dataset.id));
    });

    container.querySelectorAll('.btn-send-sprint').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = state.cards.find(x => x.id === btn.dataset.id);
        if (!card) return;
        const u = getUser();
        card.sprintId = sp.id;
        card.status = 'afazer';
        card.statusHistory = card.statusHistory || [];
        card.statusHistory.push({
          date: formatNowBr(),
          from: 'Backlog',
          to: 'A Fazer',
          by: `${u.name} (${u.role})`,
          note: `Planejado na ${sp.name}`
        });
        saveState();
        SoundFX.chime();
        toast(`${card.dmd} enviada para ${sp.name} (A Fazer)!`, 'success');
        renderAll();
      });
    });
  }

  function renderTimesheet() {
    const u = getUser();
    const sp = getSprint();
    const isLocked = sp.status === 'encerrada';
    const techUsers = getTechUsers();
    const targetUserId = (isPM() || hasAnyRole(['LT'])) && $('#ts-user-select')?.value
      ? $('#ts-user-select').value
      : (techUsers.some(t => t.id === u.id) ? u.id : (techUsers[0]?.id || u.id));

    const tsUserSel = $('#ts-user-select');
    if (tsUserSel) {
      const canPickUser = isPM() || hasAnyRole(['LT']);
      tsUserSel.closest('.form-group')?.classList.toggle('hidden', !canPickUser);
      tsUserSel.innerHTML = techUsers.map(t => `<option value="${t.id}" ${t.id === targetUserId ? 'selected' : ''}>${t.name}</option>`).join('');
      tsUserSel.value = targetUserId;
    }

    const stats = getUserCapacityStats(targetUserId, sp.id);
    const summaryEl = $('#timesheet-summary');
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div class="ts-box glass"><span>Capacidade Líquida</span><strong>${stats.capNet}h</strong></div>
        <div class="ts-box glass"><span>Horas em Demandas</span><strong>${stats.execCards}h</strong></div>
        <div class="ts-box glass"><span>Horas em Rotina</span><strong>${stats.execRoutine}h</strong></div>
        <div class="ts-box glass"><span>Saldo Restante</span><strong style="color:${stats.saldo < 0 ? 'var(--pink)' : 'var(--emerald)'}">${stats.saldo}h</strong></div>
      `;
    }

    const lockedBanner = $('#ts-locked-banner');
    if (lockedBanner) lockedBanner.classList.toggle('hidden', !isLocked);

    const cardSel = $('#ts-card-select');
    const sprintCards = getSprintCards(sp.id).filter(c => c.status !== 'cancelado');
    if (cardSel) {
      const myCards = sprintCards.filter(c => c.assigneeId === targetUserId);
      const pool = myCards.length ? myCards : sprintCards;
      cardSel.innerHTML = pool.map(c => `<option value="${c.id}">${c.dmd} — ${c.title} (${c.executed}h/${c.planned}h)</option>`).join('');
    }

    const routineCatSel = $('#ts-routine-cat');
    if (routineCatSel && !routineCatSel.options.length) {
      routineCatSel.innerHTML = ROUTINE_CATEGORIES.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    }

    const dateInp = $('#ts-date');
    if (dateInp && !dateInp.value) {
      const todayIso = new Date().toISOString().slice(0, 10);
      dateInp.value = (todayIso >= sp.startDate && todayIso <= sp.endDate) ? todayIso : sp.startDate;
    }

    const logs = getSprintDetailedLogs(sp.id).filter(l => l.userId === targetUserId);
    const listEl = $('#ts-logs-list');
    if (!listEl) return;

    if (!logs.length) {
      listEl.innerHTML = '<div class="panel-box glass"><p class="hint">Nenhum apontamento registrado nesta Sprint para este usuário.</p></div>';
      return;
    }

    listEl.innerHTML = logs.slice().reverse().map(l => `
      <div class="ts-row glass">
        <div>
          <span class="badge ${l.type === 'ROTINA' ? 'badge-ext-block' : 'badge-gmud'}">${l.type}</span>
          <strong style="margin-left:6px;">${l.refId ? l.refId + ' — ' : ''}${l.title}</strong>
          ${l.detail ? `<div class="hint" style="margin-top:3px;">${l.detail}</div>` : ''}
        </div>
        <div class="hint">${formatDateBr(l.date)} • ${l.userName}</div>
        <div style="text-align:center;"><strong class="neon-cyan">${l.hours}h</strong></div>
        <div style="text-align:right;">
          ${!isLocked ? `<button type="button" class="btn-danger btn-del-log" data-log-id="${l.id}">Excluir</button>` : '<span class="hint">Bloqueado</span>'}
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('.btn-del-log').forEach(btn => {
      btn.addEventListener('click', () => deleteTimesheetLog(btn.dataset.logId, targetUserId, sp.id));
    });
  }

  function handleTimesheetSubmit(e) {
    e.preventDefault();
    const sp = getSprint();
    if (sp.status === 'encerrada') {
      SoundFX.denied();
      return toast('Sprint encerrada: apontamentos bloqueados.', 'error');
    }

    const u = getUser();
    const techUsers = getTechUsers();
    const targetUserId = (isPM() || hasAnyRole(['LT'])) && $('#ts-user-select')?.value
      ? $('#ts-user-select').value
      : (techUsers.some(t => t.id === u.id) ? u.id : (techUsers[0]?.id || u.id));
    const targetUser = getUser(targetUserId);

    const mode = $('#ts-type')?.value || 'DEMANDA';
    const dateVal = $('#ts-date')?.value || new Date().toISOString().slice(0, 10);
    const hours = parseFloat($('#ts-hours')?.value);
    const detail = ($('#ts-detail')?.value || '').trim();

    if (!hours || hours <= 0 || hours > 24) {
      SoundFX.denied();
      return toast('Informe uma quantidade válida de horas (entre 0,5 e 24h).', 'error');
    }

    const logs = getSprintDetailedLogs(sp.id);

    if (mode === 'ROTINA') {
      const cat = $('#ts-routine-cat')?.value || ROUTINE_CATEGORIES[0];
      logs.push({
        id: 'dl_' + Date.now(),
        date: dateVal,
        userId: targetUserId,
        userName: targetUser.name,
        type: 'ROTINA',
        cardId: null,
        refId: '',
        title: cat,
        detail,
        hours: +hours.toFixed(1)
      });
      saveState();
      SoundFX.chime();
      toast(`Apontadas ${hours}h de rotina (${cat}) para ${targetUser.name}.`, 'success');
      $('#ts-hours').value = '';
      if ($('#ts-detail')) $('#ts-detail').value = '';
      renderAll();
      return;
    }

    const cardId = $('#ts-card-select')?.value;
    const card = state.cards.find(c => c.id === cardId);
    if (!card) {
      SoundFX.denied();
      return toast('Selecione uma demanda válida para apontar horas.', 'error');
    }

    const prevExec = card.executed || 0;
    card.executed = +(prevExec + hours).toFixed(1);
    card.workLogs = card.workLogs || [];
    card.workLogs.push({
      date: dateVal,
      userId: targetUserId,
      userName: targetUser.name,
      sprintName: sp.name,
      hours: +hours.toFixed(1),
      detail
    });

    logs.push({
      id: 'dl_' + Date.now(),
      date: dateVal,
      userId: targetUserId,
      userName: targetUser.name,
      type: 'DEMANDA',
      cardId: card.id,
      refId: card.dmd,
      title: card.title,
      detail,
      hours: +hours.toFixed(1)
    });

    checkHourAlerts(card, prevExec);
    saveState();
    SoundFX.chime();
    toast(`Apontadas ${hours}h em ${card.dmd} (${targetUser.name}).`, 'success');
    $('#ts-hours').value = '';
    if ($('#ts-detail')) $('#ts-detail').value = '';
    renderAll();
  }

  function deleteTimesheetLog(logId, userId, sprintId) {
    const sp = getSprint(sprintId);
    if (sp && sp.status === 'encerrada') {
      SoundFX.denied();
      return toast('Sprint encerrada: não é possível excluir apontamentos.', 'error');
    }
    const logs = getSprintDetailedLogs(sprintId);
    const idx = logs.findIndex(l => l.id === logId);
    if (idx === -1) return;
    const [removed] = logs.splice(idx, 1);

    if (removed.type === 'DEMANDA' && removed.cardId) {
      const card = state.cards.find(c => c.id === removed.cardId);
      if (card) {
        card.executed = Math.max(0, +((card.executed || 0) - (parseFloat(removed.hours) || 0)).toFixed(1));
        if (Array.isArray(card.workLogs)) {
          const wIdx = card.workLogs.findIndex(w => w.date === removed.date && w.userId === removed.userId && parseFloat(w.hours) === parseFloat(removed.hours));
          if (wIdx !== -1) card.workLogs.splice(wIdx, 1);
        }
      }
    }

    saveState();
    SoundFX.drop();
    toast('Apontamento removido.', 'info');
    renderAll();
  }
  function renderCapacity() {
    const sp = getSprint();
    const isLocked = sp.status === 'encerrada';
    const techUsers = getTechUsers();
    const canEditBh = (isPM() || hasAnyRole(['LT'])) && !isLocked;

    const baseHoursInp = $('#cap-base-hours');
    if (baseHoursInp) {
      baseHoursInp.value = getSprintBaseHours(sp);
      baseHoursInp.disabled = !canEditBh;
    }

    const tbody = $('#capacity-table tbody');
    if (!tbody) return;

    tbody.innerHTML = techUsers.map(dev => {
      const st = getUserCapacityStats(dev.id, sp.id);
      const saldoColor = st.saldo < 0 ? 'var(--pink)' : (st.saldo === 0 ? 'var(--amber)' : 'var(--emerald)');
      return `
        <tr>
          <td><strong>${dev.name}</strong> <span class="hint">(${dev.role})</span></td>
          <td>${st.baseHours}h</td>
          <td>
            <input type="number" step="0.5" min="0" max="${Math.max(1, Math.floor(st.baseHours / 8))}"
              class="input-dark bh-input" data-uid="${dev.id}" value="${st.bh}"
              style="width:76px;text-align:center;" ${!canEditBh ? 'disabled' : ''} />
            <span class="hint">dias</span>
          </td>
          <td><strong>${st.capNet}h</strong></td>
          <td>${st.plannedCards}h</td>
          <td>${st.execCards}h</td>
          <td>${st.execRoutine}h</td>
          <td>${st.pendCards}h</td>
          <td style="color:${saldoColor};font-weight:700;">${st.saldo}h</td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('.bh-input').forEach(inp => {
      inp.addEventListener('change', () => {
        if (!canEditBh) return;
        const uid = inp.dataset.uid;
        const maxDays = Math.max(0, Math.floor(getSprintBaseHours(sp) / 8));
        const val = Math.max(0, Math.min(maxDays, parseFloat(inp.value) || 0));
        inp.value = val;
        sp.bh = sp.bh || {};
        sp.bh[uid] = val;
        saveState();
        SoundFX.drop();
        renderCapacity();
        renderBoard();
      });
    });

    const logBody = $('#capacity-logs-table tbody');
    if (logBody) {
      const logs = getSprintDetailedLogs(sp.id);
      if (!logs.length) {
        logBody.innerHTML = '<tr><td colspan="7" class="hint">Nenhum lançamento registrado na Sprint.</td></tr>';
      } else {
        logBody.innerHTML = logs.slice().reverse().map(l => `
          <tr>
            <td>${formatDateBr(l.date)}</td>
            <td>${l.userName}</td>
            <td><span class="badge ${l.type === 'ROTINA' ? 'badge-ext-block' : 'badge-gmud'}">${l.type}</span></td>
            <td>${l.refId || '—'}</td>
            <td><strong>${l.title}</strong>${l.detail ? `<div class="hint">${l.detail}</div>` : ''}</td>
            <td><strong>${l.hours}h</strong></td>
            <td>${!isLocked ? `<button type="button" class="btn-danger btn-cap-del-log" data-log-id="${l.id}" data-uid="${l.userId}">Excluir</button>` : '—'}</td>
          </tr>
        `).join('');

        logBody.querySelectorAll('.btn-cap-del-log').forEach(btn => {
          btn.addEventListener('click', () => deleteTimesheetLog(btn.dataset.logId, btn.dataset.uid, sp.id));
        });
      }
    }
  }

  function handleSaveSprintBaseHours() {
    const sp = getSprint();
    if (sp.status === 'encerrada') {
      SoundFX.denied();
      return toast('Sprint encerrada: não é possível alterar as horas base.', 'error');
    }
    if (!isPM() && !hasAnyRole(['LT'])) {
      SoundFX.denied();
      return toast('Apenas PM ou LT podem alterar as horas base da Sprint.', 'error');
    }
    const val = parseFloat($('#cap-base-hours')?.value);
    if (!val || val <= 0) {
      SoundFX.denied();
      return toast('Informe um valor válido de horas base para a Sprint.', 'error');
    }
    sp.baseHours = +val.toFixed(1);
    sp.workDays = Math.max(1, Math.round(sp.baseHours / 8));
    saveState();
    SoundFX.chime();
    toast(`Horas base da ${sp.name} atualizadas para ${sp.baseHours}h.`, 'success');
    renderAll();
  }

  function exportTimesheetCsv() {
    const sp = getSprint();
    const logs = getSprintDetailedLogs(sp.id);
    const headers = ['Sprint', 'Data', 'Colaborador', 'Tipo', 'ID Demanda', 'Titulo / Categoria', 'Detalhe', 'Horas'];
    const rows = logs.map(l => [
      sp.name,
      l.date,
      l.userName,
      l.type,
      l.refId || '',
      l.title || '',
      l.detail || '',
      l.hours
    ]);
    const csv = [headers, ...rows]
      .map(r => r.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';'))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apontamentos_${sp.name.toLowerCase().replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    SoundFX.chime();
    toast('CSV de apontamentos exportado!', 'success');
  }
  function renderDashboard() {
    const sp = getSprint();
    const cards = getSprintCards(sp.id).filter(c => c.status !== 'cancelado');
    const techUsers = getTechUsers();

    const totalSp = cards.reduce((a, c) => a + (parseFloat(c.sp) || 0), 0);
    const totalPlanned = cards.reduce((a, c) => a + (parseFloat(c.planned) || 0), 0);
    const totalExecCards = cards.reduce((a, c) => a + (parseFloat(c.executed) || 0), 0);
    const totalExecRoutine = techUsers.reduce((a, d) => a + getUserRoutineHours(d.id, sp.id), 0);
    const totalExec = +(totalExecCards + totalExecRoutine).toFixed(1);
    const capTotal = techUsers.reduce((a, d) => a + getUserCapacityStats(d.id, sp.id).capNet, 0);
    const saldoTotal = +(capTotal - totalExec).toFixed(1);
    const blockedCount = cards.filter(c => c.status === 'bloqueado').length;
    const critCount = cards.filter(c => c.planned > 0 && (c.executed / c.planned) >= 0.75).length;

    const kpiGrid = $('#kpi-grid');
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div class="kpi-card glass">
          <span>STORY POINTS SPRINT</span>
          <strong class="neon-cyan">${totalSp} SP</strong>
          <small>${cards.length} demanda(s) ativa(s)</small>
        </div>
        <div class="kpi-card glass">
          <span>PLANEJADO VS EXECUTADO</span>
          <strong class="neon-purple">${totalExec}h</strong>
          <small>${totalExecCards}h demandas + ${totalExecRoutine}h rotina (plan: ${totalPlanned}h)</small>
        </div>
        <div class="kpi-card glass">
          <span>CAPACIDADE LÍQUIDA</span>
          <strong class="neon-emerald">${capTotal}h</strong>
          <small>Base ${sp.name} (${getSprintBaseHours(sp)}h/pessoa)</small>
        </div>
        <div class="kpi-card glass">
          <span>SALDO DE HORAS</span>
          <strong style="color:${saldoTotal < 0 ? 'var(--pink)' : 'var(--emerald)'}">${saldoTotal}h</strong>
          <small>${saldoTotal < 0 ? 'Estouro de capacidade' : 'Disponível na Sprint'}</small>
        </div>
        <div class="kpi-card glass">
          <span>RISCOS / BLOQUEIOS</span>
          <strong class="neon-pink">${blockedCount + critCount}</strong>
          <small>${blockedCount} bloqueada(s) • ${critCount} ≥75% horas</small>
        </div>
      `;
    }

    const devBars = $('#dev-load-bars');
    if (devBars) {
      devBars.innerHTML = techUsers.map(dev => {
        const st = getUserCapacityStats(dev.id, sp.id);
        const pct = st.capNet > 0 ? Math.min(120, Math.round((st.execTotal / st.capNet) * 100)) : 0;
        const barCls = pct >= 100 ? 'danger' : pct >= 75 ? 'warn' : '';
        return `
          <div>
            <div class="bar-row-top">
              <span><strong>${dev.name}</strong> <span class="hint">(plan: ${st.plannedCards}h • rot: ${st.execRoutine}h)</span></span>
              <span><strong>${st.execTotal}h</strong> / ${st.capNet}h (${pct}%)</span>
            </div>
            <div class="progress-wrap">
              <div class="progress-fill ${barCls}" style="width:${Math.min(100, pct)}%"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    const stageBars = $('#stage-distribution-bars');
    if (stageBars) {
      const wf = getWorkflow();
      const maxCol = Math.max(1, ...wf.map(col => cards.filter(c => c.status === col.id).length));
      stageBars.innerHTML = wf.map(col => {
        const count = cards.filter(c => c.status === col.id).length;
        const pct = Math.round((count / maxCol) * 100);
        return `
          <div>
            <div class="bar-row-top">
              <span>${col.label}</span>
              <strong>${count}</strong>
            </div>
            <div class="progress-wrap">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    const radarEl = $('#risk-radar-list');
    if (radarEl) {
      const risks = [];
      cards.forEach(c => {
        const pct = c.planned > 0 ? Math.round((c.executed / c.planned) * 100) : 0;
        if (c.status === 'bloqueado') {
          risks.push({ level: 'danger', text: `🔒 <strong>${c.dmd}</strong> (${c.title}) bloqueada: ${c.blockReason || c.blockType || 'Sem detalhe'}.` });
        } else if (pct >= 75) {
          risks.push({ level: pct >= 100 ? 'danger' : 'warn', text: `🔥 <strong>${c.dmd}</strong> (${c.title}) consumiu <strong>${pct}%</strong> (${c.executed}h / ${c.planned}h).` });
        }
        if (!c.sei) {
          risks.push({ level: 'warn', text: `📄 <strong>${c.dmd}</strong> (${c.title}) está sem número de Processo SEI.` });
        }
      });

      techUsers.forEach(dev => {
        const st = getUserCapacityStats(dev.id, sp.id);
        if (st.saldo < 0) {
          risks.push({ level: 'danger', text: `⏱️ <strong>${dev.name}</strong> com saldo negativo de <strong>${st.saldo}h</strong> na ${sp.name}.` });
        }
      });

      radarEl.innerHTML = risks.length
        ? risks.map(r => `<div class="radar-item ${r.level}">${r.text}</div>`).join('')
        : '<div class="radar-item">✅ Nenhum risco crítico identificado na Sprint ativa.</div>';
    }
  }
  function getBillingCombinedRows() {
    const manualRows = Array.isArray(state.billingManualRows) ? state.billingManualRows : [];
    const boardEligibleCards = state.cards.filter(c => {
      const hasBillingState = !!state.billingByCard[c.id];
      return hasBillingState || c.status === 'concluido' || c.status === 'aguard_gmud' || c.status === 'em_homol';
    });

    const boardRows = boardEligibleCards.map(c => {
      const b = state.billingByCard[c.id] || {};
      const estHours = parseFloat(c.planned) || 0;
      const compHours = b.completedHours !== undefined && b.completedHours !== ''
        ? parseFloat(b.completedHours) || 0
        : (parseFloat(c.executed) || 0);
      const pct = b.progressPct !== undefined && b.progressPct !== ''
        ? Math.max(0, Math.min(100, parseFloat(b.progressPct) || 0))
        : (estHours > 0 ? Math.min(100, Math.round((compHours / estHours) * 100)) : (c.status === 'concluido' ? 100 : 0));
      const devObj = c.assigneeId && c.assigneeId !== 'UNASSIGNED' ? getUser(c.assigneeId) : null;
      const docObj = getCardDoc(c);

      return {
        id: `board_${c.id}`,
        sourceType: 'BOARD',
        cardId: c.id,
        title: c.title,
        dmd: c.dmd,
        sei: c.sei || '',
        devName: b.devName || (devObj ? devObj.name.split(' ')[0] : 'A definir'),
        estimatedHours: estHours,
        completedHours: compHours,
        progressPct: pct,
        dueDate: b.dueDate || (c.completedAt ? c.completedAt.split(' ')[0] : '—'),
        health: b.health || (c.status === 'bloqueado' ? 'Vermelho' : (pct >= 75 ? 'Amarelo' : 'Verde')),
        statusText: b.statusText || (getCol(c.status)?.label || c.status),
        billingStatus: b.billingStatus || 'Não Faturado',
        evidenceUrl: b.evidenceUrl || (docObj ? docObj.url : ''),
        approved: !!b.approved,
        approvedBy: b.approvedBy || '',
        approvedAt: b.approvedAt || ''
      };
    });

    const formattedManual = manualRows.map(m => ({
      ...m,
      sourceType: 'MANUAL',
      cardId: null,
      estimatedHours: parseFloat(m.estimatedHours) || 0,
      completedHours: parseFloat(m.completedHours) || 0,
      progressPct: parseFloat(m.progressPct) || 0,
      health: m.health || 'Verde',
      billingStatus: m.billingStatus || 'Não Faturado',
      evidenceUrl: m.evidenceUrl || '',
      approved: !!m.approved,
      approvedBy: m.approvedBy || '',
      approvedAt: m.approvedAt || ''
    }));

    return [...formattedManual, ...boardRows];
  }

  function updateBillingItemField(row, patch) {
    if (!canOperateBilling()) {
      SoundFX.denied();
      return toast('Você não tem permissão para alterar itens de faturamento.', 'error');
    }
    if (row.sourceType === 'MANUAL') {
      const target = state.billingManualRows.find(x => x.id === row.id);
      if (!target) return;
      Object.assign(target, patch);
    } else if (row.sourceType === 'BOARD' && row.cardId) {
      const current = state.billingByCard[row.cardId] || {};
      state.billingByCard[row.cardId] = { ...current, ...patch };
    }
    saveState();
  }

  function renderBillingPermissionsBox() {
    const box = $('#billing-permissions-box');
    if (!box) return;
    if (!isPM()) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    const nonPmUsers = getUsers().filter(u => u.role !== 'PM' && u.active !== false);
    const ops = state.billingPermissions?.operators || [];
    const creators = state.billingPermissions?.manualCreators || [];

    box.innerHTML = `
      <h3>🔐 Permissões Delegadas de Faturamento (Configuradas pelo PM)</h3>
      <div class="grid-2" style="margin-top:8px;">
        ${nonPmUsers.map(u => {
          const isOp = ops.includes(u.id);
          const isCr = creators.includes(u.id);
          return `
            <div class="notif-item" style="border-left-color:var(--purple);">
              <strong>${u.name}</strong> <span class="hint">(${u.role})</span>
              <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;">
                <label class="checkbox-inline" style="margin-top:0;">
                  <input type="checkbox" class="bp-op-cb" data-uid="${u.id}" ${isOp ? 'checked' : ''} />
                  <span>Pode operar / dar OK no faturamento</span>
                </label>
                <label class="checkbox-inline" style="margin-top:0;">
                  <input type="checkbox" class="bp-cr-cb" data-uid="${u.id}" ${isCr ? 'checked' : ''} />
                  <span>Pode incluir / editar linha manual</span>
                </label>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    box.querySelectorAll('.bp-op-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        const uid = cb.dataset.uid;
        const setOps = new Set(state.billingPermissions.operators || []);
        if (cb.checked) setOps.add(uid);
        else setOps.delete(uid);
        state.billingPermissions.operators = Array.from(setOps);
        saveState();
        SoundFX.drop();
        renderBilling();
      });
    });

    box.querySelectorAll('.bp-cr-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        const uid = cb.dataset.uid;
        const setCr = new Set(state.billingPermissions.manualCreators || []);
        if (cb.checked) setCr.add(uid);
        else setCr.delete(uid);
        state.billingPermissions.manualCreators = Array.from(setCr);
        saveState();
        SoundFX.drop();
        renderBilling();
      });
    });
  }

  function renderBilling() {
    const tbody = $('#billing-table tbody');
    if (!tbody) return;

    renderBillingPermissionsBox();

    const searchQ = ($('#billing-search')?.value || '').trim().toLowerCase();
    const statusFilter = $('#billing-status-filter')?.value || 'ALL';
    const sourceFilter = $('#billing-source-filter')?.value || 'ALL';

    const canOp = canOperateBilling();
    const canManual = canCreateManualBilling();

    const btnAddManual = $('#btn-billing-add-manual');
    if (btnAddManual) btnAddManual.classList.toggle('hidden', !canManual);

    const allRows = getBillingCombinedRows();
    const filtered = allRows.filter(r => {
      if (sourceFilter === 'MANUAL' && r.sourceType !== 'MANUAL') return false;
      if (sourceFilter === 'BOARD' && r.sourceType !== 'BOARD') return false;
      if (statusFilter !== 'ALL' && (r.billingStatus || 'Não Faturado') !== statusFilter) return false;
      if (searchQ) {
        const hay = `${r.dmd} ${r.title} ${r.sei} ${r.devName} ${r.statusText} ${r.approvedBy}`.toLowerCase();
        if (!hay.includes(searchQ)) return false;
      }
      return true;
    });

    const countEl = $('#billing-count-label');
    if (countEl) countEl.textContent = `Exibindo ${filtered.length} de ${allRows.length} itens`;

    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="12" class="hint" style="text-align:center;padding:24px;">Nenhum item encontrado com os filtros atuais.</td></tr>';
      return;
    }

    const approverOptions = Array.from(new Set([...BILLING_APPROVERS_PRESET, ...getUsers().map(u => u.name)]));

    tbody.innerHTML = filtered.map(r => {
      const badgeSrc = r.sourceType === 'MANUAL'
        ? '<span class="badge badge-ext-block">Planilha/Manual</span>'
        : '<span class="badge badge-gmud">Board SPM</span>';

      const healthColor = r.health === 'Verde'
        ? 'var(--emerald)'
        : r.health === 'Amarelo'
          ? 'var(--amber)'
          : r.health === 'Vermelho'
            ? 'var(--pink)'
            : 'var(--text-muted)';

      const hasLink = !!r.evidenceUrl;

      return `
        <tr data-row-id="${r.id}">
          <td style="min-width:240px;">
            ${badgeSrc}
            <div style="font-weight:700;margin-top:4px;">${r.title}</div>
          </td>
          <td style="min-width:140px;"><strong>${r.dmd}</strong></td>
          <td style="min-width:130px;">${r.sei || '<span class="hint">—</span>'}</td>
          <td>${r.devName || '—'}</td>
          <td style="min-width:110px;">
            <input type="number" step="0.5" min="0" class="input-dark bm-est-inp" value="${r.estimatedHours}" style="width:76px;text-align:center;" ${!canOp ? 'disabled' : ''} />
          </td>
          <td style="min-width:95px;">
            <strong>${r.completedHours}h</strong>
            <div class="hint">Base/Manual</div>
          </td>
          <td style="min-width:95px;">
            <strong style="color:${r.progressPct >= 100 ? 'var(--emerald)' : 'var(--cyan)'}">${r.progressPct}%</strong>
          </td>
          <td style="min-width:170px;">${r.statusText || '—'}</td>
          <td style="min-width:110px;">${r.dueDate || '—'}</td>
          <td style="min-width:95px;"><strong style="color:${healthColor}">${r.health}</strong></td>
          <td style="min-width:220px;">
            <input type="url" class="input-dark bm-ev-url" value="${r.evidenceUrl || ''}" placeholder="https://...sharepoint.com/..." style="width:100%;font-size:11px;margin-bottom:4px;" ${!canOp ? 'disabled' : ''} />
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              ${hasLink
                ? `<a href="${r.evidenceUrl}" target="_blank" rel="noopener noreferrer" class="hint" style="color:var(--cyan);text-decoration:underline;">🔗 Abrir Link</a>`
                : `<span class="hint" style="color:var(--amber);">⚠️ Sem link</span>`
              }
              <button type="button" class="btn-secondary bm-save-link-btn" style="padding:3px 8px;font-size:11px;" ${!canOp ? 'disabled' : ''}>Salvar Link</button>
            </div>
          </td>
          <td style="min-width:210px;">
            <label class="checkbox-inline" style="margin-top:0;margin-bottom:6px;">
              <input type="checkbox" class="bm-ok-cb" ${r.approved ? 'checked' : ''} ${!canOp ? 'disabled' : ''} />
              <strong>Marcar OK</strong>
            </label>
            <select class="select-dark bm-approver-sel" style="width:100%;font-size:11px;padding:5px 8px;" ${!canOp ? 'disabled' : ''}>
              <option value="">Quem deu o OK (selecione)...</option>
              ${approverOptions.map(name => `<option value="${name}" ${r.approvedBy === name ? 'selected' : ''}>${name}</option>`).join('')}
            </select>
            ${r.approved && r.approvedBy ? `<div class="hint" style="margin-top:4px;color:var(--emerald);">✅ OK: ${r.approvedBy}${r.approvedAt ? ` (${r.approvedAt})` : ''}</div>` : ''}
            ${r.sourceType === 'MANUAL' && canManual ? `<button type="button" class="btn-danger bm-del-manual" style="margin-top:6px;padding:3px 8px;font-size:11px;">Excluir Linha</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('tr[data-row-id]').forEach(tr => {
      const rowId = tr.dataset.rowId;
      const row = filtered.find(x => x.id === rowId);
      if (!row) return;

      tr.querySelector('.bm-est-inp')?.addEventListener('change', (e) => {
        const est = Math.max(0, parseFloat(e.target.value) || 0);
        const pct = est > 0 ? Math.min(100, Math.round((row.completedHours / est) * 100)) : 0;
        updateBillingItemField(row, { estimatedHours: est, progressPct: pct });
        SoundFX.drop();
        renderBilling();
      });

      tr.querySelector('.bm-save-link-btn')?.addEventListener('click', () => {
        const urlVal = (tr.querySelector('.bm-ev-url')?.value || '').trim();
        if (urlVal && !isValidProdespLink(urlVal)) {
          SoundFX.denied();
          return toast('Informe um link válido (https://...) do SharePoint ou OneDrive.', 'error');
        }
        updateBillingItemField(row, { evidenceUrl: urlVal });
        SoundFX.chime();
        toast('Link de evidência salvo!', 'success');
        renderBilling();
      });

      tr.querySelector('.bm-ok-cb')?.addEventListener('change', (e) => {
        const checked = e.target.checked;
        const currentApprover = tr.querySelector('.bm-approver-sel')?.value || row.approvedBy || getUser().name;
        if (checked && !currentApprover) {
          e.target.checked = false;
          SoundFX.denied();
          return toast('Selecione quem deu o OK antes de marcar OK.', 'error');
        }
        updateBillingItemField(row, {
          approved: checked,
          approvedBy: checked ? currentApprover : '',
          approvedAt: checked ? formatNowBr() : '',
          billingStatus: checked ? 'Pronto p/ Faturar' : 'Não Faturado'
        });
        SoundFX.chime();
        toast(checked ? `OK registrado por ${currentApprover}!` : 'OK removido.', checked ? 'success' : 'info');
        renderBilling();
      });

      tr.querySelector('.bm-approver-sel')?.addEventListener('change', (e) => {
        const approver = e.target.value;
        const isChecked = !!tr.querySelector('.bm-ok-cb')?.checked || !!approver;
        updateBillingItemField(row, {
          approved: isChecked,
          approvedBy: approver,
          approvedAt: isChecked ? (row.approvedAt || formatNowBr()) : '',
          billingStatus: isChecked ? 'Pronto p/ Faturar' : 'Não Faturado'
        });
        SoundFX.chime();
        toast(approver ? `Responsável pelo OK definido: ${approver}` : 'Responsável removido.', 'success');
        renderBilling();
      });

      tr.querySelector('.bm-del-manual')?.addEventListener('click', () => {
        if (!confirm(`Excluir a linha manual "${row.title}"?`)) return;
        state.billingManualRows = state.billingManualRows.filter(x => x.id !== row.id);
        saveState();
        SoundFX.drop();
        toast('Linha manual removida.', 'info');
        renderBilling();
      });
    });
  }
  function handleAddManualBillingRow() {
    if (!canCreateManualBilling()) {
      SoundFX.denied();
      return toast('Você não tem permissão para incluir linha manual no faturamento.', 'error');
    }
    const title = prompt('Título / Descrição da demanda ou entrega:');
    if (!title || !title.trim()) return;
    const dmd = prompt('ID Demanda / Story (ex: DMND0003500 • STRY0041000):') || 'MANUAL';
    const sei = prompt('Processo SEI (opcional):') || '';
    const devName = prompt('Responsável / Dev:') || 'A definir';
    const estHours = Math.max(0, parseFloat(prompt('Horas Estimadas (H):', '40')) || 0);
    const compHours = Math.max(0, parseFloat(prompt('Horas Conclusão (H):', '0')) || 0);
    const dueDate = prompt('Prazo (ex: 15/12/2026 ou Pendente):') || 'Pendente';
    const statusText = prompt('Status / Impedimento:', 'A Iniciar') || 'A Iniciar';

    const pct = estHours > 0 ? Math.min(100, Math.round((compHours / estHours) * 100)) : 0;

    const newRow = {
      id: 'bm_' + Date.now(),
      title: title.trim(),
      dmd: dmd.trim(),
      storyId: '',
      sei: sei.trim(),
      devName: devName.trim(),
      estimatedHours: estHours,
      completedHours: compHours,
      progressPct: pct,
      dueDate: dueDate.trim(),
      health: pct >= 100 ? 'Verde' : (pct > 0 ? 'Amarelo' : 'Cinza'),
      statusText: statusText.trim(),
      billingStatus: 'Não Faturado',
      evidenceUrl: '',
      approved: false,
      approvedBy: '',
      approvedAt: ''
    };

    state.billingManualRows.unshift(newRow);
    saveState();
    SoundFX.chime();
    toast('Linha manual adicionada ao faturamento!', 'success');
    renderBilling();
  }

  function exportBillingCsv() {
    const rows = getBillingCombinedRows();
    const headers = [
      'Origem', 'Demanda', 'Titulo', 'Processo SEI', 'Dev',
      'Horas Estimadas', 'Horas Conclusao', 'Concluido (%)',
      'Status / Impedimento', 'Prazo', 'Saude',
      'Evidencia SharePoint/OneDrive', 'OK Marcado', 'Quem Deu o OK', 'Data OK'
    ];
    const csvRows = rows.map(r => [
      r.sourceType === 'MANUAL' ? 'Planilha/Manual' : 'Board SPM',
      r.dmd,
      r.title,
      r.sei || '',
      r.devName || '',
      r.estimatedHours,
      r.completedHours,
      `${r.progressPct}%`,
      r.statusText || '',
      r.dueDate || '',
      r.health || '',
      r.evidenceUrl || '',
      r.approved ? 'SIM' : 'NAO',
      r.approvedBy || '',
      r.approvedAt || ''
    ]);

    const csv = [headers, ...csvRows]
      .map(line => line.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';'))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `faturamento_portal_operacoes.csv`;
    a.click();
    URL.revokeObjectURL(url);
    SoundFX.chime();
    toast('CSV de faturamento exportado!', 'success');
  }

  function renderIntegrationsAndConfig() {
    const cfg = state.config || {};
    if ($('#cfg-teams-url')) $('#cfg-teams-url').value = cfg.teamsUrl || '';
    if ($('#cfg-teams-enabled')) $('#cfg-teams-enabled').checked = !!cfg.teamsEnabled;
    if ($('#cfg-email-service')) $('#cfg-email-service').value = cfg.emailService || '';
    if ($('#cfg-email-template')) $('#cfg-email-template').value = cfg.emailTemplate || '';
    if ($('#cfg-email-key')) $('#cfg-email-key').value = cfg.emailKey || '';
    if ($('#cfg-email-enabled')) $('#cfg-email-enabled').checked = !!cfg.emailEnabled;
    if ($('#cfg-firebase-url')) $('#cfg-firebase-url').value = cfg.firebaseJson || DEFAULT_FIREBASE_URL;
    if ($('#cfg-wip-limit')) $('#cfg-wip-limit').value = cfg.wipLimit || 2;
    if ($('#cfg-pm-bypass')) $('#cfg-pm-bypass').checked = !!cfg.pmBypassSequence;

    renderNotifications();
    renderUserManagementSection();
  }

  function handleConfigSubmit(e) {
    e.preventDefault();
    if (!isPM()) {
      SoundFX.denied();
      return toast('Apenas o PM pode alterar as configurações globais.', 'error');
    }

    state.config = {
      ...state.config,
      teamsUrl: ($('#cfg-teams-url')?.value || '').trim(),
      teamsEnabled: !!$('#cfg-teams-enabled')?.checked,
      emailService: ($('#cfg-email-service')?.value || '').trim(),
      emailTemplate: ($('#cfg-email-template')?.value || '').trim(),
      emailKey: ($('#cfg-email-key')?.value || '').trim(),
      emailEnabled: !!$('#cfg-email-enabled')?.checked,
      firebaseJson: (($('#cfg-firebase-url')?.value || '').trim() || DEFAULT_FIREBASE_URL),
      wipLimit: Math.max(1, parseInt($('#cfg-wip-limit')?.value, 10) || 2),
      pmBypassSequence: !!$('#cfg-pm-bypass')?.checked
    };

    saveState();
    initFirebaseSync();
    SoundFX.chime();
    toast('Configurações salvas e sincronizadas!', 'success');
    renderAll();
  }
  function handleCreateSprint(e) {
    e.preventDefault();
    if (!isPM() && !hasAnyRole(['LT'])) {
      SoundFX.denied();
      return toast('Apenas PM ou LT podem criar sprints.', 'error');
    }

    const name = ($('#new-sprint-name')?.value || '').trim();
    const startDate = $('#new-sprint-start')?.value || '';
    const endDate = $('#new-sprint-end')?.value || '';
    const baseHours = Math.max(1, parseFloat($('#new-sprint-hours')?.value) || 80);

    if (!name || !startDate || !endDate) {
      SoundFX.denied();
      return toast('Preencha o nome, data de início e data de término da Sprint.', 'error');
    }

    const newSp = {
      id: 'sp_' + Date.now(),
      name,
      startDate,
      endDate,
      workDays: Math.max(1, Math.round(baseHours / 8)),
      baseHours,
      status: 'liberada',
      bh: {}
    };

    state.sprints.unshift(newSp);
    state.activeSprintId = newSp.id;
    saveState();
    $('#modal-new-sprint').classList.add('hidden');
    SoundFX.chime();
    toast(`${name} criada e ativada!`, 'success');
    renderAll();
  }

  function openCloseSprintModal() {
    const sp = getSprint();
    if (sp.status === 'encerrada') return toast('Esta Sprint já está encerrada.', 'info');
    if (!isPM() && !hasAnyRole(['LT'])) {
      SoundFX.denied();
      return toast('Apenas PM ou LT podem encerrar uma Sprint.', 'error');
    }

    const pendingCards = getSprintCards(sp.id).filter(c => c.status !== 'concluido' && c.status !== 'cancelado');
    const nextSprint = state.sprints.find(s => s.id !== sp.id && s.status !== 'encerrada');

    $('#close-sprint-summary').innerHTML = `
      <p>Você está prestes a encerrar a <strong>${sp.name}</strong> (${formatDateBr(sp.startDate)} → ${formatDateBr(sp.endDate)}).</p>
      <p style="margin-top:6px;">Demandas pendentes (não concluídas/não canceladas): <strong class="neon-amber">${pendingCards.length}</strong></p>
      ${nextSprint
        ? `<p class="hint" style="margin-top:6px;">As demandas pendentes serão movidas automaticamente para a <strong>${nextSprint.name}</strong> mantendo as horas executadas e recalculando o saldo restante.</p>`
        : `<p class="hint" style="margin-top:6px;">Nenhuma outra Sprint aberta encontrada: uma nova Sprint será criada automaticamente para receber o rollover.</p>`
      }
    `;

    $('#modal-close-sprint').classList.remove('hidden');
  }

  function handleConfirmCloseSprint() {
    const sp = getSprint();
    if (!sp || sp.status === 'encerrada') return;

    sp.status = 'encerrada';
    const pendingCards = getSprintCards(sp.id).filter(c => c.status !== 'concluido' && c.status !== 'cancelado');

    let targetSprint = state.sprints.find(s => s.id !== sp.id && s.status !== 'encerrada');
    if (pendingCards.length > 0 && !targetSprint) {
      const nextNum = state.sprints.length + 1;
      targetSprint = {
        id: 'sp_' + Date.now(),
        name: `Sprint ${nextNum}`,
        startDate: sp.endDate,
        endDate: sp.endDate,
        workDays: sp.workDays || 10,
        baseHours: getSprintBaseHours(sp),
        status: 'liberada',
        bh: {}
      };
      state.sprints.unshift(targetSprint);
    }

    const u = getUser();
    pendingCards.forEach(c => {
      const rem = Math.max(0, +((parseFloat(c.planned) || 0) - (parseFloat(c.executed) || 0)).toFixed(1));
      c.rolloverPlanned = +(c.rolloverPlanned || 0) + rem;
      c.sprintId = targetSprint.id;
      c.statusHistory = c.statusHistory || [];
      c.statusHistory.push({
        date: formatNowBr(),
        from: `${sp.name} (${getCol(c.status)?.label || c.status})`,
        to: `${targetSprint.name} (${getCol(c.status)?.label || c.status})`,
        by: `${u.name} (${u.role})`,
        note: `Rollover automático de ${rem}h restantes`
      });
    });

    if (targetSprint && pendingCards.length > 0) {
      state.activeSprintId = targetSprint.id;
    }

    saveState();
    $('#modal-close-sprint').classList.add('hidden');
    SoundFX.celebrate();
    notify(`🔒 ${sp.name} Encerrada`, `${pendingCards.length} demanda(s) movida(s) para ${targetSprint ? targetSprint.name : 'próxima Sprint'}.`, 'info');
    toast(`${sp.name} encerrada com sucesso!`, 'success');
    renderAll();
  }

  function openWhatIfModal() {
    const sp = getSprint();
    const techUsers = getTechUsers();
    const selDev = $('#whatif-dev');
    if (selDev) {
      selDev.innerHTML = techUsers.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
    }
    if ($('#whatif-extra-hours')) $('#whatif-extra-hours').value = 8;
    if ($('#whatif-bh-days')) $('#whatif-bh-days').value = 0;
    updateWhatIfSimulation();
    $('#modal-whatif').classList.remove('hidden');
  }

  function updateWhatIfSimulation() {
    const sp = getSprint();
    const uid = $('#whatif-dev')?.value;
    if (!uid) return;
    const extraHours = parseFloat($('#whatif-extra-hours')?.value) || 0;
    const extraBhDays = parseFloat($('#whatif-bh-days')?.value) || 0;

    const dev = getUser(uid);
    const st = getUserCapacityStats(uid, sp.id);
    const simCapNet = Math.max(0, +(st.capNet - (extraBhDays * 8)).toFixed(1));
    const simSaldo = +(simCapNet - st.execCards - st.execRoutine - st.pendCards - extraHours).toFixed(1);

    const out = $('#whatif-impact-box');
    if (out) {
      out.innerHTML = `
        <div><strong>${dev.name}</strong> na <strong>${sp.name}</strong>:</div>
        <div style="margin-top:6px;">Capacidade Líquida Simulada: <strong>${simCapNet}h</strong> (atual: ${st.capNet}h)</div>
        <div>Saldo Projetado com +${extraHours}h de demanda e +${extraBhDays}d de folga: <strong style="color:${simSaldo < 0 ? 'var(--pink)' : 'var(--emerald)'}">${simSaldo}h</strong> (atual: ${st.saldo}h)</div>
      `;
    }
  }
  function switchTab(tabName) {
    if (!canAccessModule(tabName)) {
      SoundFX.denied();
      return toast('Seu perfil não possui acesso a este módulo.', 'error');
    }

    $$('.nav-item[data-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    $$('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });

    renderAll();
    requestAnimationFrame(() => {
      if (typeof window.__portalSyncHScroll === 'function') {
        window.__portalSyncHScroll();
      }
    });
  }

  function renderAll() {
    if (!currentUserId) return;
    renderHeaderAndUser();
    renderBoard();
    renderBacklog();
    renderTimesheet();
    renderCapacity();
    renderDashboard();
    renderBilling();
    renderIntegrationsAndConfig();
    renderWorkflowBuilder();
    if (typeof window.__portalSyncHScroll === 'function') {
      requestAnimationFrame(window.__portalSyncHScroll);
    }
  }

  function renderLoginScreen() {
    const overlay = $('#login-overlay');
    if (!overlay) return;
    const users = getUsers().filter(u => u.active !== false);
    const sel = $('#login-user-select');
    if (sel) {
      sel.innerHTML = users
        .map(u => `<option value="${u.id}">${u.name} — ${u.role}</option>`)
        .join('');
    }
    const errEl = $('#login-error');
    if (errEl) errEl.classList.add('hidden');
    if ($('#login-password')) $('#login-password').value = '';
    overlay.classList.remove('hidden');
    $('.app-shell')?.classList.add('hidden');
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const uid = $('#login-user-select')?.value;
    const pass = $('#login-password')?.value || '';
    const errEl = $('#login-error');

    const user = getUsers().find(u => u.id === uid && u.active !== false);
    if (!user || user.pass !== pass) {
      SoundFX.denied();
      if (errEl) {
        errEl.textContent = 'Usuário ou senha inválidos.';
        errEl.classList.remove('hidden');
      }
      return;
    }

    currentUserId = user.id;
    sessionStorage.setItem(SESSION_USER_KEY, user.id);
    $('#login-overlay')?.classList.add('hidden');
    $('.app-shell')?.classList.remove('hidden');

    SoundFX.chime();
    toast(`Bem-vindo(a), ${user.name}!`, 'success');
    renderAll();
    openForcePasswordIfNeeded();
  }

  function handleLogout() {
    currentUserId = null;
    sessionStorage.removeItem(SESSION_USER_KEY);
    SoundFX.drop();
    renderLoginScreen();
  }
  function bindEvents() {
    $('#login-form')?.addEventListener('submit', handleLoginSubmit);
    $('#btn-logout')?.addEventListener('click', handleLogout);

    $('#btn-theme-toggle')?.addEventListener('click', toggleTheme);
    $('#btn-sound-toggle')?.addEventListener('click', () => {
      const on = SoundFX.toggle();
      $('#btn-sound-toggle').textContent = on ? '🔊 Som' : '🔇 Mudo';
      toast(on ? 'Efeitos sonoros ativados.' : 'Efeitos sonoros silenciados.', 'info');
    });

    $$('.nav-item[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    $('#current-role-select')?.addEventListener('change', (e) => {
      const targetUser = getUsers().find(u => u.id === e.target.value && u.active !== false);
      if (!targetUser) return;
      currentUserId = targetUser.id;
      sessionStorage.setItem(SESSION_USER_KEY, targetUser.id);
      SoundFX.chime();
      toast(`Perfil alternado para ${targetUser.name} (${targetUser.role}).`, 'info');
      renderAll();
      openForcePasswordIfNeeded();
    });

    $('#sprint-select')?.addEventListener('change', (e) => {
      state.activeSprintId = e.target.value;
      saveState();
      SoundFX.drop();
      renderAll();
    });

    $('#btn-new-sprint')?.addEventListener('click', () => {
      if ($('#new-sprint-name')) $('#new-sprint-name').value = `Sprint ${state.sprints.length + 15}`;
      if ($('#new-sprint-hours')) $('#new-sprint-hours').value = 80;
      $('#modal-new-sprint')?.classList.remove('hidden');
    });
    $('#form-new-sprint')?.addEventListener('submit', handleCreateSprint);

    $('#btn-close-sprint')?.addEventListener('click', openCloseSprintModal);
    $('#btn-confirm-close-sprint')?.addEventListener('click', handleConfirmCloseSprint);

    $('#btn-whatif')?.addEventListener('click', openWhatIfModal);
    $('#whatif-dev')?.addEventListener('change', updateWhatIfSimulation);
    $('#whatif-extra-hours')?.addEventListener('input', updateWhatIfSimulation);
    $('#whatif-bh-days')?.addEventListener('input', updateWhatIfSimulation);

    $('#filter-dev')?.addEventListener('change', renderBoard);
    $('#filter-tag')?.addEventListener('change', renderBoard);

    $('#btn-new-card')?.addEventListener('click', () => {
      createTargetStatus = 'afazer';
      openCardModal(null, 'afazer');
    });
    window.__openNewBacklogCard = () => {
      createTargetStatus = 'backlog';
      openCardModal(null, 'backlog');
    };

    $('#form-card')?.addEventListener('submit', handleCardSubmit);
    $('#btn-delete-card')?.addEventListener('click', handleDeleteCard);
    $('#form-gate')?.addEventListener('submit', handleGateConfirm);

    $('#ts-type')?.addEventListener('change', (e) => {
      const isRoutine = e.target.value === 'ROTINA';
      $('#ts-card-group')?.classList.toggle('hidden', isRoutine);
      $('#ts-routine-group')?.classList.toggle('hidden', !isRoutine);
    });
    $('#ts-user-select')?.addEventListener('change', renderTimesheet);
    $('#form-timesheet')?.addEventListener('submit', handleTimesheetSubmit);
    $('#btn-export-ts-csv')?.addEventListener('click', exportTimesheetCsv);

    $('#btn-save-base-hours')?.addEventListener('click', handleSaveSprintBaseHours);

    $('#billing-search')?.addEventListener('input', renderBilling);
    $('#billing-status-filter')?.addEventListener('change', renderBilling);
    $('#billing-source-filter')?.addEventListener('change', renderBilling);
    $('#btn-billing-add-manual')?.addEventListener('click', handleAddManualBillingRow);
    $('#btn-export-billing-csv')?.addEventListener('click', exportBillingCsv);

    $('#form-config')?.addEventListener('submit', handleConfigSubmit);
    $('#btn-reset-demo-data')?.addEventListener('click', resetDemoDataForProduction);
    $('#btn-reset-workflow')?.addEventListener('click', () => {
      if (!isPM()) return toast('Apenas o PM pode restaurar o workflow padrão.', 'error');
      state.workflow = structuredClone(DEFAULT_WORKFLOW);
      saveState();
      SoundFX.chime();
      toast('Workflow padrão restaurado!', 'success');
      renderAll();
    });

    $('#btn-clear-notifs')?.addEventListener('click', () => {
      state.notifications = [];
      saveState();
      renderNotifications();
      renderHeaderAndUser();
    });

    $$('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.closeModal;
        const modal = document.getElementById(targetId);
        if (modal) modal.classList.add('hidden');
        if (targetId === 'modal-gate') pendingTransition = null;
      });
    });

    $$('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop && backdrop.id !== 'modal-force-password') {
          backdrop.classList.add('hidden');
          if (backdrop.id === 'modal-gate') pendingTransition = null;
        }
      });
    });
  }
  function initSingleFloatingHorizontalScrollbar() {
    if (window.__portalFloatingHScrollInit) return;
    window.__portalFloatingHScrollInit = true;

    let floatingBar = document.getElementById('portal-floating-hscroll');
    if (!floatingBar) {
      floatingBar = document.createElement('div');
      floatingBar.id = 'portal-floating-hscroll';
      floatingBar.style.cssText = [
        'position:fixed',
        'left:0',
        'right:0',
        'bottom:0',
        'height:16px',
        'overflow-x:auto',
        'overflow-y:hidden',
        'z-index:950',
        'display:none',
        'background:rgba(10,15,28,0.92)',
        'border-top:1px solid rgba(0,243,255,0.25)',
        'backdrop-filter:blur(8px)'
      ].join(';');
      document.body.appendChild(floatingBar);
    }

    let innerSpacer = floatingBar.querySelector('.portal-hscroll-spacer');
    if (!innerSpacer) {
      innerSpacer = document.createElement('div');
      innerSpacer.className = 'portal-hscroll-spacer';
      innerSpacer.style.cssText = 'height:1px;width:1px;';
      floatingBar.appendChild(innerSpacer);
    }

    let activeScroller = null;
    let isSyncingFromBar = false;
    let isSyncingFromScroller = false;
    let rafId = null;

    function getVisibleOverflowContainer() {
      const panels = Array.from(document.querySelectorAll('.tab-panel'));
      const activePanel = panels.find(p => p.classList.contains('active')) || document;
      const candidates = Array.from(activePanel.querySelectorAll('.table-responsive, .kanban-board'));

      for (const el of candidates) {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        if (el.scrollWidth > el.clientWidth + 4) {
          return el;
        }
      }
      return null;
    }

    function applyNativeScrollSuppression(scroller, suppress) {
      document.querySelectorAll('.table-responsive').forEach(box => {
        if (suppress && box === scroller) {
          box.style.overflowX = 'hidden';
        } else {
          box.style.overflowX = '';
        }
      });
    }

    function syncFloatingBar() {
      rafId = null;
      const scroller = getVisibleOverflowContainer();

      if (!scroller) {
        activeScroller = null;
        applyNativeScrollSuppression(null, false);
        floatingBar.style.display = 'none';
        return;
      }

      const rect = scroller.getBoundingClientRect();
      const needsFloating = scroller.scrollWidth > scroller.clientWidth + 4;
      const isOffscreenBottom = rect.bottom > window.innerHeight - 24;

      if (!needsFloating || !isOffscreenBottom) {
        activeScroller = scroller;
        applyNativeScrollSuppression(null, false);
        floatingBar.style.display = 'none';
        return;
      }

      activeScroller = scroller;
      applyNativeScrollSuppression(scroller, true);

      const leftOffset = Math.max(0, rect.left);
      const widthPx = Math.max(120, Math.min(rect.width, window.innerWidth - leftOffset));

      floatingBar.style.left = `${leftOffset}px`;
      floatingBar.style.width = `${widthPx}px`;
      floatingBar.style.right = 'auto';
      floatingBar.style.display = 'block';

      innerSpacer.style.width = `${scroller.scrollWidth}px`;

      isSyncingFromScroller = true;
      floatingBar.scrollLeft = scroller.scrollLeft;
      isSyncingFromScroller = false;
    }

    function scheduleSync() {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(syncFloatingBar);
    }

    floatingBar.addEventListener('scroll', () => {
      if (isSyncingFromScroller || !activeScroller) return;
      isSyncingFromBar = true;
      activeScroller.scrollLeft = floatingBar.scrollLeft;
      isSyncingFromBar = false;
    }, { passive: true });

    document.addEventListener('scroll', (e) => {
      if (e.target === floatingBar) return;
      if (activeScroller && e.target === activeScroller && !isSyncingFromBar) {
        isSyncingFromScroller = true;
        floatingBar.scrollLeft = activeScroller.scrollLeft;
        isSyncingFromScroller = false;
      }
      scheduleSync();
    }, { passive: true, capture: true });

    window.addEventListener('resize', scheduleSync, { passive: true });

    window.__portalSyncHScroll = scheduleSync;
    scheduleSync();
  }
function initApp() {
    applySavedTheme();
    ensureFirstPasswordModal();
    bindEvents();
    initSingleFloatingHorizontalScrollbar();
    initFirebaseSync();

    if (currentUserId && getUsers().some(u => u.id === currentUserId && u.active !== false)) {
      $('#login-overlay')?.classList.add('hidden');
      $('.app-shell')?.classList.remove('hidden');
      renderAll();
      openForcePasswordIfNeeded();
    } else {
      currentUserId = null;
      sessionStorage.removeItem(SESSION_USER_KEY);
      renderLoginScreen();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
 
