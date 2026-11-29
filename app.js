(() => {
  const STORAGE_KEY = 'portal_operacoes_agile_v7';
  const SESSION_USER_KEY = 'portal_operacoes_session_uid';
  const THEME_KEY = 'portal_operacoes_theme_mode';

  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAsBY2yYno5HMaFkmiDAZfKCTtLjZYikPA",
    authDomain: "planningpoker-e2caa.firebaseapp.com",
    databaseURL: "https://planningpoker-e2caa-default-rtdb.firebaseio.com",
    projectId: "planningpoker-e2caa",
    storageBucket: "planningpoker-e2caa.firebasestorage.app",
    messagingSenderId: "153909141932",
    appId: "1:153909141932:web:f6b042db4bbd48c9cf1a09",
    measurementId: "G-YWFE7JBCZB"
  };

  let db = null;
  let firebaseOnline = false;
  let isApplyingRemote = false;

  const EXTRA_ROLES = ['REQ', 'DEV', 'QA', 'LT'];

  const ROUTINE_CATEGORIES = [
    'Reuniões / Cerimônias',
    'Ajustes no Git / Code Review',
    'GMUD / Deploy',
    'Apoio / Sustentação',
    'Outros'
  ];

  const GATE_OPTIONS = [
    { id: 'none',   label: 'Sem trava extra' },
    { id: 'assign', label: 'PDF Requisitos + Alocação Inteligente' },
    { id: 'homol',  label: 'Exigir Evidência de Homologação (Fotos/Vídeos/Notas)' },
    { id: 'gmud',   label: 'Exigir Número da GMUD' },
    { id: 'block',  label: 'Exigir Motivo de Bloqueio' },
    { id: 'cancel', label: 'Exigir Motivo de Cancelamento' }
  ];

  const DEFAULT_WORKFLOW = [
    { id: 'backlog',        label: 'Backlog',            roles: ['PM'],                from: [],                          gate: 'none' },
    { id: 'afazer',         label: 'A Fazer',            roles: ['PM'],                from: ['backlog'],                 gate: 'none' },
    { id: 'pronto_dev',     label: 'Pronto p/ Dev',      roles: ['PM', 'LT', 'REQ'],   from: ['afazer'],                  gate: 'assign' },
    { id: 'em_dev',         label: 'Em Desenvolvimento', roles: ['DEV'],               from: ['pronto_dev', 'em_teste'],  gate: 'none' },
    { id: 'pronto_teste',   label: 'Pronto p/ Testes',   roles: ['DEV'],               from: ['em_dev'],                  gate: 'none' },
    { id: 'em_teste',       label: 'Em Teste',           roles: ['DEV', 'QA'],         from: ['pronto_teste'],            gate: 'none' },
    { id: 'pronto_homol',   label: 'Pronto p/ Homol.',   roles: ['LT'],                from: ['em_teste'],                gate: 'none' },
    { id: 'em_homol',       label: 'Em Homologação',     roles: ['LT'],                from: ['pronto_homol'],            gate: 'homol' },
    { id: 'em_implantacao', label: 'Em Implantação',     roles: ['LT'],                from: ['em_homol'],                gate: 'gmud' },
    { id: 'concluido',      label: 'Concluído',          roles: ['PM'],                from: ['em_implantacao'],          gate: 'none' },
    { id: 'bloqueado',      label: 'Bloqueado',          roles: ['PM'],                from: ['ANY'],                     gate: 'block' },
    { id: 'cancelado',      label: 'Cancelado',          roles: ['PM'],                from: ['ANY'],                     gate: 'cancel' }
  ];

  const AUTH_USERS = [
    { id: 'pm_abner',      name: 'Abner Maciel',        menuLabel: 'Facilitador / GP (Abner)',     role: 'PM',     perms: ['PM', 'LT', 'REQ', 'DEV', 'QA'], pass: 'A4dmti7894@', email: 'abner@prodesp.sp.gov.br' },
    { id: 'lt_susana',     name: 'Susana Maria',        menuLabel: 'Líder Técnica — Susana Maria', role: 'LT',     perms: ['LT'],                           pass: 'A4dmti7894@', email: 'susana@prodesp.sp.gov.br' },
    { id: 'req_qa',        name: 'Analista Req / QA',   menuLabel: 'Analista de Requisitos / QA',  role: 'REQ/QA', perms: ['REQ', 'QA'],                    pass: 'Reqqa2026@',  email: 'diego@prodesp.sp.gov.br' },
    { id: 'dev_gabriel',   name: 'Gabriel Ramos',       menuLabel: 'Dev — Gabriel Ramos',          role: 'DEV',    perms: ['DEV'],                          pass: 'GAb17894',    email: 'gabriel@prodesp.sp.gov.br' },
    { id: 'dev_guilherme', name: 'Guilherme Eubank',    menuLabel: 'Dev — Guilherme Eubank',       role: 'DEV',    perms: ['DEV'],                          pass: 'GUi27894',    email: 'guilherme@prodesp.sp.gov.br' },
    { id: 'dev_paulo',     name: 'Paulo Bernardino',    menuLabel: 'Dev — Paulo Bernardino',       role: 'DEV',    perms: ['DEV'],                          pass: 'PAu37894',    email: 'paulo@prodesp.sp.gov.br' },
    { id: 'dev_alan',      name: 'Alan Raposo',         menuLabel: 'Dev — Alan Raposo',            role: 'DEV',    perms: ['DEV'],                          pass: 'ALa47894',    email: 'alan@prodesp.sp.gov.br' }
  ];

  const DEFAULT_STATE = {
    activeSprintId: 'sp15',
    config: {
      teamsUrl: '',
      teamsEnabled: false,
      emailService: '',
      emailTemplate: '',
      emailKey: '',
      emailEnabled: false,
      firebaseJson: JSON.stringify(FIREBASE_CONFIG),
      wipLimit: 2,
      pmBypassSequence: false
    },
    workflow: structuredClone(DEFAULT_WORKFLOW),
    sprints: [
      {
        id: 'sp15',
        name: 'Sprint 15',
        startDate: '2026-10-19',
        endDate: '2026-10-30',
        workDays: 10,
        baseHours: 80,
        status: 'liberada',
        bh: { dev_alan: 1, dev_guilherme: 0, dev_gabriel: 0.5, dev_paulo: 0, req_qa: 0 }
      }
    ],
    cards: [
      {
        id: 'bk_1', sprintId: 'BACKLOG', storyId: 'STRY0042100', dmd: 'DMND0003401',
        title: 'Integração PIX — Taxa de Transferência Veicular', assigneeId: 'UNASSIGNED',
        sp: 20, originalPlanned: 40, planned: 40, executed: 0, rolloverPlanned: 0, status: 'backlog', sei: '',
        gmud: '', homolEvidence: null, source: 'Planning Poker',
        reqPdf: { name: 'Requisitos_STRY0042100_PIX.pdf', source: 'Planning Poker', uploadedBy: 'Importado do Planning Poker', uploadedAt: '18/10/2026', url: '' },
        createdAt: Date.now() - 86400000, startedAt: null, completedAt: null,
        workLogs: [], statusHistory: [{ date: '18/10/2026 14:20', from: 'Planning Poker', to: 'Backlog', by: 'Sistema (Poker)' }],
        alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'bk_2', sprintId: 'BACKLOG', storyId: 'STRY0042155', dmd: 'DMND0003418',
        title: 'Validação Biométrica — Renovação Simplificada CNH', assigneeId: 'UNASSIGNED',
        sp: 5, originalPlanned: 10, planned: 10, executed: 0, rolloverPlanned: 0, status: 'backlog', sei: '140.00491022/2026-11',
        gmud: '', homolEvidence: null, source: 'Planning Poker',
        reqPdf: { name: 'Requisitos_STRY0042155_Biometria.pdf', source: 'Planning Poker', uploadedBy: 'Importado do Planning Poker', uploadedAt: '18/10/2026', url: '' },
        createdAt: Date.now() - 86400000, startedAt: null, completedAt: null,
        workLogs: [], statusHistory: [{ date: '18/10/2026 15:05', from: 'Planning Poker', to: 'Backlog', by: 'Sistema (Poker)' }],
        alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c0', sprintId: 'sp15', storyId: 'STRY0042199', dmd: 'DMND0003499',
        title: 'Novo Fluxo de Transferência Digital (Manual — Sem PDF)', assigneeId: 'UNASSIGNED',
        sp: 20, originalPlanned: 40, planned: 40, executed: 0, rolloverPlanned: 0, status: 'afazer', sei: '140.00492000/2026-55',
        gmud: '', homolEvidence: null, source: 'Manual',
        reqPdf: null,
        createdAt: Date.now() - 86400000, startedAt: null, completedAt: null,
        workLogs: [], statusHistory: [{ date: '19/10/2026 09:00', from: 'Backlog', to: 'A Fazer', by: 'Abner Maciel (PM)' }],
        alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c1', sprintId: 'sp15', storyId: 'STRY0029533', dmd: 'PRJ0032398',
        title: 'FAST TRACK - Ajuste novo formato CNPJ-A', assigneeId: 'dev_alan',
        sp: 20, originalPlanned: 40, planned: 40, executed: 34, rolloverPlanned: 0, status: 'em_dev', sei: '140.00290227/2026-99',
        gmud: '', homolEvidence: null, source: 'Planning Poker',
        reqPdf: { name: 'Requisitos_CNPJA_v2.pdf', source: 'Planning Poker', uploadedBy: 'Importado do Planning Poker', uploadedAt: '15/10/2026', url: '' },
        createdAt: Date.now() - 5 * 86400000, startedAt: '19/10/2026 09:30', completedAt: null,
        workLogs: [
          { date: '2026-10-19', userId: 'dev_alan', userName: 'Alan Raposo', sprintName: 'Sprint 15', hours: 6, detail: 'Modelagem do layout alfanumérico CNPJ-A e validação de máscara.' },
          { date: '2026-10-20', userId: 'dev_alan', userName: 'Alan Raposo', sprintName: 'Sprint 15', hours: 8, detail: 'Implementação da regra de validação no backend e testes locais.' },
          { date: '2026-10-21', userId: 'dev_alan', userName: 'Alan Raposo', sprintName: 'Sprint 15', hours: 8, detail: 'Ajuste de payloads de integração e correção de casos de borda.' },
          { date: '2026-10-22', userId: 'dev_alan', userName: 'Alan Raposo', sprintName: 'Sprint 15', hours: 6, detail: 'Testes integrados em homologação e refinamento com QA.' },
          { date: '2026-10-23', userId: 'dev_alan', userName: 'Alan Raposo', sprintName: 'Sprint 15', hours: 6, detail: 'Ajustes finais pós-teste e preparação de pacote.' }
        ],
        statusHistory: [
          { date: '19/10/2026 09:00', from: 'A Fazer', to: 'Pronto p/ Dev', by: 'Abner Maciel (PM)' },
          { date: '19/10/2026 09:30', from: 'Pronto p/ Dev', to: 'Em Desenvolvimento', by: 'Alan Raposo (DEV)' }
        ],
        alertedLevels: [75], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c2', sprintId: 'sp15', storyId: 'STRY0032554', dmd: 'DMND0003175',
        title: 'V2 ATPV-e — Adequação Seguradoras', assigneeId: 'dev_guilherme',
        sp: 13, originalPlanned: 26, planned: 26, executed: 12, rolloverPlanned: 0, status: 'pronto_dev', sei: '140.00338608/2026-66',
        gmud: '', homolEvidence: null, source: 'Manual',
        reqPdf: { name: 'Especificacao_ATPVe_Seguradoras.pdf', source: 'Anexo REQ/QA', uploadedBy: 'Analista Req / QA', uploadedAt: '19/10/2026', url: '' },
        createdAt: Date.now() - 2 * 86400000, startedAt: null, completedAt: null,
        workLogs: [
          { date: '2026-10-20', userId: 'dev_guilherme', userName: 'Guilherme Eubank', sprintName: 'Sprint 15', hours: 6, detail: 'Levantamento de contratos ATPV-e V2 com seguradoras.' },
          { date: '2026-10-21', userId: 'dev_guilherme', userName: 'Guilherme Eubank', sprintName: 'Sprint 15', hours: 6, detail: 'Desenvolvimento da rotina de validação e testes.' }
        ],
        statusHistory: [{ date: '19/10/2026 10:15', from: 'A Fazer', to: 'Pronto p/ Dev', by: 'Analista Req / QA (REQ/QA)' }],
        alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c3', sprintId: 'sp15', storyId: 'STRY0041021', dmd: 'DMND0001467',
        title: 'Exame Teórico — Cursos Especializados', assigneeId: 'dev_gabriel',
        sp: 8, originalPlanned: 16, planned: 16, executed: 10, rolloverPlanned: 0, status: 'pronto_homol', sei: '',
        gmud: '', homolEvidence: null, source: 'Planning Poker',
        reqPdf: { name: 'Requisitos_Exame_Teorico.pdf', source: 'Planning Poker', uploadedBy: 'Importado do Planning Poker', uploadedAt: '17/10/2026', url: '' },
        createdAt: Date.now() - 3 * 86400000, startedAt: '19/10/2026 10:00', completedAt: null,
        workLogs: [
          { date: '2026-10-19', userId: 'dev_gabriel', userName: 'Gabriel Ramos', sprintName: 'Sprint 15', hours: 5, detail: 'Criação das regras de agendamento para cursos especializados.' },
          { date: '2026-10-20', userId: 'dev_gabriel', userName: 'Gabriel Ramos', sprintName: 'Sprint 15', hours: 5, detail: 'Validação de fluxo e testes de regressão.' }
        ],
        statusHistory: [{ date: '19/10/2026 10:00', from: 'Pronto p/ Dev', to: 'Em Desenvolvimento', by: 'Gabriel Ramos (DEV)' }],
        alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c4', sprintId: 'sp15', storyId: 'RITM0011403', dmd: 'SUSTENTAÇÃO',
        title: 'Correção Certidão de Pontos CNH + CETRAN', assigneeId: 'dev_paulo',
        sp: 5, originalPlanned: 10, planned: 10, executed: 8, rolloverPlanned: 0, status: 'em_homol', sei: '140.00454155/2026-14',
        gmud: 'CRQ000000755608',
        homolEvidence: { note: 'Aceite funcional validado com a área de negócio.', link: '', files: [], by: 'Susana Maria (LT)', date: '20/10/2026 16:10' },
        source: 'Manual',
        reqPdf: { name: 'Requisitos_CETRAN_Pontos.pdf', source: 'Anexo REQ/QA', uploadedBy: 'Analista Req / QA', uploadedAt: '18/10/2026', url: '' },
        createdAt: Date.now() - 2 * 86400000, startedAt: '19/10/2026 08:30', completedAt: null,
        workLogs: [
          { date: '2026-10-19', userId: 'dev_paulo', userName: 'Paulo Bernardino', sprintName: 'Sprint 15', hours: 4, detail: 'Diagnóstico da divergência de pontuação CETRAN na certidão.' },
          { date: '2026-10-20', userId: 'dev_paulo', userName: 'Paulo Bernardino', sprintName: 'Sprint 15', hours: 4, detail: 'Correção da query/cálculo e geração de evidência para homologação.' }
        ],
        statusHistory: [{ date: '19/10/2026 08:30', from: 'Pronto p/ Dev', to: 'Em Desenvolvimento', by: 'Paulo Bernardino (DEV)' }],
        alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c5', sprintId: 'sp15', storyId: 'STRY0036049', dmd: 'DMND0001811',
        title: 'PUC Renúncia — Integração API SIM', assigneeId: 'req_qa',
        sp: 5, originalPlanned: 10, planned: 10, executed: 4, rolloverPlanned: 0, status: 'bloqueado', sei: '140.00206613/2026-19',
        gmud: '', homolEvidence: null, source: 'Planning Poker',
        reqPdf: { name: 'Requisitos_PUC_Renuncia.pdf', source: 'Planning Poker', uploadedBy: 'Importado do Planning Poker', uploadedAt: '16/10/2026', url: '' },
        createdAt: Date.now() - 5 * 86400000, startedAt: '19/10/2026 11:00', completedAt: null,
        workLogs: [{ date: '2026-10-19', userId: 'req_qa', userName: 'Analista Req / QA', sprintName: 'Sprint 15', hours: 4, detail: 'Execução de bateria de testes e abertura de chamado API SIM #252389.' }],
        statusHistory: [{ date: '20/10/2026 14:00', from: 'Em Teste', to: 'Bloqueado', by: 'Abner Maciel (PM)' }],
        alertedLevels: [], blockType: 'EXTERNO', blockReason: 'Aguardando entrega API SIM #252389', prevStatus: 'em_teste'
      }
    ],
    detailedLogs: {
      sp15: [
        { id: 'dl_1', date: '2026-10-19', userId: 'dev_alan', userName: 'Alan Raposo', type: 'ROTINA', refId: 'Reuniões / Cerimônias', title: 'Daily + Refinamento', detail: 'Alinhamento diário da squad e refinamento técnico das histórias.', hours: 2 },
        { id: 'dl_2', date: '2026-10-19', userId: 'dev_alan', userName: 'Alan Raposo', type: 'ROTINA', refId: 'Ajustes no Git / Code Review', title: 'Merge branch CNPJ-A', detail: 'Organização de branches e revisão de pull requests.', hours: 2 }
      ]
    },
    notifications: [],
    sprintClosingAlerts: {}
  };

  let state = normalizeState(loadLocalState());
  let currentUserId = sessionStorage.getItem(SESSION_USER_KEY) || null;
  let pendingTransition = null;
  let draggedCardId = null;
  let createTargetStatus = 'backlog';
  let activePdfBlobUrl = null;

  function applySavedTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    document.body.classList.toggle('light-mode', savedTheme === 'light');
  }

  function toggleTheme() {
    const isLight = document.body.classList.toggle('light-mode');
    localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark');
    SoundFX.drop();
    toast(isLight ? 'Tema claro (Light Mode) ativado' : 'Tema escuro (Dark Mode) ativado');
  }

  function normalizeState(raw) {
    const base = structuredClone(DEFAULT_STATE);
    if (!raw || typeof raw !== 'object') return base;

    const merged = {
      ...base,
      ...raw,
      config: { ...base.config, ...(raw.config || {}) },
      sprints: Array.isArray(raw.sprints) && raw.sprints.length
        ? raw.sprints.map(s => ({
            ...s,
            startDate: s.startDate || '2026-10-19',
            endDate: s.endDate || '2026-10-30',
            bh: s.bh || {},
            baseHours: s.baseHours !== undefined ? parseFloat(s.baseHours) : ((s.workDays || 10) * 8)
          }))
        : base.sprints,
      workflow: Array.isArray(raw.workflow) && raw.workflow.length
        ? raw.workflow.map(col => ({ ...col, roles: col.roles || ['PM'], from: col.from || [] }))
        : base.workflow,
      cards: Array.isArray(raw.cards)
        ? raw.cards.map(c => ({
            ...c,
            workLogs: Array.isArray(c.workLogs) ? c.workLogs : [],
            statusHistory: Array.isArray(c.statusHistory) ? c.statusHistory : [],
            alertedLevels: Array.isArray(c.alertedLevels) ? c.alertedLevels : [],
            homolEvidence: c.homolEvidence
              ? (typeof c.homolEvidence === 'string'
                  ? c.homolEvidence
                  : { ...c.homolEvidence, files: Array.isArray(c.homolEvidence.files) ? c.homolEvidence.files : [] })
              : null
          }))
        : base.cards,
      detailedLogs: raw.detailedLogs || {},
      notifications: Array.isArray(raw.notifications) ? raw.notifications : [],
      sprintClosingAlerts: raw.sprintClosingAlerts || {}
    };

    if (!merged.sprints.some(s => s.id === merged.activeSprintId)) {
      merged.activeSprintId = merged.sprints[0].id;
    }
    return merged;
  }

  function loadLocalState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      toast('Aviso: Limite local atingido; salvando direto na nuvem.', 'warn');
    }

    if (db && !isApplyingRemote) {
      const cleanPayload = JSON.parse(JSON.stringify(state));
      db.ref('agile_command_center/state').set(cleanPayload).catch(err => {
        console.warn('Erro ao sincronizar com Firebase:', err);
      });
    }
  }

  function setSyncIndicator(online, text) {
    const el = $('#sync-status');
    const lbl = $('#sync-label');
    if (el) el.classList.toggle('online', online);
    if (lbl) lbl.textContent = text;
  }

  function initFirebaseSync() {
    if (typeof firebase === 'undefined') {
      setSyncIndicator(false, 'Modo Local (Sem SDK Firebase)');
      return;
    }
    try {
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      db = firebase.database();

      db.ref('.info/connected').on('value', (snap) => {
        firebaseOnline = !!snap.val();
        setSyncIndicator(firebaseOnline, firebaseOnline ? 'Online (Firebase)' : 'Reconectando...');
      });

      const stateRef = db.ref('agile_command_center/state');
      stateRef.on('value', (snap) => {
        const remote = snap.val();
        if (!remote) {
          saveState();
          return;
        }
        isApplyingRemote = true;
        state = normalizeState(remote);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        renderAll();
        checkSprintClosingAlert(false);
        isApplyingRemote = false;
      });

      const inboxRef = db.ref('agile_command_center/poker_inbox');
      inboxRef.on('child_added', (snap) => {
        const item = snap.val();
        const key = snap.key;
        if (!item) return;

        const alreadyExists = state.cards.some(c => c.pokerInboxId === key);
        if (!alreadyExists) {
          const plannedH = parseFloat(item.planned) || (parseFloat(item.sp) ? parseFloat(item.sp) * 2 : 2);
          const newCard = {
            id: 'bk_pk_' + Date.now(),
            pokerInboxId: key,
            sprintId: 'BACKLOG',
            storyId: item.storyId || 'STRY-POKER',
            dmd: item.dmd || '',
            title: item.title || 'Demanda importada do Planning Poker',
            assigneeId: 'UNASSIGNED',
            sp: parseFloat(item.sp) || 0,
            originalPlanned: plannedH,
            planned: plannedH,
            executed: 0,
            rolloverPlanned: 0,
            status: 'backlog',
            sei: item.sei || '',
            gmud: '',
            homolEvidence: null,
            source: 'Planning Poker',
            reqPdf: item.reqPdf || {
              name: item.pdfName || 'Requisitos_PlanningPoker.pdf',
              source: 'Planning Poker',
              uploadedBy: item.uploadedBy || 'Importado do Planning Poker',
              uploadedAt: formatNowBr(),
              url: item.pdfUrl || ''
            },
            createdAt: Date.now(),
            startedAt: null,
            completedAt: null,
            workLogs: [],
            statusHistory: [{ date: formatNowBr(), from: 'Planning Poker', to: 'Backlog', by: 'Integração Automática' }],
            alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
          };
          state.cards.unshift(newCard);
          saveState();
          SoundFX.chime();
          toast(`🃏 Nova demanda recebida do Planning Poker no Backlog: ${newCard.storyId}!`, 'success');
          renderAll();
        }
        inboxRef.child(key).remove().catch(() => {});
      });
    } catch (err) {
      console.error('Erro Firebase:', err);
      setSyncIndicator(false, 'Erro de Conexão (Local)');
    }
  }

  function getSprintDetailedLogs(sprintId) {
    const spId = sprintId || state.activeSprintId;
    if (!state.detailedLogs) state.detailedLogs = {};
    if (!Array.isArray(state.detailedLogs[spId])) state.detailedLogs[spId] = [];
    return state.detailedLogs[spId];
  }

  function getUserRoutineHours(userId, sprintId) {
    const logs = getSprintDetailedLogs(sprintId);
    return +logs
      .filter(l => l.userId === userId && l.type === 'ROTINA')
      .reduce((acc, item) => acc + (parseFloat(item.hours) || 0), 0)
      .toFixed(1);
  }

  function getUserCardLoggedHours(userId, cardId, sprintId) {
    const logs = getSprintDetailedLogs(sprintId);
    return +logs
      .filter(l => l.userId === userId && l.type === 'DEMANDA' && l.cardId === cardId)
      .reduce((acc, item) => acc + (parseFloat(item.hours) || 0), 0)
      .toFixed(1);
  }

  function getDaysUntilEnd(endDateStr) {
    if (!endDateStr) return null;
    const parts = endDateStr.split('-').map(Number);
    if (parts.length !== 3) return null;
    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const endUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
    return Math.round((endUtc - todayUtc) / 86400000);
  }

  function checkSprintClosingAlert(forceManual = false) {
    const sp = getSprint();
    if (!sp || sp.status === 'encerrada') return;
    const daysLeft = getDaysUntilEnd(sp.endDate);
    if (daysLeft === null) return;

    let alertTag = null;
    let title = '';
    let msg = '';
    let level = 'warn';

    if (daysLeft === 1) {
      alertTag = '1d';
      title = `⏳ Fechamento da ${sp.name} Amanhã (Falta 1 Dia)`;
      msg = `A ${sp.name} encerra em ${formatDateBr(sp.endDate)} (falta 1 dia). Revise apontamentos pendentes e prepare o Rollover.`;
      level = 'warn';
    } else if (daysLeft === 0) {
      alertTag = '0d';
      title = `🚨 Último Dia da ${sp.name} (${formatDateBr(sp.endDate)})`;
      msg = `Hoje é a data final da ${sp.name}. Realize o encerramento e o transbordo (Rollover) para a próxima Sprint.`;
      level = 'danger';
    } else if (daysLeft < 0) {
      alertTag = `overdue_${Math.abs(daysLeft)}d`;
      title = `⚠️ Prazo da ${sp.name} Vencido há ${Math.abs(daysLeft)} Dia(s)`;
      msg = `A data final (${formatDateBr(sp.endDate)}) já passou e a ${sp.name} ainda consta aberta.`;
      level = 'danger';
    } else if (forceManual) {
      toast(`${sp.name}: encerramento em ${formatDateBr(sp.endDate)} (faltam ${daysLeft} dia(s)).`, 'info');
      return;
    }

    if (!alertTag) return;

    if (!state.sprintClosingAlerts) state.sprintClosingAlerts = {};
    const key = `${sp.id}_${sp.endDate}_${alertTag}`;
    if (!forceManual && state.sprintClosingAlerts[key]) return;

    state.sprintClosingAlerts[key] = true;
    saveState();

    if (isPM()) {
      SoundFX.critical();
      toast(`${title} — ${msg}`, level === 'danger' ? 'error' : 'warn');
    }
    notify(title, msg, level);
  }

  function resetDemoDataForProduction() {
    if (!isPM()) {
      SoundFX.denied();
      return toast('Apenas o perfil PM (GP) pode limpar os dados de teste.', 'error');
    }
    const ok = confirm(
      'Deseja limpar todos os cards, apontamentos detalhados e avisos de demonstração para iniciar a Sprint real do zero?\n\nSeu Workflow, datas/carga da Sprint e configurações serão mantidos.'
    );
    if (!ok) return;

    const spAtual = getSprint();
    state.cards = [];
    state.detailedLogs = {};
    state.notifications = [];
    state.sprintClosingAlerts = {};
    spAtual.status = 'rascunho';
    spAtual.bh = {};

    saveState();
    SoundFX.chime();
    toast('Base limpa e pronta para a Sprint real! Workflow e configurações mantidos.', 'success');
    renderAll();
  }

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);
  const getWorkflow = () => state.workflow;
  const getCol = (id) => getWorkflow().find(c => c.id === id);
  const getUser = (id) => AUTH_USERS.find(u => u.id === (id || currentUserId)) || AUTH_USERS[0];
  const hasAnyRole = (allowedList) => {
    const u = getUser();
    if (!u) return false;
    return allowedList.some(r => u.perms.includes(r));
  };
  const isPM = () => getUser().role === 'PM';
  const canEditPdf = () => hasAnyRole(['PM', 'REQ']);
  const getSprint = (id) => state.sprints.find(s => s.id === (id || state.activeSprintId));
  const getSprintBaseHours = (sp) => {
    const s = sp || getSprint();
    return s.baseHours !== undefined ? parseFloat(s.baseHours) : ((s.workDays || 10) * 8);
  };
  const getTechUsers = () => AUTH_USERS.filter(u => u.perms.includes('DEV') || u.perms.includes('QA')).filter(u => u.role !== 'PM');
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

  function readPdfInput(fileInput, linkInput) {
    return new Promise((resolve) => {
      const link = linkInput ? linkInput.value.trim() : '';
      const file = fileInput && fileInput.files && fileInput.files[0];

      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          const isSmall = file.size <= 2.5 * 1024 * 1024;
          resolve({
            name: file.name,
            source: `Anexo ${getUser().role}`,
            uploadedBy: `${getUser().name} (${getUser().role})`,
            uploadedAt: formatNowBr(),
            url: isSmall ? reader.result : ''
          });
        };
        reader.readAsDataURL(file);
        return;
      }
      if (link) {
        const fileName = link.split('/').pop() || 'Requisitos_Externo.pdf';
        resolve({
          name: fileName.includes('.pdf') ? fileName : 'PDF de Requisitos (Link)',
          source: `Link ${getUser().role}`,
          uploadedBy: `${getUser().name} (${getUser().role})`,
          uploadedAt: formatNowBr(),
          url: link
        });
        return;
      }
      resolve(null);
    });
  }

  function readMediaFiles(fileInput) {
    const files = Array.from(fileInput?.files || []);
    return Promise.all(files.map(file => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const isSmall = file.size <= 2.0 * 1024 * 1024;
        resolve({
          name: file.name,
          type: file.type || 'application/octet-stream',
          sizeKb: Math.round(file.size / 1024),
          dataUrl: isSmall ? reader.result : ''
        });
      };
      reader.readAsDataURL(file);
    })));
  }

  function dataUrlToBlobUrl(dataUrl) {
    const parts = dataUrl.split(',');
    const mime = parts[0].match(/:(.*?);/)?.[1] || 'application/pdf';
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  }

  function getPlayablePdfUrl(pdfObj) {
    if (!pdfObj || !pdfObj.url) return null;
    if (pdfObj.url.startsWith('data:')) {
      if (activePdfBlobUrl) URL.revokeObjectURL(activePdfBlobUrl);
      activePdfBlobUrl = dataUrlToBlobUrl(pdfObj.url);
      return activePdfBlobUrl;
    }
    return pdfObj.url;
  }

  function downloadPdf(pdfObj) {
    if (!pdfObj || !pdfObj.url) {
      return toast('Este card é de demonstração e ainda não tem um PDF real anexado. Use "Escolher arquivo" abaixo para subir um PDF.', 'warn');
    }
    const url = getPlayablePdfUrl(pdfObj);
    const a = document.createElement('a');
    a.href = url;
    a.download = pdfObj.name || 'requisitos.pdf';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    a.remove();
    SoundFX.chime();
  }

  function openPdfViewer(pdfObj) {
    if (!pdfObj) return;
    let modal = $('#modal-pdf-viewer');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-pdf-viewer';
      modal.className = 'modal-backdrop';
      modal.style.zIndex = '2500';
      document.body.appendChild(modal);
    }

    const playableUrl = getPlayablePdfUrl(pdfObj);
    const bodyHtml = playableUrl
      ? `<iframe id="pdf-viewer-frame" src="${playableUrl}" style="width:100%;height:72vh;border:1px solid var(--border-glass);border-radius:10px;background:#111;"></iframe>`
      : `<div style="padding:36px 20px;text-align:center;background:rgba(255,184,0,0.08);border:1px solid rgba(255,184,0,0.35);border-radius:10px;">
           <strong class="neon-amber" style="font-size:15px;">📄 Arquivo de Demonstração (Sem PDF real anexado ainda)</strong>
           <p class="hint" style="margin-top:8px;max-width:460px;margin-inline:auto;">
             Feche esta janela, clique em <strong>Escolher arquivo</strong> na seção "Anexar ou atualizar PDF de Requisitos" e clique em <strong>Anexar PDF</strong> para visualizar e baixar um PDF real aqui na tela.
           </p>
         </div>`;

    modal.innerHTML = `
      <div class="modal-box glass" style="max-width:960px;width:95vw;">
        <div class="modal-header">
          <div>
            <h3 style="font-size:16px;">📄 ${pdfObj.name}</h3>
            <span class="hint">Origem: ${pdfObj.source} • Por: ${pdfObj.uploadedBy} (${pdfObj.uploadedAt})</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            ${playableUrl ? `<button type="button" id="pdf-btn-download" class="btn-primary">⬇ Baixar PDF</button>` : ''}
            ${playableUrl ? `<button type="button" id="pdf-btn-newtab" class="btn-secondary">↗ Nova Aba / Imprimir</button>` : ''}
            <button type="button" id="pdf-btn-close" class="modal-close">✕</button>
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;

    modal.classList.remove('hidden');
    modal.querySelector('#pdf-btn-close').addEventListener('click', () => modal.classList.add('hidden'));
    const dlBtn = modal.querySelector('#pdf-btn-download');
    if (dlBtn) dlBtn.addEventListener('click', () => downloadPdf(pdfObj));
    const tabBtn = modal.querySelector('#pdf-btn-newtab');
    if (tabBtn) tabBtn.addEventListener('click', () => window.open(playableUrl, '_blank'));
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

  function setupLoginUI() {
    const sel = $('#login-user-select');
    sel.innerHTML = AUTH_USERS.map(u => `<option value="${u.id}">${u.menuLabel}</option>`).join('');

    if (currentUserId && AUTH_USERS.some(u => u.id === currentUserId)) {
      $('#login-overlay').classList.add('hidden');
    } else {
      $('#login-overlay').classList.remove('hidden');
    }

    $('#login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const uid = $('#login-user-select').value;
      const pass = $('#login-password').value;
      const user = AUTH_USERS.find(u => u.id === uid);

      if (!user || user.pass !== pass) {
        SoundFX.denied();
        $('#login-error').classList.remove('hidden');
        return;
      }

      currentUserId = user.id;
      sessionStorage.setItem(SESSION_USER_KEY, user.id);
      $('#login-password').value = '';
      $('#login-error').classList.add('hidden');
      $('#login-overlay').classList.add('hidden');
      SoundFX.chime();
      switchToTab('board');
      renderAll();
      checkSprintClosingAlert(false);
      toast(`Bem-vindo(a), ${user.name} (${user.role})!`, 'success');
    });

    $('#btn-logout').addEventListener('click', () => {
      currentUserId = null;
      sessionStorage.removeItem(SESSION_USER_KEY);
      $('#login-password').value = '';
      $('#login-error').classList.add('hidden');
      $('#login-overlay').classList.remove('hidden');
      SoundFX.drop();
    });
  }

  function switchToTab(tabName) {
    $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
  }

  function init() {
    applySavedTheme();
    $('#timesheet-date').value = new Date().toISOString().slice(0, 10);
    setupLoginUI();
    bindEvents();
    renderAll();
    if (currentUserId) checkSprintClosingAlert(false);
    initFirebaseSync();
  }

  function bindEvents() {
    $$('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('hidden')) return;
        switchToTab(btn.dataset.tab);
      });
    });

    const soundBtn = $('#btn-sound-toggle');
    if (soundBtn && !$('#btn-theme-toggle')) {
      const themeBtn = document.createElement('button');
      themeBtn.id = 'btn-theme-toggle';
      themeBtn.type = 'button';
      themeBtn.className = 'icon-btn';
      themeBtn.title = 'Alternar Dark Mode / Light Mode';
      themeBtn.textContent = '🌓';
      soundBtn.parentNode.insertBefore(themeBtn, soundBtn);
      themeBtn.addEventListener('click', toggleTheme);
    }

    $('#sprint-selector').addEventListener('change', (e) => {
      state.activeSprintId = e.target.value;
      saveState();
      renderAll();
      checkSprintClosingAlert(false);
    });

    $('#btn-sound-toggle').addEventListener('click', (e) => {
      const on = SoundFX.toggle();
      e.target.textContent = on ? '🔊' : '🔇';
      toast(on ? 'Sons ativados' : 'Sons silenciados');
    });

    $('#filter-assignee').addEventListener('change', renderBoard);
    $('#filter-risk').addEventListener('change', renderBoard);
    $('#timesheet-date').addEventListener('change', renderTimesheet);

    $$('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => $(`#${btn.dataset.close}`).classList.add('hidden'));
    });

    $('#btn-new-card-top').addEventListener('click', () => openCardModal(null, 'backlog'));
    if ($('#btn-new-backlog-item')) {
      $('#btn-new-backlog-item').addEventListener('click', () => openCardModal(null, 'backlog'));
    }

    $('#card-sp').addEventListener('change', (e) => {
      const sp = parseFloat(e.target.value);
      if (sp > 0) $('#card-planned').value = sp * 2;
    });

    $('#form-card').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!hasAnyRole(['PM', 'LT', 'REQ'])) {
        return toast('Acesso restrito para criar/editar demandas.', 'error');
      }
      const editId = $('#card-edit-id').value;
      const newPdf = await readPdfInput($('#card-pdf-file'), $('#card-pdf-link'));
      const plannedVal = parseFloat($('#card-planned').value) || 1;
      const data = {
        storyId: $('#card-story-id').value.trim(),
        dmd: $('#card-dmd').value.trim(),
        title: $('#card-title').value.trim(),
        assigneeId: $('#card-assignee').value,
        sp: parseFloat($('#card-sp').value) || 0,
        planned: plannedVal,
        sei: $('#card-sei').value.trim(),
        gmud: $('#card-gmud').value.trim()
      };

      if (editId) {
        const card = state.cards.find(c => c.id === editId);
        const prevAssignee = card.assigneeId;
        Object.assign(card, data);
        if (newPdf) card.reqPdf = newPdf;

        if (data.assigneeId && data.assigneeId !== 'UNASSIGNED' && data.assigneeId !== prevAssignee) {
          const devUser = getUser(data.assigneeId);
          const spName = getSprint(card.sprintId)?.name || getSprint().name;
          const rollInfo = card.rolloverPlanned > 0 ? ` (+${card.rolloverPlanned}h transbordo)` : '';
          notify(
            `👨‍💻 DEV Definido — ${card.storyId}`,
            `Resumo: ${card.title}\nDEV: ${devUser.name} | Sprint: ${spName}\nHoras na Sprint: ${card.planned}h${rollInfo}\nDMD: ${card.dmd || '—'} | SEI: ${card.sei || 'Pendente'}`,
            'info'
          );
        }
        toast('Demanda atualizada!', 'success');
      } else {
        const isBacklog = createTargetStatus === 'backlog';
        const newCard = {
          id: 'c_' + Date.now(),
          sprintId: isBacklog ? 'BACKLOG' : state.activeSprintId,
          ...data,
          originalPlanned: plannedVal,
          executed: 0,
          rolloverPlanned: 0,
          status: isBacklog ? 'backlog' : 'afazer',
          homolEvidence: null,
          source: 'Manual',
          reqPdf: newPdf,
          createdAt: Date.now(),
          startedAt: null,
          completedAt: null,
          workLogs: [],
          statusHistory: [{ date: formatNowBr(), from: 'Criação', to: isBacklog ? 'Backlog' : 'A Fazer', by: `${getUser().name} (${getUser().role})` }],
          alertedLevels: [],
          blockType: '',
          blockReason: '',
          prevStatus: ''
        };
        state.cards.push(newCard);
        const hasDev = data.assigneeId && data.assigneeId !== 'UNASSIGNED';
        const owner = hasDev ? AUTH_USERS.find(u => u.id === data.assigneeId) : null;
        notify(
          isBacklog ? 'Nova Demanda no Backlog' : 'Nova Demanda na Sprint',
          `Resumo: ${newCard.storyId} — ${newCard.title} (${newCard.planned}h)${owner ? `\nDEV: ${owner.name}` : ''}\nDMD: ${newCard.dmd || '—'} | SEI: ${newCard.sei || 'Pendente'}`
        );
        toast(isBacklog ? 'Card inserido no Backlog!' : 'Demanda criada na Sprint!', 'success');
      }
      SoundFX.chime();
      saveState();
      $('#modal-card').classList.add('hidden');
      renderAll();
    });

    $('#form-gate').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!pendingTransition) return;
      const { card, targetCol, gateType } = pendingTransition;

      if (gateType === 'req_pdf') {
        const uploaded = await readPdfInput($('#gate-pdf-file'), $('#gate-pdf-link'));
        if (!uploaded) {
          SoundFX.denied();
          return toast('Selecione um arquivo PDF ou informe o link dos requisitos para continuar.', 'error');
        }
        card.reqPdf = uploaded;
        saveState();
        SoundFX.chime();
        $('#modal-gate').classList.add('hidden');
        toast(`PDF "${uploaded.name}" anexado! Agora selecione o recurso.`, 'success');
        openSmartAllocationGate(card, targetCol);
        return;
      }

      if (gateType === 'assign' && $('#gate-assignee-input')) {
        card.assigneeId = $('#gate-assignee-input').value;
        card.sprintId = state.activeSprintId;

        const curInp = $('#gate-hours-current');
        const rollInp = $('#gate-hours-rollover');
        if (curInp && rollInp) {
          const curH = Math.max(0.5, parseFloat(curInp.value) || 0);
          const rollH = Math.max(0, parseFloat(rollInp.value) || 0);
          card.planned = curH;
          card.rolloverPlanned = rollH;
        }

        const devUser = getUser(card.assigneeId);
        const rollInfo = card.rolloverPlanned > 0 ? ` + ${card.rolloverPlanned}h transbordo (próx. Sprint)` : '';
        notify(
          `👨‍💻 DEV Alocado — ${card.storyId}`,
          `Resumo: ${card.title}\nDEV: ${devUser.name} | Sprint: ${getSprint().name}\nHoras na Sprint: ${card.planned}h${rollInfo}\nDMD: ${card.dmd || '—'} | SEI: ${card.sei || 'Pendente'}`,
          card.rolloverPlanned > 0 ? 'warn' : 'info'
        );
      } else if (gateType === 'homol') {
        const note = ($('#gate-homol-note')?.value || '').trim();
        const link = ($('#gate-homol-link')?.value || '').trim();
        const files = await readMediaFiles($('#gate-homol-files'));

        if (!note && !link && !files.length) {
          SoundFX.denied();
          return toast('Envie ao menos uma foto/vídeo, preencha as observações ou informe um link de evidência.', 'error');
        }
        card.homolEvidence = {
          note,
          link,
          files,
          by: `${getUser().name} (${getUser().role})`,
          date: formatNowBr()
        };
      } else if (gateType === 'gmud' && $('#gate-gmud-input')) {
        card.gmud = $('#gate-gmud-input').value.trim();
      } else if (gateType === 'block') {
        card.prevStatus = card.status;
        card.blockType = $('#gate-block-type').value;
        card.blockReason = $('#gate-block-reason').value.trim();
      } else if (gateType === 'cancel') {
        card.blockReason = $('#gate-cancel-reason').value.trim();
      }

      completeMove(card, targetCol);
      $('#modal-gate').classList.add('hidden');
      pendingTransition = null;
    });

    $('#btn-save-workflow').addEventListener('click', saveWorkflowFromUI);
    $('#btn-reset-workflow').addEventListener('click', () => {
      if (!isPM()) return toast('Apenas o PM pode alterar o workflow.', 'error');
      state.workflow = structuredClone(DEFAULT_WORKFLOW);
      state.config.pmBypassSequence = false;
      saveState();
      SoundFX.chime();
      renderAll();
      toast('Workflow restaurado para o Padrão Oficial SPM (PDF)!', 'success');
    });

    $('#btn-create-sprint').addEventListener('click', () => {
      if (!isPM()) return toast('Apenas o PM pode criar Sprints.', 'error');
      const num = state.sprints.length + 15;
      const name = prompt('Nome da nova Sprint:', `Sprint ${num}`);
      if (!name) return;
      const startDate = prompt('Data inicial (AAAA-MM-DD):', '2026-11-30');
      if (!startDate) return;
      const endDate = prompt('Data final (AAAA-MM-DD):', '2026-12-11');
      if (!endDate) return;
      const hrsStr = prompt(`Capacidade base por recurso na ${name} (em horas — ex: 80, 72, 60):`, '72');
      const baseH = Math.max(8, parseFloat(hrsStr) || 80);
      const id = 'sp_' + Date.now();
      state.sprints.push({
        id, name, startDate, endDate,
        workDays: +(baseH / 8).toFixed(2), baseHours: baseH, status: 'rascunho', bh: {}
      });
      state.activeSprintId = id;
      saveState();
      SoundFX.chime();
      renderAll();
      checkSprintClosingAlert(false);
      toast(`${name} criada (${formatDateBr(startDate)} a ${formatDateBr(endDate)} • ${baseH}h)!`, 'success');
    });

    $('#btn-toggle-sprint-lock').addEventListener('click', () => {
      if (!isPM()) return toast('Apenas o PM pode liberar ou travar Sprints.', 'error');
      const sp = getSprint();
      if (sp.status === 'encerrada') return toast('Sprint já encerrada.', 'warn');
      sp.status = sp.status === 'liberada' ? 'rascunho' : 'liberada';
      saveState();
      SoundFX.drop();
      renderAll();
      toast(`Sprint agora está: ${sp.status.toUpperCase()}`, 'success');
    });

    $('#btn-close-sprint').addEventListener('click', openRolloverModal);
    $('#btn-confirm-rollover').addEventListener('click', executeRollover);

    $('#btn-open-whatif').addEventListener('click', openWhatIfModal);
    $('#whatif-card-select').addEventListener('change', updateWhatIfPreview);
    $('#whatif-target-select').addEventListener('change', updateWhatIfPreview);
    $('#btn-apply-whatif').addEventListener('click', applyWhatIf);

    $('#btn-export-csv').addEventListener('click', exportCSV);
    $('#btn-export-summary').addEventListener('click', copyExecutiveSummary);

    $('#config-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isPM()) {
        SoundFX.denied();
        return toast('Apenas o perfil PM (GP) pode alterar as configurações.', 'error');
      }
      state.config = {
        ...state.config,
        teamsUrl: $('#cfg-teams-url').value.trim(),
        teamsEnabled: $('#cfg-teams-enabled').checked,
        emailService: $('#cfg-email-service').value.trim(),
        emailTemplate: $('#cfg-email-template').value.trim(),
        emailKey: $('#cfg-email-key').value.trim(),
        emailEnabled: $('#cfg-email-enabled').checked,
        firebaseJson: $('#cfg-firebase-json').value.trim(),
        wipLimit: parseInt($('#cfg-wip-limit').value) || 2
      };
      saveState();
      SoundFX.chime();
      renderAll();
      toast('Configurações salvas!', 'success');
    });

    $('#btn-clear-notifs').addEventListener('click', () => {
      if (!isPM()) return;
      state.notifications = [];
      saveState();
      renderNotifications();
    });
  }

  function renderAll() {
    renderHeaderAndUser();
    renderBoard();
    renderBacklogTab();
    renderTimesheet();
    renderCapacity();
    renderDashboard();
    renderConfig();
    renderWorkflowBuilder();
    renderNotifications();
  }

  function renderHeaderAndUser() {
    const user = getUser();
    const sp = getSprint();
    const baseH = getSprintBaseHours(sp);
    const daysLeft = getDaysUntilEnd(sp.endDate);

    if ($('#active-user-name')) $('#active-user-name').textContent = user.name;
    $('#active-role-badge').textContent = user.role === 'PM' ? 'PERFIL: PM (ACESSO TOTAL)' : `PERFIL: ${user.role}`;

    $$('[data-roles]').forEach(el => {
      const allowed = el.dataset.roles.split(',');
      el.classList.toggle('hidden', !hasAnyRole(allowed));
    });

    const activeBtn = $('.nav-item.active');
    if (activeBtn && activeBtn.classList.contains('hidden')) {
      switchToTab('board');
    }

    if ($('#config-locked-banner')) {
      $('#config-locked-banner').classList.toggle('hidden', isPM());
    }

    const headerActions = $('#tab-integrations .section-header');
    if (headerActions && !$('#btn-reset-prod-data')) {
      const btnWrap = document.createElement('div');
      btnWrap.className = 'action-buttons';
      btnWrap.dataset.roles = 'PM';
      btnWrap.innerHTML = `<button type="button" id="btn-reset-prod-data" class="btn-danger">🧹 Limpar Dados de Teste p/ Sprint Real</button>`;
      headerActions.appendChild(btnWrap);
      btnWrap.querySelector('#btn-reset-prod-data').addEventListener('click', resetDemoDataForProduction);
    }
    if ($('#btn-reset-prod-data')) {
      $('#btn-reset-prod-data').parentElement.classList.toggle('hidden', !isPM());
    }

    $('#sprint-selector').innerHTML = state.sprints
      .map(s => `<option value="${s.id}" ${s.id === sp.id ? 'selected' : ''}>${s.name} (${getSprintBaseHours(s)}h)</option>`).join('');

    const badge = $('#sprint-status-badge');
    badge.textContent = sp.status.toUpperCase();
    badge.className = `sprint-lock-badge ${sp.status}`;

    let prazoTxt = '';
    if (sp.status !== 'encerrada' && daysLeft !== null) {
      if (daysLeft === 1) prazoTxt = ' • ⏳ Fecha amanhã (1d)';
      else if (daysLeft === 0) prazoTxt = ' • 🚨 Fecha hoje!';
      else if (daysLeft < 0) prazoTxt = ` • ⚠️ Vencida há ${Math.abs(daysLeft)}d`;
      else prazoTxt = ` • ${daysLeft}d p/ fechar`;
    }

    $('#sprint-dates-label').textContent = `${formatDateBr(sp.startDate)} a ${formatDateBr(sp.endDate)} • Base: ${baseH}h${prazoTxt}`;
    $('#wip-limit-display').textContent = state.config.wipLimit;

    const filterAss = $('#filter-assignee');
    const currentFilter = filterAss.value || 'ALL';
    filterAss.innerHTML = `<option value="ALL">Todos os Recursos</option>` +
      getTechUsers().map(u => `<option value="${u.id}" ${u.id === currentFilter ? 'selected' : ''}>${u.name}</option>`).join('');

    $('#card-assignee').innerHTML = `<option value="UNASSIGNED">A definir (Alocar em Pronto p/ Dev)</option>` +
      getTechUsers().map(u => `<option value="${u.id}">${u.name} (${u.role})</option>`).join('');
  }

  function openDossierModal(cardId) {
    const card = state.cards.find(c => c.id === cardId);
    if (!card) return;

    const owner = AUTH_USERS.find(u => u.id === card.assigneeId);
    const estOriginal = card.originalPlanned || (card.planned + (card.rolloverPlanned || 0));
    const diff = +(estOriginal - card.executed).toFixed(1);
    const logs = (card.workLogs || []).slice().sort((a, b) => a.date.localeCompare(b.date));
    const history = card.statusHistory || [];

    $('#dossier-title').textContent = `🔍 Dossiê — ${card.storyId} (${getCol(card.status)?.label || card.status})`;

    const pdfBlock = card.reqPdf
      ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
           <div>
             <strong class="neon-emerald">📄 ${card.reqPdf.name}</strong>
             <div class="hint">Origem: ${card.reqPdf.source} • Por: ${card.reqPdf.uploadedBy} em ${card.reqPdf.uploadedAt}</div>
           </div>
           <div style="display:flex;gap:8px;">
             <button type="button" id="dossier-open-pdf" class="btn-primary" style="padding:7px 12px;">👁 Visualizar PDF</button>
             <button type="button" id="dossier-download-pdf" class="btn-secondary" style="padding:7px 12px;">⬇ Baixar</button>
           </div>
         </div>`
      : `<span class="neon-amber">⚠️ PDF de Requisitos ainda não anexado. Obrigatório antes de "Pronto p/ Dev".</span>`;

    const attachPdfBlock = canEditPdf()
      ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
           <div class="hint" style="margin-bottom:6px;">Anexar ou atualizar PDF de Requisitos (${getUser().role}):</div>
           <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;">
             <input type="file" id="dossier-pdf-file" accept=".pdf" class="input-dark" style="font-size:11px;padding:6px;" />
             <input type="url" id="dossier-pdf-link" class="input-dark" placeholder="Ou cole link do PDF" />
             <button type="button" id="dossier-save-pdf" class="btn-primary">Anexar PDF</button>
           </div>
         </div>`
      : '';

    let homolHtml = '<p class="hint">Nenhuma evidência de homologação registrada ainda.</p>';
    if (card.homolEvidence) {
      if (typeof card.homolEvidence === 'string') {
        homolHtml = `<div>${card.homolEvidence}</div>`;
      } else {
        const ev = card.homolEvidence;
        const filesHtml = (ev.files || []).length
          ? `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;">
              ${ev.files.map(f => {
                if (f.type.startsWith('image/') && f.dataUrl) {
                  return `<a href="${f.dataUrl}" download="${f.name}" target="_blank" style="text-decoration:none;">
                    <img src="${f.dataUrl}" alt="${f.name}" style="width:110px;height:75px;object-fit:cover;border-radius:6px;border:1px solid var(--cyan);" />
                    <div class="hint" style="max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">📷 ${f.name}</div>
                  </a>`;
                }
                if (f.type.startsWith('video/') && f.dataUrl) {
                  return `<div>
                    <video src="${f.dataUrl}" controls style="width:160px;height:95px;border-radius:6px;border:1px solid var(--purple);"></video>
                    <div class="hint" style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🎬 ${f.name}</div>
                  </div>`;
                }
                return `<span class="badge badge-gmud">📎 ${f.name} (${f.sizeKb}KB)</span>`;
              }).join('')}
            </div>`
          : '';
        homolHtml = `
          <div>
            ${ev.note ? `<div style="margin-bottom:6px;"><strong>Observações:</strong> ${ev.note}</div>` : ''}
            ${ev.link ? `<div style="margin-bottom:6px;"><a href="${ev.link}" target="_blank" class="neon-cyan">🔗 Abrir link da evidência</a></div>` : ''}
            <div class="hint">Registrado por ${ev.by || '—'} em ${ev.date || '—'}</div>
            ${filesHtml}
          </div>
        `;
      }
    }

    $('#dossier-body').innerHTML = `
      <div style="margin-bottom:14px;">
        <strong style="font-size:16px;">${card.title}</strong>
        <div class="hint">DMD: ${card.dmd || '—'} | SEI: ${card.sei || 'Pendente'} | GMUD: ${card.gmud || '—'} | Recurso: ${owner ? owner.name : 'A definir'}</div>
      </div>

      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card glass" style="padding:12px;">
          <span>INÍCIO DO DEV</span>
          <strong style="font-size:16px;" class="neon-cyan">${card.startedAt || 'Não iniciada'}</strong>
          <small>Criada em ${new Date(card.createdAt).toLocaleDateString('pt-BR')}</small>
        </div>
        <div class="kpi-card glass" style="padding:12px;">
          <span>ENTREGA (CONCLUÍDO)</span>
          <strong style="font-size:16px;" class="${card.completedAt ? 'neon-emerald' : 'neon-amber'}">${card.completedAt || 'Em andamento'}</strong>
          <small>Status: ${getCol(card.status)?.label || card.status}</small>
        </div>
        <div class="kpi-card glass" style="padding:12px;">
          <span>ESTIMADO ORIGINAL</span>
          <strong style="font-size:22px;">${estOriginal}h</strong>
          <small>${card.sp || 0} SP ${card.rolloverPlanned > 0 ? `(Transb: ${card.rolloverPlanned}h)` : ''}</small>
        </div>
        <div class="kpi-card glass" style="padding:12px;">
          <span>EXECUTADO TOTAL</span>
          <strong style="font-size:22px;" class="${diff < 0 ? 'neon-pink' : 'neon-purple'}">${card.executed}h</strong>
          <small>${diff >= 0 ? `Saldo: ${diff}h` : `Estouro: +${Math.abs(diff)}h`}</small>
        </div>
      </div>

      <div class="panel-box glass" style="margin-bottom:14px;padding:14px;">
        <h3 style="margin-bottom:8px;">📄 Documento de Requisitos (PDF)</h3>
        ${pdfBlock}
        ${attachPdfBlock}
      </div>

      <div class="panel-box glass" style="margin-bottom:14px;padding:14px;">
        <h3 style="margin-bottom:8px;">📸 Evidências de Homologação (Fotos, Vídeos & Notas)</h3>
        ${homolHtml}
      </div>

      <div class="panel-box glass" style="margin-bottom:14px;padding:14px;">
        <h3 style="margin-bottom:8px;">⏱ Extrato Diário de Horas & Detalhamento (${logs.length} registros)</h3>
        ${logs.length ? `
          <table class="data-table">
            <thead>
              <tr><th>Data</th><th>Sprint</th><th>Profissional</th><th>Horas</th><th>O que foi feito no dia</th></tr>
            </thead>
            <tbody>
              ${logs.map(l => `<tr>
                <td><strong>${formatDateBr(l.date)}</strong></td>
                <td>${l.sprintName}</td>
                <td>${l.userName}</td>
                <td class="neon-cyan"><strong>${l.hours}h</strong></td>
                <td>${l.detail || '<span class="hint">Sem detalhamento</span>'}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        ` : '<p class="hint">Nenhuma hora apontada nesta demanda ainda.</p>'}
      </div>

      <div class="panel-box glass" style="padding:14px;">
        <h3 style="margin-bottom:8px;">🔀 Linha do Tempo de Movimentações</h3>
        ${history.length ? history.map(h => `<div class="notif-item"><strong>[${h.date}]</strong> ${h.from} ➜ <strong>${h.to}</strong> <span class="hint">por ${h.by}</span></div>`).join('') : '<p class="hint">Sem movimentações registradas.</p>'}
      </div>
    `;

    const openBtn = $('#dossier-open-pdf');
    if (openBtn) openBtn.addEventListener('click', () => openPdfViewer(card.reqPdf));

    const dlBtn = $('#dossier-download-pdf');
    if (dlBtn) dlBtn.addEventListener('click', () => downloadPdf(card.reqPdf));

    const savePdfBtn = $('#dossier-save-pdf');
    if (savePdfBtn) {
      savePdfBtn.addEventListener('click', async () => {
        const uploaded = await readPdfInput($('#dossier-pdf-file'), $('#dossier-pdf-link'));
        if (!uploaded) return toast('Selecione um arquivo PDF ou informe um link.', 'warn');
        card.reqPdf = uploaded;
        saveState();
        SoundFX.chime();
        toast(`PDF "${uploaded.name}" anexado à demanda ${card.storyId}!`, 'success');
        renderAll();
        openDossierModal(card.id);
      });
    }

    $('#modal-dossier').classList.remove('hidden');
  }

  function renderWorkflowBuilder() {
    const diagramEl = $('#wf-visual-diagram');
    const listEl = $('#wf-builder-list');
    if (!diagramEl || !listEl) return;

    const wf = getWorkflow();
    if ($('#cfg-pm-bypass')) $('#cfg-pm-bypass').checked = !!state.config.pmBypassSequence;

    const mainFlow = wf.filter(c => !['bloqueado', 'cancelado'].includes(c.id));
    const excFlow = wf.filter(c => ['bloqueado', 'cancelado'].includes(c.id));

    diagramEl.innerHTML = mainFlow.map((col, idx) => {
      const gateLbl = col.gate !== 'none' ? GATE_OPTIONS.find(g => g.id === col.gate)?.label : '';
      return `
        <div class="wf-node">
          <div class="wf-node-title">${col.label}</div>
          <div class="wf-node-roles">${formatOwnerLabel(col.roles)}</div>
          ${gateLbl ? `<div class="wf-node-gate">🔒 ${gateLbl}</div>` : ''}
        </div>
        ${idx < mainFlow.length - 1 ? '<span class="wf-arrow">➜</span>' : ''}
      `;
    }).join('') + '<span class="wf-arrow" style="opacity:0.4">|</span>' +
    excFlow.map(col => `
      <div class="wf-node exception">
        <div class="wf-node-title">${col.label}</div>
        <div class="wf-node-roles">${formatOwnerLabel(col.roles)}</div>
        <div class="wf-node-gate">🔒 ${GATE_OPTIONS.find(g => g.id === col.gate)?.label || ''}</div>
      </div>
    `).join('');

    listEl.innerHTML = '';
    wf.forEach(col => {
      const isBacklog = col.id === 'backlog';
      const isAny = col.from.includes('ANY');

      const row = document.createElement('div');
      row.className = 'wf-row';
      row.dataset.colId = col.id;

      const roleChips = `
        <label class="wf-chip pm-locked" title="PM sempre tem acesso total">PM ✓</label>
        ${EXTRA_ROLES.map(r => {
          const checked = col.roles.includes(r);
          return `<label class="wf-chip ${checked ? 'active' : ''}">
            <input type="checkbox" class="wf-role-cb" value="${r}" ${checked ? 'checked' : ''} /> ${r}
          </label>`;
        }).join('')}
      `;

      const originChips = isBacklog
        ? '<span class="hint">Coluna inicial (entrada via Planning Poker ou Manual)</span>'
        : `
          <label class="wf-chip ${isAny ? 'active' : ''}">
            <input type="checkbox" class="wf-from-any" value="ANY" ${isAny ? 'checked' : ''} /> Qualquer status
          </label>
          ${wf.filter(o => o.id !== col.id && !['concluido', 'cancelado'].includes(o.id)).map(o => {
            const checked = !isAny && col.from.includes(o.id);
            return `<label class="wf-chip ${checked ? 'active' : ''}" style="${isAny ? 'opacity:0.35' : ''}">
              <input type="checkbox" class="wf-from-cb" value="${o.id}" ${checked ? 'checked' : ''} ${isAny ? 'disabled' : ''} /> ${o.label}
            </label>`;
          }).join('')}
        `;

      const gateSelect = `
        <select class="input-dark wf-gate-select" style="width:100%;font-size:12px;">
          ${GATE_OPTIONS.map(g => `<option value="${g.id}" ${g.id === col.gate ? 'selected' : ''}>${g.label}</option>`).join('')}
        </select>
      `;

      row.innerHTML = `
        <div>
          <div class="wf-row-title">${col.label}</div>
          <span class="hint">ID: ${col.id}</span>
        </div>
        <div>
          <div class="hint" style="margin-bottom:5px;">Quem pode mover p/ cá:</div>
          <div class="wf-chip-group">${roleChips}</div>
        </div>
        <div>
          <div class="hint" style="margin-bottom:5px;">Pode vir de:</div>
          <div class="wf-chip-group">${originChips}</div>
        </div>
        <div>
          <div class="hint" style="margin-bottom:5px;">Trava / Portão:</div>
          ${gateSelect}
        </div>
      `;

      row.querySelectorAll('.wf-role-cb, .wf-from-cb').forEach(cb => {
        cb.addEventListener('change', () => {
          cb.closest('.wf-chip').classList.toggle('active', cb.checked);
        });
      });

      const anyCb = row.querySelector('.wf-from-any');
      if (anyCb) {
        anyCb.addEventListener('change', () => {
          anyCb.closest('.wf-chip').classList.toggle('active', anyCb.checked);
          row.querySelectorAll('.wf-from-cb').forEach(cb => {
            cb.disabled = anyCb.checked;
            if (anyCb.checked) {
              cb.checked = false;
              cb.closest('.wf-chip').classList.remove('active');
              cb.closest('.wf-chip').style.opacity = '0.35';
            } else {
              cb.closest('.wf-chip').style.opacity = '1';
            }
          });
        });
      }

      listEl.appendChild(row);
    });
  }

  function saveWorkflowFromUI() {
    if (!isPM()) {
      SoundFX.denied();
      return toast('Apenas o perfil PM (GP) pode salvar alterações no Workflow.', 'error');
    }

    const updated = [];
    $$('#wf-builder-list .wf-row').forEach(row => {
      const colId = row.dataset.colId;
      const orig = getCol(colId);
      const selectedRoles = ['PM'];
      row.querySelectorAll('.wf-role-cb:checked').forEach(cb => selectedRoles.push(cb.value));

      let fromList = [];
      const anyCb = row.querySelector('.wf-from-any');
      if (anyCb && anyCb.checked) {
        fromList = ['ANY'];
      } else {
        row.querySelectorAll('.wf-from-cb:checked').forEach(cb => fromList.push(cb.value));
      }

      const gate = row.querySelector('.wf-gate-select').value;
      updated.push({ ...orig, roles: selectedRoles, from: fromList, gate });
    });

    state.workflow = updated;
    state.config.pmBypassSequence = $('#cfg-pm-bypass').checked;
    saveState();
    SoundFX.chime();
    renderAll();
    toast('Workflow atualizado e aplicado no Board em tempo real!', 'success');
  }

  function renderBacklogTab() {
    const countEl = $('#nav-backlog-count');
    const listEl = $('#backlog-list');
    if (!countEl || !listEl) return;

    const items = getBacklogCards();
    countEl.textContent = items.length;

    if (!items.length) {
      listEl.innerHTML = '<p class="hint">Nenhuma demanda pendente no Backlog. Você pode inserir um card manualmente ou aguardar novas estimativas do Planning Poker.</p>';
      return;
    }

    listEl.innerHTML = '';
    items.forEach(item => {
      const row = document.createElement('div');
      row.className = 'ts-row glass';
      row.innerHTML = `
        <div>
          <strong class="neon-cyan">${item.storyId}</strong> — ${item.title}
          <div class="hint">Origem: ${item.source || 'Manual'} | ${item.sp} SP (${item.planned}h) | DMD: ${item.dmd || '—'}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="badge ${item.reqPdf ? 'badge-gmud' : 'badge-crit'}">${item.reqPdf ? '📄 PDF OK' : '⚠️ Sem PDF'}</span>
          <span class="badge ${item.sei ? 'badge-gmud' : 'badge-sei-miss'}">${item.sei ? 'SEI OK' : 'Pendente SEI'}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn-secondary bk-dossier" style="padding:7px 10px;">🔍 Dossiê</button>
          ${isPM() ? '<button type="button" class="btn-danger bk-delete" style="padding:7px 10px;">🗑 Excluir</button>' : ''}
        </div>
        <button type="button" class="btn-primary bk-alloc">Mover p/ A Fazer</button>
      `;

      row.querySelector('.bk-dossier').addEventListener('click', () => openDossierModal(item.id));

      const delBtn = row.querySelector('.bk-delete');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          if (!isPM()) {
            SoundFX.denied();
            return toast('Apenas o GP (PM) pode excluir demandas do Backlog.', 'error');
          }
          const ok = confirm(`Excluir a demanda ${item.storyId} ("${item.title}") do Backlog?`);
          if (!ok) return;

          state.cards = state.cards.filter(c => c.id !== item.id);
          saveState();
          SoundFX.drop();
          notify('Demanda Removida do Backlog', `${item.storyId} — ${item.title} removida do Backlog por ${getUser().name} (GP).`, 'warn');
          toast(`${item.storyId} excluída do Backlog.`, 'success');
          renderAll();
        });
      }

      row.querySelector('.bk-alloc').addEventListener('click', () => {
        const afazerCol = getCol('afazer');
        if (!isPM() && !hasAnyRole(afazerCol.roles)) {
          SoundFX.denied();
          return toast(`Regra do Workflow: Apenas [${formatOwnerLabel(afazerCol.roles)}] pode mover do Backlog para A Fazer.`, 'error');
        }
        item.sprintId = state.activeSprintId;
        completeMove(item, 'afazer');
      });

      listEl.appendChild(row);
    });
  }

  function renderBoard() {
    const board = $('#kanban-board');
    const assigneeFilter = $('#filter-assignee').value;
    const riskFilter = $('#filter-risk').value;

    const backlogCards = getBacklogCards();
    const sprintCards = getSprintCards();
    let allVisible = [...backlogCards, ...sprintCards];

    $('#nav-board-count').textContent = sprintCards.length;

    if (assigneeFilter !== 'ALL') {
      allVisible = allVisible.filter(c => c.status === 'backlog' || c.assigneeId === assigneeFilter);
    }
    if (riskFilter === 'CRITICAL') allVisible = allVisible.filter(c => (c.executed / c.planned) >= 0.75 && !['concluido', 'backlog'].includes(c.status));
    if (riskFilter === 'PENDING_PDF') allVisible = allVisible.filter(c => !c.reqPdf);
    if (riskFilter === 'PENDING_SEI') allVisible = allVisible.filter(c => !c.sei);
    if (riskFilter === 'EXT_BLOCK') allVisible = allVisible.filter(c => c.status === 'bloqueado' && c.blockType === 'EXTERNO');

    board.innerHTML = '';
    getWorkflow().forEach(col => {
      const colCards = allVisible.filter(c => c.status === col.id);
      const colEl = document.createElement('div');
      colEl.className = 'kanban-col';
      colEl.dataset.col = col.id;
      const showAddBacklog = col.id === 'backlog' && canEditPdf();

      colEl.innerHTML = `
        <div class="col-header">
          <div>
            <div class="col-title">${col.label}</div>
            <span class="col-owner">Resp: ${formatOwnerLabel(col.roles)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            ${showAddBacklog ? '<button class="btn-secondary btn-add-bk" style="padding:3px 8px;font-size:11px;">+ Card</button>' : ''}
            <span class="col-count">${colCards.length}</span>
          </div>
        </div>
      `;

      if (showAddBacklog) {
        colEl.querySelector('.btn-add-bk').addEventListener('click', () => openCardModal(null, 'backlog'));
      }

      colEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        colEl.classList.add('drag-over');
      });
      colEl.addEventListener('dragleave', () => colEl.classList.remove('drag-over'));
      colEl.addEventListener('drop', (e) => {
        e.preventDefault();
        colEl.classList.remove('drag-over');
        const cardId = e.dataTransfer.getData('text/plain') || draggedCardId;
        if (cardId) attemptMoveCard(cardId, col.id);
      });

      colCards.forEach(card => {
        const pct = Math.min(100, Math.round((card.executed / Math.max(0.5, card.planned)) * 100));
        const ageDays = Math.max(1, Math.floor((Date.now() - card.createdAt) / 86400000));
        const owner = AUTH_USERS.find(u => u.id === card.assigneeId);
        const isCrit = pct >= 90 && ['afazer', 'pronto_dev', 'em_dev'].includes(card.status);
        const fillClass = pct >= 90 ? 'danger' : pct >= 75 ? 'warn' : '';
        const prevColLabel = card.prevStatus ? getCol(card.prevStatus)?.label : '';

        const cardEl = document.createElement('div');
        cardEl.className = `kanban-card ${isCrit ? 'pulse-critical' : ''}`;
        cardEl.draggable = true;
        cardEl.dataset.id = card.id;
        cardEl.innerHTML = `
          <div class="card-top">
            <span class="card-id">${card.storyId}</span>
            <div style="display:flex;gap:4px;align-items:center;">
              <button class="btn-dossier-card" title="Abrir Dossiê, Datas, Horas e Evidências" style="background:rgba(0,243,255,0.12);border:1px solid rgba(0,243,255,0.3);color:var(--cyan);border-radius:4px;padding:1px 6px;font-size:10px;cursor:pointer;">🔍 Dossiê</button>
              <span class="card-age">${ageDays}d</span>
            </div>
          </div>
          <div class="card-title">${card.title}</div>
          <div class="card-badges">
            ${card.source === 'Planning Poker' ? '<span class="badge badge-ext-block">🃏 Poker</span>' : ''}
            ${card.reqPdf ? '<span class="badge badge-gmud">📄 PDF OK</span>' : '<span class="badge badge-crit">⚠️ Sem PDF</span>'}
            ${card.homolEvidence ? '<span class="badge badge-gmud">📸 Evidência OK</span>' : ''}
            ${card.rolloverPlanned > 0 ? `<span class="badge badge-sei-miss">↪ Transb: ${card.rolloverPlanned}h</span>` : ''}
            ${!card.sei ? '<span class="badge badge-sei-miss">Pendente SEI</span>' : ''}
            ${card.gmud ? `<span class="badge badge-gmud">${card.gmud}</span>` : ''}
            ${card.status === 'bloqueado' ? `<span class="badge badge-ext-block">Bloq. ${card.blockType || ''} (Volta: ${prevColLabel || '—'})</span>` : ''}
            ${isCrit ? '<span class="badge badge-crit">Seara Crítica</span>' : ''}
          </div>
          <div class="progress-wrap"><div class="progress-fill ${fillClass}" style="width:${pct}%"></div></div>
          <div class="card-footer">
            <span>${owner ? owner.name.split(' ')[0] : 'A definir'}</span>
            <strong>${card.executed}h / ${card.planned}h (${pct}%)</strong>
          </div>
          <div class="card-move-bar">
            <select class="card-move-select" title="Mover card para outra coluna">
              ${getWorkflow().map(c => `<option value="${c.id}" ${c.id === card.status ? 'selected' : ''}>➜ ${c.label}</option>`).join('')}
            </select>
          </div>
        `;

        cardEl.addEventListener('dragstart', (e) => {
          draggedCardId = card.id;
          cardEl.classList.add('dragging');
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', card.id);
        });
        cardEl.addEventListener('dragend', () => {
          draggedCardId = null;
          cardEl.classList.remove('dragging');
        });
        cardEl.addEventListener('dblclick', () => {
          if (hasAnyRole(['PM', 'LT', 'REQ'])) openCardModal(card);
        });

        const dossierBtn = cardEl.querySelector('.btn-dossier-card');
        dossierBtn.addEventListener('mousedown', (e) => e.stopPropagation());
        dossierBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openDossierModal(card.id);
        });

        const moveSelect = cardEl.querySelector('.card-move-select');
        moveSelect.addEventListener('mousedown', (e) => e.stopPropagation());
        moveSelect.addEventListener('click', (e) => e.stopPropagation());
        moveSelect.addEventListener('change', (e) => {
          const targetCol = e.target.value;
          e.target.value = card.status;
          attemptMoveCard(card.id, targetCol);
        });

        colEl.appendChild(cardEl);
      });
      board.appendChild(colEl);
    });
  }

  function denyMove(cardId, msg, type = 'error') {
    SoundFX.denied();
    const cardEl = document.querySelector(`.kanban-card[data-id="${cardId}"]`);
    if (cardEl) {
      cardEl.classList.add('shake');
      setTimeout(() => cardEl.classList.remove('shake'), 450);
    }
    toast(msg, type);
  }

  function openReqPdfGate(card, targetColId) {
    if (!canEditPdf()) {
      return denyMove(
        card.id,
        'Trava de Requisitos: Esta demanda ainda não tem o PDF de requisitos. Peça ao Analista de Requisitos / QA ou PM para anexar o PDF.',
        'error'
      );
    }
    pendingTransition = { card, targetCol: targetColId, gateType: 'req_pdf' };
    $('#gate-title').textContent = `📄 PDF de Requisitos Obrigatório — ${card.storyId}`;
    $('#gate-desc').textContent = 'Demandas criadas manualmente exigem o PDF de requisitos anexado antes de irem para Pronto p/ Dev.';
    $('#gate-fields').innerHTML = `
      <div class="form-group">
        <label>Enviar arquivo PDF do computador:</label>
        <input type="file" id="gate-pdf-file" accept=".pdf" class="input-dark" />
      </div>
      <div class="form-group">
        <label>Ou colar link do PDF (SharePoint / Google Drive):</label>
        <input type="url" id="gate-pdf-link" class="input-dark" placeholder="https://..." />
      </div>
    `;
    $('#modal-gate').classList.remove('hidden');
  }

  function openSmartAllocationGate(card, targetColId) {
    pendingTransition = { card, targetCol: targetColId, gateType: 'assign' };
    const sp = getSprint();
    const techs = getTechUsers();
    const totalNeeded = +(parseFloat(card.planned) + (parseFloat(card.rolloverPlanned) || 0)).toFixed(1);

    $('#gate-title').textContent = `⚡ Alocação Inteligente — ${card.storyId} (${totalNeeded}h)`;
    $('#gate-desc').textContent = `PDF de Requisitos OK (${card.reqPdf?.name || 'Validado'}). Selecione o recurso para assumir esta demanda na ${sp.name}.`;

    const optionsHtml = techs.map(u => {
      const stats = getUserCapacityStats(u.id, sp.id, card.id);
      const fits = stats.available >= totalNeeded;
      const icon = fits ? '🟢' : '🟠';
      return `<option value="${u.id}" ${u.id === card.assigneeId ? 'selected' : ''}>
        ${icon} ${u.name} (${u.role}) — Disponível: ${stats.available}h de ${stats.capNet}h
      </option>`;
    }).join('');

    $('#gate-fields').innerHTML = `
      <div class="form-group">
        <label>Recurso Responsável *</label>
        <select id="gate-assignee-input" class="input-dark">${optionsHtml}</select>
      </div>
      <div id="gate-cap-feedback" class="whatif-impact" style="margin-top:8px;"></div>
    `;

    const sel = $('#gate-assignee-input');
    const feedback = $('#gate-cap-feedback');

    function updateFeedback() {
      const uid = sel.value;
      const u = getUser(uid);
      const stats = getUserCapacityStats(uid, sp.id, card.id);
      const avail = Math.max(0, stats.available);

      if (stats.available >= totalNeeded) {
        const remainingAfter = +(stats.available - totalNeeded).toFixed(1);
        feedback.style.borderColor = 'rgba(0, 255, 157, 0.45)';
        feedback.style.background = 'rgba(0, 255, 157, 0.08)';
        feedback.innerHTML = `
          <strong class="neon-emerald">✅ Capacidade Suficiente!</strong><br/>
          <strong>${u.name}</strong> tem <strong>${stats.available}h livres</strong> na ${sp.name}.<br/>
          Após assumir ${totalNeeded}h desta demanda, ainda restarão <strong>${remainingAfter}h</strong> de saldo.
          <input type="hidden" id="gate-hours-current" value="${totalNeeded}" />
          <input type="hidden" id="gate-hours-rollover" value="0" />
        `;
      } else {
        const suggestedCur = avail > 0 ? avail : Math.min(4, totalNeeded);
        const suggestedRoll = Math.max(0, +(totalNeeded - suggestedCur).toFixed(1));
        feedback.style.borderColor = 'rgba(255, 184, 0, 0.55)';
        feedback.style.background = 'rgba(255, 184, 0, 0.1)';
        feedback.innerHTML = `
          <strong class="neon-amber">⚠️ Divergência de Capacidade — Transbordo Necessário</strong><br/>
          Esta demanda precisa de <strong>${totalNeeded}h</strong>, mas <strong>${u.name}</strong> possui apenas <strong>${stats.available}h livres</strong> na ${sp.name}.<br/>
          <span class="hint">Se desejar assumir mesmo assim, informe a divisão entre esta Sprint e o transbordo:</span>
          <div class="grid-2" style="margin-top:10px;">
            <div class="form-group">
              <label>Horas nesta Sprint (${sp.name}) *</label>
              <input type="number" step="0.5" min="0.5" max="${totalNeeded}" id="gate-hours-current" class="input-dark" value="${suggestedCur}" required />
            </div>
            <div class="form-group">
              <label>Horas de Transbordo (Próx. Sprint) *</label>
              <input type="number" step="0.5" min="0" id="gate-hours-rollover" class="input-dark" value="${suggestedRoll}" required />
            </div>
          </div>
        `;

        const curInp = $('#gate-hours-current');
        const rollInp = $('#gate-hours-rollover');
        curInp.addEventListener('input', () => {
          const val = parseFloat(curInp.value) || 0;
          rollInp.value = Math.max(0, +(totalNeeded - val).toFixed(1));
        });
      }
    }

    sel.addEventListener('change', updateFeedback);
    updateFeedback();
    $('#modal-gate').classList.remove('hidden');
  }

  function attemptMoveCard(cardId, targetColId) {
    const card = state.cards.find(c => c.id === cardId);
    if (!card || card.status === targetColId) return;

    const targetCol = getCol(targetColId);
    const userIsPM = isPM();

    if (card.status === 'bloqueado') {
      if (!userIsPM) {
        return denyMove(cardId, 'Regra SPM: Apenas o PM pode desbloquear um card.');
      }
      if (!state.config.pmBypassSequence && targetColId !== 'cancelado' && card.prevStatus && targetColId !== card.prevStatus) {
        const prevLabel = getCol(card.prevStatus)?.label || card.prevStatus;
        return denyMove(cardId, `Regra SPM: Ao desbloquear, o card deve retornar exatamente para "${prevLabel}".`, 'warn');
      }
      if (targetColId !== 'cancelado') {
        card.blockType = '';
        card.blockReason = '';
        card.prevStatus = '';
        return completeMove(card, targetColId);
      }
    }

    if (['concluido', 'cancelado'].includes(card.status) && !(userIsPM && state.config.pmBypassSequence)) {
      return denyMove(cardId, 'Card encerrado não pode mais ser movimentado no fluxo.', 'warn');
    }

    if (!userIsPM && !hasAnyRole(targetCol.roles)) {
      return denyMove(cardId, `Trava Workflow: Apenas [${formatOwnerLabel(targetCol.roles)}] pode mover cards para "${targetCol.label}".`);
    }

    const bypassSeq = userIsPM && state.config.pmBypassSequence;
    if (!bypassSeq && !targetCol.from.includes('ANY') && !targetCol.from.includes(card.status)) {
      const allowedLabels = targetCol.from.map(id => getCol(id)?.label).filter(Boolean).join(' ou ');
      return denyMove(cardId, `Fluxo Workflow: Para ir para "${targetCol.label}", o card precisa vir de "${allowedLabels || 'nenhuma origem configurada'}".`, 'warn');
    }

    if (targetColId === 'em_dev' && !bypassSeq) {
      const currentWip = getSprintCards().filter(c => c.status === 'em_dev' && c.assigneeId === card.assigneeId).length;
      if (currentWip >= state.config.wipLimit) {
        return denyMove(cardId, `Limite de WIP atingido (${state.config.wipLimit} cards em Dev). Finalize um item antes.`, 'warn');
      }
    }

    const gate = targetCol.gate || 'none';

    if (gate === 'assign') {
      if (!card.reqPdf) {
        openReqPdfGate(card, targetColId);
        return;
      }
      openSmartAllocationGate(card, targetColId);
      return;
    }

    if (card.status === 'backlog' && targetColId !== 'backlog') {
      card.sprintId = state.activeSprintId;
    }

    if (gate === 'homol' && !card.homolEvidence) {
      pendingTransition = { card, targetCol: targetColId, gateType: 'homol' };
      $('#gate-title').textContent = `📸 Portão — Evidências de Homologação (${card.storyId})`;
      $('#gate-desc').textContent = 'Envie fotos/vídeos da validação funcional e/ou registre manualmente os detalhes do aceite do negócio.';
      $('#gate-fields').innerHTML = `
        <div class="form-group">
          <label>Upload de Fotos e Vídeos (múltiplos arquivos):</label>
          <input type="file" id="gate-homol-files" accept="image/*,video/*" multiple class="input-dark" style="width:100%;" />
          <div id="gate-homol-preview" class="hint" style="margin-top:4px;">Nenhum arquivo selecionado.</div>
        </div>
        <div class="form-group">
          <label>Registro Manual / Observações da Evidência:</label>
          <textarea id="gate-homol-note" class="input-dark" rows="3" style="width:100%;" placeholder="Ex: Validado com a área de negócio em 28/11, todos os cenários aprovados sem ressalvas..."></textarea>
        </div>
        <div class="form-group">
          <label>Link Externo das Evidências (Opcional — SharePoint / Drive / Teams):</label>
          <input type="url" id="gate-homol-link" class="input-dark" style="width:100%;" placeholder="https://..." />
        </div>
      `;
      $('#gate-homol-files').addEventListener('change', (e) => {
        const list = Array.from(e.target.files || []);
        $('#gate-homol-preview').textContent = list.length
          ? `${list.length} arquivo(s) selecionado(s): ${list.map(f => f.name).join(', ')}`
          : 'Nenhum arquivo selecionado.';
      });
      $('#modal-gate').classList.remove('hidden');
      return;
    }

    if (gate === 'gmud' && !card.gmud) {
      pendingTransition = { card, targetCol: targetColId, gateType: 'gmud' };
      $('#gate-title').textContent = 'Portão — Número da GMUD Obrigatório';
      $('#gate-desc').textContent = `Informe o número da GMUD para mover ${card.storyId} para "${targetCol.label}".`;
      $('#gate-fields').innerHTML = `<div class="form-group"><label>Número da GMUD *</label><input type="text" id="gate-gmud-input" class="input-dark" required placeholder="Ex: CRQ000000755608" /></div>`;
      $('#modal-gate').classList.remove('hidden');
      return;
    }

    if (gate === 'block') {
      pendingTransition = { card, targetCol: targetColId, gateType: 'block' };
      $('#gate-title').textContent = 'Portão — Registro de Bloqueio';
      $('#gate-desc').textContent = 'Informe a causa raiz. Ao desbloquear, o card voltará automaticamente ao status atual.';
      $('#gate-fields').innerHTML = `
        <div class="form-group"><label>Tipo de Impedimento *</label>
          <select id="gate-block-type" class="input-dark"><option value="EXTERNO">Externo / Terceiros (PH, SIM, Massa)</option><option value="INTERNO">Interno</option></select>
        </div>
        <div class="form-group"><label>Motivo / Causa Raiz *</label><input type="text" id="gate-block-reason" class="input-dark" required placeholder="Descreva o impedimento..." /></div>`;
      $('#modal-gate').classList.remove('hidden');
      return;
    }

    if (gate === 'cancel') {
      pendingTransition = { card, targetCol: targetColId, gateType: 'cancel' };
      $('#gate-title').textContent = 'Portão — Motivo do Cancelamento';
      $('#gate-desc').textContent = 'Registre a justificativa formal do cancelamento da demanda.';
      $('#gate-fields').innerHTML = `<div class="form-group"><label>Justificativa *</label><input type="text" id="gate-cancel-reason" class="input-dark" required /></div>`;
      $('#modal-gate').classList.remove('hidden');
      return;
    }

    completeMove(card, targetColId);
  }

  function completeMove(card, targetColId) {
    const oldLabel = getCol(card.status)?.label || card.status;
    const newLabel = getCol(targetColId)?.label || targetColId;
    card.status = targetColId;

    if (targetColId === 'backlog') card.sprintId = 'BACKLOG';
    else if (card.sprintId === 'BACKLOG') card.sprintId = state.activeSprintId;

    if (targetColId === 'em_dev' && !card.startedAt) {
      card.startedAt = formatNowBr();
    }
    if (targetColId === 'concluido') {
      card.completedAt = formatNowBr();
    }

    if (!card.statusHistory) card.statusHistory = [];
    card.statusHistory.push({
      date: formatNowBr(),
      from: oldLabel,
      to: newLabel,
      by: `${getUser().name} (${getUser().role})`
    });

    saveState();

    if (targetColId === 'concluido') SoundFX.celebrate();
    else SoundFX.drop();

    notify('Movimentação no Board', `${card.storyId} movido de "${oldLabel}" para "${newLabel}" por ${getUser().name} (${getUser().role}).`);
    renderAll();
  }

  function renderTimesheet() {
    const user = getUser();
    const sp = getSprint();
    const dateKey = $('#timesheet-date').value;
    const locked = sp.status !== 'liberada' && !isPM();

    $('#sprint-locked-banner').classList.toggle('hidden', !locked);
    $('#locked-state-text').textContent = sp.status.toUpperCase();

    const targetUser = (isPM() && $('#ts-pm-user-filter')?.value && $('#ts-pm-user-filter').value !== 'SELF')
      ? getUser($('#ts-pm-user-filter').value)
      : user;

    const myCards = getSprintCards().filter(c => c.assigneeId === targetUser.id);
    const bhDays = (sp.bh && sp.bh[targetUser.id]) || 0;
    const baseHours = getSprintBaseHours(sp);
    const netCap = Math.max(8, +(baseHours - (bhDays * 8)).toFixed(1));

    const spLogs = getSprintDetailedLogs(sp.id);
    const userDayLogs = spLogs.filter(l => l.userId === targetUser.id && l.date === dateKey);
    const todaySum = +userDayLogs.reduce((a, l) => a + (parseFloat(l.hours) || 0), 0).toFixed(1);

    const execCardsTotal = myCards.reduce((acc, c) => acc + c.executed, 0);
    const execRoutineTotal = getUserRoutineHours(targetUser.id, sp.id);
    const execTotal = +(execCardsTotal + execRoutineTotal).toFixed(1);

    $('#ts-today-total').textContent = `${todaySum}h / 8h`;
    $('#ts-capacity-net').textContent = `${netCap}h`;
    $('#ts-sprint-exec').textContent = `${execTotal}h`;
    $('#ts-occupation-pct').textContent = `${Math.round((execTotal / netCap) * 100)}%`;

    const list = $('#timesheet-list');
    list.innerHTML = '';

    if (isPM()) {
      const pmBar = document.createElement('div');
      pmBar.className = 'panel-box glass';
      pmBar.style.marginBottom = '10px';
      const prevSel = $('#ts-pm-user-filter')?.value || 'SELF';
      pmBar.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <strong class="neon-cyan">Visão do Apontamento:</strong>
            <span class="hint">Lançando/consultando como <strong>${targetUser.name}</strong> em <strong>${formatDateBr(dateKey)}</strong>.</span>
          </div>
          <select id="ts-pm-user-filter" class="input-dark">
            <option value="SELF" ${prevSel === 'SELF' ? 'selected' : ''}>Meu Usuário (${user.name})</option>
            ${AUTH_USERS.filter(u => u.id !== user.id).map(u => `<option value="${u.id}" ${prevSel === u.id ? 'selected' : ''}>${u.menuLabel}</option>`).join('')}
          </select>
        </div>
      `;
      pmBar.querySelector('#ts-pm-user-filter').addEventListener('change', renderTimesheet);
      list.appendChild(pmBar);
    }

    const routinePanel = document.createElement('div');
    routinePanel.className = 'panel-box glass';
    routinePanel.style.marginBottom = '10px';
    routinePanel.innerHTML = `
      <h3 style="margin-bottom:10px;">⚡ Lançar Atividade do Dia a Dia (Reuniões, Git, GMUD, Outros)</h3>
      <div class="ts-row" style="padding:0;margin-bottom:10px;">
        <select id="rt-category" class="input-dark" ${locked ? 'disabled' : ''}>
          ${ROUTINE_CATEGORIES.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
        </select>
        <input type="text" id="rt-title" class="input-dark" placeholder="Assunto (ex: Daily, PR #142, GMUD...)" ${locked ? 'disabled' : ''} />
        <input type="number" id="rt-hours" step="0.5" min="0.5" max="12" value="1" class="input-dark" ${locked ? 'disabled' : ''} />
        <button type="button" id="btn-add-routine" class="btn-primary" ${locked ? 'disabled' : ''}>+ Lançar</button>
      </div>
      <div class="form-group" style="margin-bottom:12px;">
        <input type="text" id="rt-detail" class="input-dark" style="width:100%;" placeholder="Detalhamento do que foi feito no dia (obrigatório — ex: Alinhamento de escopo, ajuste de branch e revisão de código)..." ${locked ? 'disabled' : ''} />
      </div>
    `;

    routinePanel.querySelector('#btn-add-routine').addEventListener('click', () => {
      const cat = routinePanel.querySelector('#rt-category').value;
      const rTitle = routinePanel.querySelector('#rt-title').value.trim();
      const detail = routinePanel.querySelector('#rt-detail').value.trim();
      const hours = parseFloat(routinePanel.querySelector('#rt-hours').value) || 0;

      if (hours <= 0) return toast('Informe uma quantidade de horas maior que zero.', 'warn');
      if (!detail) {
        SoundFX.denied();
        return toast('Descreva o detalhamento do que foi feito no dia.', 'error');
      }

      if (!state.detailedLogs[sp.id]) state.detailedLogs[sp.id] = [];
      state.detailedLogs[sp.id].unshift({
        id: 'dl_' + Date.now(),
        date: dateKey,
        userId: targetUser.id,
        userName: targetUser.name,
        type: 'ROTINA',
        refId: cat,
        title: rTitle || cat,
        detail,
        hours
      });

      saveState();
      SoundFX.chime();
      toast(`${hours}h lançadas em "${cat}" com detalhamento!`, 'success');
      renderAll();
    });
    list.appendChild(routinePanel);

    const cardsHeader = document.createElement('h3');
    cardsHeader.style.color = 'var(--cyan)';
    cardsHeader.style.fontSize = '15px';
    cardsHeader.style.margin = '8px 0 4px';
    cardsHeader.textContent = '📌 Lançar Horas em Demandas da Sprint (com Detalhamento Diário)';
    list.appendChild(cardsHeader);

    if (!myCards.length) {
      const empty = document.createElement('p');
      empty.className = 'hint';
      empty.textContent = `Nenhuma demanda alocada para ${targetUser.name} nesta Sprint.`;
      list.appendChild(empty);
    }

    myCards.forEach(card => {
      const alreadyOnCard = getUserCardLoggedHours(targetUser.id, card.id, sp.id);
      const row = document.createElement('div');
      row.className = 'panel-box glass';
      row.innerHTML = `
        <div class="ts-row" style="padding:0;margin-bottom:8px;">
          <div>
            <strong class="neon-cyan">${card.storyId}</strong> — ${card.title}
            <div class="hint">Executado total: ${card.executed}h / ${card.planned}h (Seu total: ${alreadyOnCard}h) | Status: ${getCol(card.status)?.label || card.status}</div>
          </div>
          <div class="progress-wrap"><div class="progress-fill ${(card.executed/card.planned)>=0.9?'danger':''}" style="width:${Math.min(100,(card.executed/card.planned)*100)}%"></div></div>
          <input type="number" step="0.5" min="0.5" max="12" value="1" class="input-dark ts-hours" ${locked ? 'disabled' : ''} />
          <button type="button" class="btn-primary ts-save" ${locked ? 'disabled' : ''}>+ Lançar</button>
        </div>
        <input type="text" class="input-dark ts-detail" style="width:100%;" placeholder="Detalhamento do que foi executado hoje nesta demanda (ex: Implementei endpoint X, validei cenário Y)..." ${locked ? 'disabled' : ''} />
      `;

      row.querySelector('.ts-save').addEventListener('click', () => {
        const hours = parseFloat(row.querySelector('.ts-hours').value) || 0;
        const detail = row.querySelector('.ts-detail').value.trim();

        if (hours <= 0) return toast('Informe uma quantidade de horas maior que zero.', 'warn');
        if (!detail) {
          SoundFX.denied();
          return toast(`Informe o detalhamento do que foi feito em ${card.storyId} no dia.`, 'error');
        }

        if (!state.detailedLogs[sp.id]) state.detailedLogs[sp.id] = [];
        state.detailedLogs[sp.id].unshift({
          id: 'dl_' + Date.now(),
          date: dateKey,
          userId: targetUser.id,
          userName: targetUser.name,
          type: 'DEMANDA',
          cardId: card.id,
          refId: card.storyId,
          title: card.title,
          detail,
          hours
        });

        card.executed = +(card.executed + hours).toFixed(2);
        if (!card.workLogs) card.workLogs = [];
        card.workLogs.push({
          date: dateKey,
          userId: targetUser.id,
          userName: targetUser.name,
          sprintName: sp.name,
          hours,
          detail
        });

        checkSearaCritica(card);
        saveState();
        SoundFX.chime();
        toast(`${hours}h lançadas em ${card.storyId} e registradas na auditoria do GP!`, 'success');
        renderAll();
      });

      list.appendChild(row);
    });

    const dayPanel = document.createElement('div');
    dayPanel.className = 'panel-box glass';
    dayPanel.style.marginTop = '10px';
    dayPanel.innerHTML = `
      <h3 style="margin-bottom:8px;">📋 Lançamentos de ${targetUser.name} em ${formatDateBr(dateKey)} (${todaySum}h)</h3>
      ${userDayLogs.length ? userDayLogs.map(l => `
        <div class="notif-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <span class="badge ${l.type === 'DEMANDA' ? 'badge-gmud' : 'badge-ext-block'}">${l.type}</span>
            <strong>${l.refId}</strong> — ${l.title} <strong class="neon-cyan">(${l.hours}h)</strong>
            <div style="margin-top:4px;"><strong>Detalhe:</strong> ${l.detail}</div>
          </div>
          <button type="button" class="btn-danger btn-del-log" data-log-id="${l.id}" style="padding:4px 8px;font-size:11px;" ${locked ? 'disabled' : ''}>Excluir</button>
        </div>
      `).join('') : '<p class="hint">Nenhum lançamento registrado neste dia.</p>'}
    `;

    dayPanel.querySelectorAll('.btn-del-log').forEach(btn => {
      btn.addEventListener('click', () => {
        const logId = btn.dataset.logId;
        const idx = state.detailedLogs[sp.id].findIndex(x => x.id === logId);
        if (idx === -1) return;
        const removed = state.detailedLogs[sp.id][idx];
        if (removed.type === 'DEMANDA' && removed.cardId) {
          const c = state.cards.find(x => x.id === removed.cardId);
          if (c) c.executed = Math.max(0, +(c.executed - removed.hours).toFixed(2));
        }
        state.detailedLogs[sp.id].splice(idx, 1);
        saveState();
        SoundFX.drop();
        toast('Lançamento removido.', 'info');
        renderAll();
      });
    });

    list.appendChild(dayPanel);
  }

  function checkSearaCritica(card) {
    if (!['afazer', 'pronto_dev', 'em_dev'].includes(card.status)) return;
    const pct = (card.executed / card.planned) * 100;
    const owner = AUTH_USERS.find(u => u.id === card.assigneeId);

    if (pct >= 100 && !card.alertedLevels.includes(100)) {
      card.alertedLevels.push(100);
      SoundFX.critical();
      notify('🚨 ESTOURO DE ESTIMATIVA (100%+)', `${card.storyId} (${owner?.name || '—'}) atingiu ${card.executed}h de ${card.planned}h ainda em desenvolvimento.`, 'danger');
      toast(`Alerta Crítico: ${card.storyId} estourou 100% do planejado!`, 'error');
    } else if (pct >= 90 && !card.alertedLevels.includes(90)) {
      card.alertedLevels.push(90);
      SoundFX.critical();
      notify('🔥 SEARA CRÍTICA (90%+)', `${card.storyId} (${owner?.name || '—'}) consumiu ${Math.round(pct)}% das horas ainda em desenvolvimento. Alinhar com LT.`, 'warn');
      toast(`Seara Crítica: ${card.storyId} passou de 90% das horas!`, 'warn');
    } else if (pct >= 75 && !card.alertedLevels.includes(75)) {
      card.alertedLevels.push(75);
      notify('⚠️ Atenção ao Prazo (75%+)', `${card.storyId} (${owner?.name || '—'}) atingiu ${Math.round(pct)}% das horas planejadas.`, 'warn');
    }
  }

  function renderCapacity() {
    const sp = getSprint();
    const baseH = getSprintBaseHours(sp);
    const daysLeft = getDaysUntilEnd(sp.endDate);
    const grid = $('.capacity-grid');

    let bar = $('#sprint-base-hours-bar');
    if (!bar && grid) {
      bar = document.createElement('div');
      bar.id = 'sprint-base-hours-bar';
      bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;padding:12px 16px;margin-bottom:14px;border-radius:10px;background:rgba(0,243,255,0.06);border:1px solid rgba(0,243,255,0.25);';
      grid.insertBefore(bar, grid.firstChild);
    }
    if (bar) {
      let countdownBadge = '';
      if (sp.status === 'encerrada') {
        countdownBadge = '<span class="badge badge-crit">Sprint Encerrada</span>';
      } else if (daysLeft === 1) {
        countdownBadge = '<span class="badge badge-sei-miss">⏳ Falta 1 dia p/ fechar!</span>';
      } else if (daysLeft === 0) {
        countdownBadge = '<span class="badge badge-crit">🚨 Fecha hoje!</span>';
      } else if (daysLeft !== null && daysLeft < 0) {
        countdownBadge = `<span class="badge badge-crit">⚠️ Vencida há ${Math.abs(daysLeft)}d</span>`;
      } else if (daysLeft !== null) {
        countdownBadge = `<span class="badge badge-gmud">📅 ${daysLeft} dia(s) p/ fechar</span>`;
      }

      bar.innerHTML = `
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong class="neon-cyan">📅 Período & Carga da ${sp.name}</strong>
            ${countdownBadge}
          </div>
          <div class="hint">Defina data inicial, data final e carga base por recurso (ex: 80h, 72h, 60h).</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <label class="hint">Início:</label>
          <input type="date" id="inp-sprint-start" value="${sp.startDate || ''}" class="input-dark" ${!isPM() ? 'disabled' : ''} />
          <label class="hint">Fim:</label>
          <input type="date" id="inp-sprint-end" value="${sp.endDate || ''}" class="input-dark" ${!isPM() ? 'disabled' : ''} />
          <button type="button" class="btn-secondary btn-preset-h" data-h="80" style="padding:6px 10px;font-size:12px;" ${!isPM() ? 'disabled' : ''}>80h</button>
          <button type="button" class="btn-secondary btn-preset-h" data-h="72" style="padding:6px 10px;font-size:12px;" ${!isPM() ? 'disabled' : ''}>72h</button>
          <button type="button" class="btn-secondary btn-preset-h" data-h="60" style="padding:6px 10px;font-size:12px;" ${!isPM() ? 'disabled' : ''}>60h</button>
          <input type="number" id="inp-sprint-base-hours" step="1" min="8" max="200" value="${baseH}" class="input-dark" style="width:76px;font-weight:700;color:var(--cyan);" ${!isPM() ? 'disabled' : ''} />
          <button type="button" id="btn-save-base-hours" class="btn-primary" style="padding:7px 12px;" ${!isPM() ? 'disabled' : ''}>Salvar</button>
          <button type="button" id="btn-check-closing" class="btn-secondary" style="padding:7px 12px;" ${!isPM() ? 'disabled' : ''}>🔔 Checar Prazo</button>
        </div>
      `;

      const applySprintSetup = (overrideHours = null) => {
        if (!isPM()) return toast('Apenas o PM pode alterar datas e carga da Sprint.', 'error');
        const stVal = bar.querySelector('#inp-sprint-start').value;
        const enVal = bar.querySelector('#inp-sprint-end').value;
        const hVal = overrideHours !== null ? overrideHours : bar.querySelector('#inp-sprint-base-hours').value;
        const h = Math.max(8, parseFloat(hVal) || 80);

        if (stVal && enVal && enVal < stVal) {
          return toast('A data final não pode ser anterior à data inicial.', 'warn');
        }

        if (stVal) sp.startDate = stVal;
        if (enVal) sp.endDate = enVal;
        sp.baseHours = h;
        sp.workDays = +(h / 8).toFixed(2);
        state.sprintClosingAlerts = {};
        saveState();
        SoundFX.chime();
        toast(`${sp.name} salva (${formatDateBr(sp.startDate)} a ${formatDateBr(sp.endDate)} • ${h}h)!`, 'success');
        renderAll();
        checkSprintClosingAlert(false);
      };

      bar.querySelectorAll('.btn-preset-h').forEach(b => {
        b.addEventListener('click', () => applySprintSetup(b.dataset.h));
      });
      bar.querySelector('#btn-save-base-hours').addEventListener('click', () => {
        applySprintSetup(null);
      });
      bar.querySelector('#btn-check-closing').addEventListener('click', () => {
        checkSprintClosingAlert(true);
      });
    }

    const tbody = $('#capacity-tbody');
    tbody.innerHTML = '';

    getTechUsers().forEach(u => {
      const st = getUserCapacityStats(u.id, sp.id);
      const risk = st.saldo < 0 ? '<span class="neon-pink">Em Risco</span>' : '<span class="neon-emerald">Saudável</span>';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${u.name}</strong></td>
        <td>${u.role}</td>
        <td>${sp.workDays}d (${baseH}h)</td>
        <td><input type="number" step="0.5" min="0" max="15" value="${st.bh}" class="input-dark bh-input" style="width:72px" ${!isPM() ? 'disabled' : ''} /></td>
        <td>${st.capNet}h</td>
        <td>${st.plannedCards}h</td>
        <td><strong>${st.execTotal}h</strong><div class="hint">${st.execCards}h dem + ${st.execRoutine}h rot</div></td>
        <td>${st.pendCards}h</td>
        <td><strong>${st.saldo >= 0 ? '+' : ''}${st.saldo}h</strong></td>
        <td>${risk}</td>
      `;
      tr.querySelector('.bh-input').addEventListener('change', (e) => {
        if (!isPM()) return;
        if (!sp.bh) sp.bh = {};
        sp.bh[u.id] = parseFloat(e.target.value) || 0;
        saveState();
        renderAll();
      });
      tbody.appendChild(tr);
    });

    const tabCap = $('#tab-capacity');
    let gpAuditPanel = $('#gp-daily-audit-panel');
    if (!gpAuditPanel && tabCap) {
      gpAuditPanel = document.createElement('div');
      gpAuditPanel.id = 'gp-daily-audit-panel';
      gpAuditPanel.className = 'panel-box glass';
      gpAuditPanel.style.marginTop = '18px';
      tabCap.appendChild(gpAuditPanel);
    }

    if (gpAuditPanel) {
      gpAuditPanel.classList.toggle('hidden', !isPM());
      if (!isPM()) return;

      const logs = getSprintDetailedLogs(sp.id);
      const prevUserFilter = $('#gp-audit-user')?.value || 'ALL';
      const prevTypeFilter = $('#gp-audit-type')?.value || 'ALL';

      const datesSet = new Set(logs.map(l => l.date));
      if (sp.startDate && sp.endDate && sp.endDate >= sp.startDate) {
        const [sy, sm, sd] = sp.startDate.split('-').map(Number);
        const [ey, em, ed] = sp.endDate.split('-').map(Number);
        let cur = new Date(Date.UTC(sy, sm - 1, sd));
        const end = new Date(Date.UTC(ey, em - 1, ed));
        let guard = 0;
        while (cur <= end && guard < 31) {
          const wd = cur.getUTCDay();
          if (wd !== 0 && wd !== 6) datesSet.add(cur.toISOString().slice(0, 10));
          cur.setUTCDate(cur.getUTCDate() + 1);
          guard++;
        }
      }
      const sortedDates = Array.from(datesSet).sort();

      const filteredLogs = logs.filter(l => {
        if (prevUserFilter !== 'ALL' && l.userId !== prevUserFilter) return false;
        if (prevTypeFilter !== 'ALL' && l.type !== prevTypeFilter) return false;
        return true;
      }).sort((a, b) => b.date.localeCompare(a.date));

      const techs = getTechUsers();
      const matrixRows = techs.map(u => {
        const userLogs = logs.filter(l => l.userId === u.id);
        const totalU = +userLogs.reduce((a, x) => a + (parseFloat(x.hours) || 0), 0).toFixed(1);
        const dayCells = sortedDates.map(d => {
          const hDay = +userLogs.filter(x => x.date === d).reduce((a, x) => a + (parseFloat(x.hours) || 0), 0).toFixed(1);
          return `<td style="text-align:center;">${hDay > 0 ? `<strong class="neon-cyan">${hDay}h</strong>` : '<span class="hint">—</span>'}</td>`;
        }).join('');
        return `<tr>
          <td><strong>${u.name}</strong><div class="hint">${u.role}</div></td>
          ${dayCells}
          <td style="text-align:right;"><strong class="neon-emerald">${totalU}h</strong></td>
        </tr>`;
      }).join('');

      gpAuditPanel.innerHTML = `
        <div class="table-header-row">
          <div>
            <h3>📊 Visão do GP — Lançamentos Dia a Dia de Todos os Recursos & Detalhamento</h3>
            <span class="hint">Acompanhe a qualquer momento as horas diárias por recurso e o detalhamento exato do que foi feito em cada lançamento.</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <select id="gp-audit-user" class="input-dark">
              <option value="ALL" ${prevUserFilter === 'ALL' ? 'selected' : ''}>Todos os Recursos</option>
              ${techs.map(u => `<option value="${u.id}" ${prevUserFilter === u.id ? 'selected' : ''}>${u.name}</option>`).join('')}
            </select>
            <select id="gp-audit-type" class="input-dark">
              <option value="ALL" ${prevTypeFilter === 'ALL' ? 'selected' : ''}>Demandas + Rotina</option>
              <option value="DEMANDA" ${prevTypeFilter === 'DEMANDA' ? 'selected' : ''}>Apenas Demandas</option>
              <option value="ROTINA" ${prevTypeFilter === 'ROTINA' ? 'selected' : ''}>Apenas Rotina (Reuniões/Git/GMUD)</option>
            </select>
          </div>
        </div>

        <div class="table-responsive" style="margin-bottom:18px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Recurso</th>
                ${sortedDates.map(d => `<th style="text-align:center;">${formatDateBr(d).slice(0, 5)}</th>`).join('')}
                <th style="text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>${matrixRows}</tbody>
          </table>
        </div>

        <h3 style="margin-bottom:10px;">📝 Detalhamento Diário de Atividades (${filteredLogs.length} lançamentos)</h3>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Recurso</th>
                <th>Tipo</th>
                <th>Referência / Atividade</th>
                <th>Horas</th>
                <th>Detalhamento do que foi feito no dia</th>
              </tr>
            </thead>
            <tbody>
              ${filteredLogs.length ? filteredLogs.map(l => `
                <tr>
                  <td><strong>${formatDateBr(l.date)}</strong></td>
                  <td>${l.userName}</td>
                  <td><span class="badge ${l.type === 'DEMANDA' ? 'badge-gmud' : 'badge-ext-block'}">${l.type}</span></td>
                  <td><strong>${l.refId}</strong> — ${l.title}</td>
                  <td class="neon-cyan"><strong>${l.hours}h</strong></td>
                  <td>${l.detail || '<span class="neon-amber">Sem detalhamento registrado</span>'}</td>
                </tr>
              `).join('') : '<tr><td colspan="6" class="hint">Nenhum lançamento encontrado para os filtros selecionados.</td></tr>'}
            </tbody>
          </table>
        </div>
      `;

      gpAuditPanel.querySelector('#gp-audit-user').addEventListener('change', renderCapacity);
      gpAuditPanel.querySelector('#gp-audit-type').addEventListener('change', renderCapacity);
    }
  }

  function renderDashboard() {
    const sp = getSprint();
    const cards = getSprintCards();
    const devs = getTechUsers();
    const daysLeft = getDaysUntilEnd(sp.endDate);

    const statsList = devs.map(u => ({ u, st: getUserCapacityStats(u.id, sp.id) }));
    const capTotal = statsList.reduce((a, x) => a + x.st.capNet, 0);
    const planned = cards.reduce((a, c) => a + c.planned, 0);
    const executed = statsList.reduce((a, x) => a + x.st.execTotal, 0);
    const pending = cards.filter(c => !['concluido', 'cancelado'].includes(c.status))
      .reduce((a, c) => a + Math.max(0, c.planned - c.executed), 0);
    const capRest = Math.max(1, capTotal - executed);
    const doneCards = cards.filter(c => c.status === 'concluido');

    $('#kpi-cap-total').textContent = `${capTotal}h`;
    $('#kpi-cap-resources').textContent = `${devs.length} recursos ativos (base ${getSprintBaseHours(sp)}h)`;
    $('#kpi-planned').textContent = `${planned}h`;
    $('#kpi-backlog-count').textContent = `${cards.length} demandas na sprint`;
    $('#kpi-executed').textContent = `${executed}h`;
    $('#kpi-occ-global').textContent = `${Math.round((executed / Math.max(1, capTotal)) * 100)}% ocupação real (dem + rotina)`;
    $('#kpi-pending').textContent = `${pending}h`;
    $('#kpi-effort-needed').textContent = `${Math.round((pending / capRest) * 100)}% da cap. restante`;
    $('#kpi-cycletime').textContent = doneCards.length ? '3.2d' : '—';
    $('#kpi-throughput').textContent = `Throughput: ${doneCards.length} entregas`;

    $('#dash-occupancy-bars').innerHTML = statsList.map(({ u, st }) => {
      const pct = Math.min(100, Math.round((st.execTotal / Math.max(1, st.capNet)) * 100));
      return `
        <div>
          <div class="bar-row-top"><span>${u.name} (${st.execTotal}h / ${st.capNet}h • ${st.execRoutine}h rotina)</span><strong class="neon-cyan">${pct}%</strong></div>
          <div class="progress-wrap"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');

    const risks = [];
    if (sp.status !== 'encerrada' && daysLeft !== null && daysLeft <= 1) {
      risks.push(`<div class="radar-item danger"><strong>${sp.name}</strong> — ${daysLeft === 1 ? 'Falta 1 dia para encerrar' : daysLeft === 0 ? 'Encerra hoje' : `Prazo vencido há ${Math.abs(daysLeft)}d`} (${formatDateBr(sp.endDate)}).</div>`);
    }
    cards.forEach(c => {
      const pct = Math.round((c.executed / Math.max(0.5, c.planned)) * 100);
      if (pct >= 75 && ['afazer', 'pronto_dev', 'em_dev'].includes(c.status)) {
        risks.push(`<div class="radar-item ${pct >= 90 ? 'danger' : 'warn'}"><strong>${c.storyId}</strong> — Seara Crítica (${pct}% consumido em Dev).</div>`);
      }
      if (!c.reqPdf) risks.push(`<div class="radar-item danger"><strong>${c.storyId}</strong> — Sem PDF de Requisitos anexado.</div>`);
      if (c.rolloverPlanned > 0) {
        risks.push(`<div class="radar-item warn"><strong>${c.storyId}</strong> — Transbordo programado de ${c.rolloverPlanned}h para a próxima Sprint.</div>`);
      }
      if (!c.sei) risks.push(`<div class="radar-item warn"><strong>${c.storyId}</strong> — Pendente número de Processo SEI.</div>`);
      if (c.status === 'bloqueado') risks.push(`<div class="radar-item"><strong>${c.storyId}</strong> — Bloqueado (${c.blockType}): ${c.blockReason}</div>`);
    });
    $('#dash-risk-radar').innerHTML = risks.length ? risks.join('') : '<p class="hint">Nenhum risco crítico detectado.</p>';

    const tbody = $('#dash-trace-tbody');
    tbody.innerHTML = '';
    cards.forEach(c => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${c.storyId}</strong></td>
        <td>${c.dmd || '—'}</td>
        <td>${c.reqPdf ? '<span class="neon-emerald">📄 OK</span>' : '<span class="neon-pink">Pendente</span>'}</td>
        <td>${c.sei || '<span class="neon-amber">Pendente</span>'}</td>
        <td>${c.gmud || '—'}</td>
        <td>${AUTH_USERS.find(u => u.id === c.assigneeId)?.name.split(' ')[0] || '—'}</td>
        <td>${c.executed}h / ${c.planned}h${c.rolloverPlanned > 0 ? ` (+${c.rolloverPlanned}h)` : ''}</td>
        <td>${getCol(c.status)?.label || c.status}</td>
        <td><button class="btn-secondary btn-open-dos" style="padding:4px 8px;font-size:11px;">🔍 Dossiê</button></td>
      `;
      tr.querySelector('.btn-open-dos').addEventListener('click', () => openDossierModal(c.id));
      tbody.appendChild(tr);
    });
  }

  function openCardModal(card = null, defaultStatus = 'backlog') {
    createTargetStatus = card ? card.status : defaultStatus;
    $('#modal-card-title').textContent = card
      ? `Editar ${card.storyId}`
      : (defaultStatus === 'backlog' ? 'Nova Demanda no Backlog' : 'Nova Demanda na Sprint');
    $('#card-edit-id').value = card ? card.id : '';
    $('#card-story-id').value = card ? card.storyId : '';
    $('#card-dmd').value = card ? card.dmd : '';
    $('#card-title').value = card ? card.title : '';
    $('#card-assignee').value = card ? (card.assigneeId || 'UNASSIGNED') : 'UNASSIGNED';
    $('#card-sp').value = card ? card.sp : '0';
    $('#card-planned').value = card ? card.planned : '';
    $('#card-sei').value = card ? card.sei : '';
    $('#card-gmud').value = card ? card.gmud : '';
    $('#card-pdf-file').value = '';
    $('#card-pdf-link').value = '';
    $('#card-pdf-current').innerHTML = card && card.reqPdf
      ? `<span class="neon-emerald">📄 Atual: ${card.reqPdf.name} (${card.reqPdf.source})</span>`
      : 'Nenhum PDF anexado ainda.';
    $('#modal-card').classList.remove('hidden');
  }

  function openRolloverModal() {
    if (!isPM()) return toast('Apenas o PM pode encerrar Sprints.', 'error');
    const openCards = getSprintCards().filter(c => !['concluido', 'cancelado'].includes(c.status));
    const list = $('#rollover-preview-list');
    if (!openCards.length) {
      list.innerHTML = '<p class="hint">Todas as demandas foram concluídas! Nenhum transbordo necessário.</p>';
    } else {
      list.innerHTML = openCards.map(c => {
        const remCurrent = Math.max(0, +(c.planned - c.executed).toFixed(1));
        const plannedRoll = parseFloat(c.rolloverPlanned) || 0;
        const totalRoll = +(remCurrent + plannedRoll).toFixed(1);
        const needsReest = totalRoll <= 0;
        return `
          <div class="ts-row glass">
            <div><strong>${c.storyId}</strong> — ${c.title}<div class="hint">Exec: ${c.executed}h / Plan: ${c.planned}h ${plannedRoll > 0 ? `(+${plannedRoll}h transb. programado)` : ''}</div></div>
            <span class="${needsReest ? 'neon-pink' : 'neon-cyan'}">${needsReest ? 'Estourado (Reestimar)' : `Transbordo: ${totalRoll}h`}</span>
            <input type="number" step="0.5" min="1" value="${needsReest ? 4 : totalRoll}" data-roll-id="${c.id}" class="input-dark roll-input" />
            <span>horas p/ próx.</span>
          </div>
        `;
      }).join('');
    }
    $('#modal-rollover').classList.remove('hidden');
  }

  function executeRollover() {
    if (!isPM()) return;
    const sp = getSprint();
    const nextNum = state.sprints.length + 15;
    const nextName = `Sprint ${nextNum}`;
    const startDate = prompt(`Data inicial da ${nextName} (AAAA-MM-DD):`, '2026-11-30');
    if (!startDate) return;
    const endDate = prompt(`Data final da ${nextName} (AAAA-MM-DD):`, '2026-12-11');
    if (!endDate) return;
    const hrsStr = prompt(`Capacidade base por recurso na ${nextName} (em horas — ex: 80, 72, 60):`, '72');
    const baseH = Math.max(8, parseFloat(hrsStr) || 80);

    sp.status = 'encerrada';
    const nextId = 'sp_' + Date.now();
    state.sprints.push({
      id: nextId, name: nextName, startDate, endDate,
      workDays: +(baseH / 8).toFixed(2), baseHours: baseH, status: 'rascunho', bh: {}
    });

    let movedCount = 0;
    $$('.roll-input').forEach(inp => {
      const orig = state.cards.find(c => c.id === inp.dataset.rollId);
      const nextHours = parseFloat(inp.value) || 2;
      state.cards.push({
        ...structuredClone(orig),
        id: 'c_' + Date.now() + '_' + movedCount,
        sprintId: nextId,
        planned: nextHours,
        executed: 0,
        rolloverPlanned: 0,
        workLogs: [],
        alertedLevels: []
      });
      movedCount++;
    });

    state.activeSprintId = nextId;
    saveState();
    SoundFX.celebrate();
    $('#modal-rollover').classList.add('hidden');
    notify('Sprint Encerrada (Rollover)', `${sp.name} encerrada. ${movedCount} demandas migradas para ${nextName} (${formatDateBr(startDate)} a ${formatDateBr(endDate)} • ${baseH}h).`);
    toast(`Rollover concluído! ${movedCount} cards migrados para ${nextName}.`, 'success');
    renderAll();
  }

  function openWhatIfModal() {
    if (!isPM()) return toast('Apenas o PM pode usar o Simulador What-If.', 'error');
    const openCards = getSprintCards().filter(c => !['concluido', 'cancelado'].includes(c.status));
    const devs = getTechUsers();
    $('#whatif-card-select').innerHTML = openCards.map(c => `<option value="${c.id}">${c.storyId} (${AUTH_USERS.find(u => u.id === c.assigneeId)?.name.split(' ')[0] || '—'} — ${Math.max(0, c.planned - c.executed)}h rest.)</option>`).join('');
    $('#whatif-target-select').innerHTML = devs.map(u => `<option value="${u.id}">${u.name}</option>`).join('');
    updateWhatIfPreview();
    $('#modal-whatif').classList.remove('hidden');
  }

  function updateWhatIfPreview() {
    const card = state.cards.find(c => c.id === $('#whatif-card-select').value);
    const target = getUser($('#whatif-target-select').value);
    if (!card || !target) return;
    const rem = Math.max(0, card.planned - card.executed);
    $('#whatif-impact-box').innerHTML = `
      <strong>Simulação de Rebalanceamento:</strong><br/>
      Transferir <strong>${card.storyId}</strong> (${rem}h restantes) de <strong>${AUTH_USERS.find(u => u.id === card.assigneeId)?.name || '—'}</strong> para <strong>${target.name}</strong>.<br/>
      Ao aplicar, o card muda de dono no Board e dispara aviso automático no Teams.
    `;
  }

  function applyWhatIf() {
    if (!isPM()) return;
    const card = state.cards.find(c => c.id === $('#whatif-card-select').value);
    const target = getUser($('#whatif-target-select').value);
    if (!card || !target) return;
    const oldName = AUTH_USERS.find(u => u.id === card.assigneeId)?.name || '—';
    card.assigneeId = target.id;
    saveState();
    SoundFX.chime();
    $('#modal-whatif').classList.add('hidden');
    notify('Rebalanceamento de Capacity', `${card.storyId} transferido de ${oldName} para ${target.name}.`);
    toast(`Demanda transferida para ${target.name}!`, 'success');
    renderAll();
  }

  function renderConfig() {
    $('#cfg-teams-url').value = state.config.teamsUrl;
    $('#cfg-teams-enabled').checked = state.config.teamsEnabled;
    $('#cfg-email-service').value = state.config.emailService;
    $('#cfg-email-template').value = state.config.emailTemplate;
    $('#cfg-email-key').value = state.config.emailKey;
    $('#cfg-email-enabled').checked = state.config.emailEnabled;
    $('#cfg-firebase-json').value = state.config.firebaseJson;
    $('#cfg-wip-limit').value = state.config.wipLimit;
  }

  function renderNotifications() {
    $('#nav-notif-count').textContent = state.notifications.length;
    $('#notif-log-list').innerHTML = state.notifications.length
      ? state.notifications.map(n => `<div class="notif-item ${n.level}"><strong>[${n.time}] ${n.title}</strong><div>${n.message}</div></div>`).join('')
      : '<p class="hint">Nenhuma notificação disparada ainda.</p>';
  }

  function exportCSV() {
    const rows = [['Story', 'DMD', 'PDF', 'SEI', 'GMUD', 'Recurso', 'Inicio', 'Entrega', 'Estimado', 'Executado', 'Transbordo', 'Status']];
    getSprintCards().forEach(c => rows.push([
      c.storyId, c.dmd, c.reqPdf ? c.reqPdf.name : 'Pendente', c.sei, c.gmud,
      AUTH_USERS.find(u => u.id === c.assigneeId)?.name, c.startedAt || '', c.completedAt || '',
      c.originalPlanned || c.planned, c.executed, c.rolloverPlanned || 0, c.status
    ]));
    const csv = rows.map(r => r.join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `${getSprint().name}_capacity.csv`;
    a.click();
    SoundFX.chime();
  }

  function copyExecutiveSummary() {
    const sp = getSprint();
    const cards = getSprintCards();
    const plan = cards.reduce((a, c) => a + c.planned, 0);
    const exec = cards.reduce((a, c) => a + c.executed, 0);
    const txt = `PORTAL OPERAÇÕES — ${sp.name} (${formatDateBr(sp.startDate)} a ${formatDateBr(sp.endDate)})\nPlanejado: ${plan}h | Executado Demandas: ${exec}h | Demandas: ${cards.length}`;
    navigator.clipboard.writeText(txt);
    SoundFX.chime();
    toast('Resumo executivo copiado para a área de transferência!', 'success');
  }

  init();
})();
