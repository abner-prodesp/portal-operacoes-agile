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

  // Estrutura detalhada de lançamentos por Sprint: state.detailedLogs[sprintId] = [ { id, date, userId, userName, type, refId, title, detail, hours } ]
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
      msg = `A ${sp.name} encerra em${formatDateBr(sp.endDate)} (falta 1 dia). Revise apontamentos pendentes e prepare o Rollover.`;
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
      toast(`${sp.name}: encerramento em ${formatDateBr(sp.endDate)} (faltam${daysLeft} dia(s)).`, 'info');
      return;
    }

    if (!alertTag) return;

    if (!state.sprintClosingAlerts) state.sprintClosingAlerts = {};
    const key = `${sp.id}_${sp.endDate}_${alertTag}`; if (!forceManual && state.sprintClosingAlerts[key]) return;  state.sprintClosingAlerts[key] = true; saveState();  if (isPM()) { SoundFX.critical(); toast(`${title} — ${msg}`, level === 'danger' ? 'error' : 'warn'); } notify(title, msg, level); }  function resetDemoDataForProduction() { if (!isPM()) { SoundFX.denied(); return toast('Apenas o perfil PM (GP) pode limpar os dados de teste.', 'error'); } const ok = confirm( 'Deseja limpar todos os cards, apontamentos detalhados e avisos de demonstração para iniciar a Sprint real do zero?\n\nSeu Workflow, datas/carga da Sprint e configurações serão mantidos.' ); if (!ok) return;  const spAtual = getSprint(); state.cards = []; state.detailedLogs = {}; state.notifications = []; state.sprintClosingAlerts = {}; spAtual.status = 'rascunho'; spAtual.bh = {};  saveState(); SoundFX.chime(); toast('Base limpa e pronta para a Sprint real! Workflow e configurações mantidos.', 'success'); renderAll(); }  const $ = (sel) => document.querySelector(sel); const $$ = (sel) => document.querySelectorAll(sel); const getWorkflow = () => state.workflow; const getCol = (id) => getWorkflow().find(c => c.id === id); const getUser = (id) => AUTH_USERS.find(u => u.id === (id \vert{}\vert{} currentUserId)) \vert{}\vert{} AUTH_USERS[0]; const hasAnyRole = (allowedList) => { const u = getUser(); if (!u) return false; return allowedList.some(r => u.perms.includes(r)); }; const isPM = () => getUser().role === 'PM'; const canEditPdf = () => hasAnyRole(['PM', 'REQ']); const getSprint = (id) => state.sprints.find(s => s.id === (id \vert{}\vert{} state.activeSprintId)); const getSprintBaseHours = (sp) => { const s = sp \vert{}\vert{} getSprint(); return s.baseHours !== undefined ? parseFloat(s.baseHours) : ((s.workDays \vert{}\vert{} 10) * 8); }; const getTechUsers = () => AUTH_USERS.filter(u => u.perms.includes('DEV') \vert{}\vert{} u.perms.includes('QA')).filter(u => u.role !== 'PM'); const getBacklogCards = () => state.cards.filter(c => c.status === 'backlog'); const getSprintCards = (sid) => state.cards.filter(c => c.sprintId === (sid \vert{}\vert{} state.activeSprintId) && c.status !== 'backlog');  function formatNowBr() { const d = new Date(); return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }  function formatDateBr(iso) { if (!iso) return '—'; const parts = iso.split('-'); return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso;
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
            source: `Anexo ${getUser().role}`, uploadedBy: `${getUser().name} (${getUser().role})`, uploadedAt: formatNowBr(), url: isSmall ? reader.result : '' }); }; reader.readAsDataURL(file); return; } if (link) { const fileName = link.split('/').pop() \vert{}\vert{} 'Requisitos_Externo.pdf'; resolve({ name: fileName.includes('.pdf') ? fileName : 'PDF de Requisitos (Link)', source: `Link ${getUser().role}`,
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
    return `${others.join(' / ')} (+PM)`; }  function toast(msg, type = 'info') { const el = document.createElement('div'); el.className = `toast ${type}`;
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
    sel.innerHTML = AUTH_USERS.map(u => `<option value="${u.id}">${u.menuLabel}</option>`).join('');  if (currentUserId && AUTH_USERS.some(u => u.id === currentUserId)) { $('#login-overlay').classList.add('hidden'); } else { $('#login-overlay').classList.remove('hidden'); }  $('#login-form').addEventListener('submit', (e) => { e.preventDefault(); const uid = $('#login-user-select').value; const pass = $('#login-password').value; const user = AUTH_USERS.find(u => u.id === uid);  if (!user \vert{}\vert{} user.pass !== pass) { SoundFX.denied(); $('#login-error').classList.remove('hidden'); return; }  currentUserId = user.id; sessionStorage.setItem(SESSION_USER_KEY, user.id); $('#login-password').value = ''; $('#login-error').classList.add('hidden'); $('#login-overlay').classList.add('hidden'); SoundFX.chime(); switchToTab('board'); renderAll(); checkSprintClosingAlert(false); toast(`Bem-vindo(a), ${user.name} (${user.role})!`, 'success'); });  $('#btn-logout').addEventListener('click', () => { currentUserId = null; sessionStorage.removeItem(SESSION_USER_KEY); $('#login-password').value = ''; $('#login-error').classList.add('hidden'); $('#login-overlay').classList.remove('hidden'); SoundFX.drop(); }); }  function switchToTab(tabName) { $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName)); $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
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
      btn.addEventListener('click', () => $(`#${btn.dataset.close}`).classList.add('hidden')); });  $('#btn-new-card-top').addEventListener('click', () => openCardModal(null, 'backlog')); if ($('#btn-new-backlog-item')) { $('#btn-new-backlog-item').addEventListener('click', () => openCardModal(null, 'backlog')); }  $('#card-sp').addEventListener('change', (e) => { const sp = parseFloat(e.target.value); if (sp > 0) $('#card-planned').value = sp * 2; });  $('#form-card').addEventListener('submit', async (e) => { e.preventDefault(); if (!hasAnyRole(['PM', 'LT', 'REQ'])) { return toast('Acesso restrito para criar/editar demandas.', 'error'); } const editId = $('#card-edit-id').value; const newPdf = await readPdfInput($('#card-pdf-file'), $('#card-pdf-link')); const plannedVal = parseFloat($('#card-planned').value) \vert{}\vert{} 1; const data = { storyId: $('#card-story-id').value.trim(), dmd: $('#card-dmd').value.trim(), title: $('#card-title').value.trim(), assigneeId: $('#card-assignee').value, sp: parseFloat($('#card-sp').value) \vert{}\vert{} 0, planned: plannedVal, sei: $('#card-sei').value.trim(), gmud: $('#card-gmud').value.trim() };  if (editId) { const card = state.cards.find(c => c.id === editId); Object.assign(card, data); if (newPdf) card.reqPdf = newPdf; toast('Demanda atualizada!', 'success'); } else { const isBacklog = createTargetStatus === 'backlog'; const newCard = { id: 'c_' + Date.now(), sprintId: isBacklog ? 'BACKLOG' : state.activeSprintId, ...data, originalPlanned: plannedVal, executed: 0, rolloverPlanned: 0, status: isBacklog ? 'backlog' : 'afazer', homolEvidence: null, source: 'Manual', reqPdf: newPdf, createdAt: Date.now(), startedAt: null, completedAt: null, workLogs: [], statusHistory: [{ date: formatNowBr(), from: 'Criação', to: isBacklog ? 'Backlog' : 'A Fazer', by: `${getUser().name} (${getUser().role})` }], alertedLevels: [], blockType: '', blockReason: '', prevStatus: '' }; state.cards.push(newCard); const owner = AUTH_USERS.find(u => u.id === data.assigneeId); notify( isBacklog ? 'Nova Demanda no Backlog' : 'Nova Demanda na Sprint', `${newCard.storyId} — ${newCard.title} (${newCard.planned}h)${owner ? ' • ' + owner.name : ''}.` ); toast(isBacklog ? 'Card inserido no Backlog!' : 'Demanda criada na Sprint!', 'success'); } SoundFX.chime(); saveState(); $('#modal-card').classList.add('hidden'); renderAll(); });  $('#form-gate').addEventListener('submit', async (e) => { e.preventDefault(); if (!pendingTransition) return; const { card, targetCol, gateType } = pendingTransition;  if (gateType === 'req_pdf') { const uploaded = await readPdfInput($('#gate-pdf-file'), $('#gate-pdf-link')); if (!uploaded) { SoundFX.denied(); return toast('Selecione um arquivo PDF ou informe o link dos requisitos para continuar.', 'error'); } card.reqPdf = uploaded; saveState(); SoundFX.chime(); $('#modal-gate').classList.add('hidden'); toast(`PDF "${uploaded.name}" anexado! Agora selecione o recurso.`, 'success');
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
          if (rollH > 0) {
            notify(
              '⚠️ Alocação com Transbordo Previsto',
              `${card.storyId} alocada para ${getUser(card.assigneeId).name}:${curH}h nesta Sprint (${getSprint().name}) +${rollH}h de transbordo para a próxima Sprint.`,
              'warn'
            );
          }
        }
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
          by: `${getUser().name} (${getUser().role})`, date: formatNowBr() }; } else if (gateType === 'gmud' && $('#gate-gmud-input')) { card.gmud = $('#gate-gmud-input').value.trim(); } else if (gateType === 'block') { card.prevStatus = card.status; card.blockType = $('#gate-block-type').value; card.blockReason = $('#gate-block-reason').value.trim(); } else if (gateType === 'cancel') { card.blockReason = $('#gate-cancel-reason').value.trim(); }  completeMove(card, targetCol); $('#modal-gate').classList.add('hidden'); pendingTransition = null; });  $('#btn-save-workflow').addEventListener('click', saveWorkflowFromUI); $('#btn-reset-workflow').addEventListener('click', () => { if (!isPM()) return toast('Apenas o PM pode alterar o workflow.', 'error'); state.workflow = structuredClone(DEFAULT_WORKFLOW); state.config.pmBypassSequence = false; saveState(); SoundFX.chime(); renderAll(); toast('Workflow restaurado para o Padrão Oficial SPM (PDF)!', 'success'); });  $('#btn-create-sprint').addEventListener('click', () => { if (!isPM()) return toast('Apenas o PM pode criar Sprints.', 'error'); const num = state.sprints.length + 15; const name = prompt('Nome da nova Sprint:', `Sprint ${num}`);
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
      toast(`${name} criada (${formatDateBr(startDate)} a ${formatDateBr(endDate)} •${baseH}h)!`, 'success');
    });

    $('#btn-toggle-sprint-lock').addEventListener('click', () => {
      if (!isPM()) return toast('Apenas o PM pode liberar ou travar Sprints.', 'error');
      const sp = getSprint();
      if (sp.status === 'encerrada') return toast('Sprint já encerrada.', 'warn');
      sp.status = sp.status === 'liberada' ? 'rascunho' : 'liberada';
      saveState();
      SoundFX.drop();
      renderAll();
      toast(`Sprint agora está: ${sp.status.toUpperCase()}`, 'success'); });  $('#btn-close-sprint').addEventListener('click', openRolloverModal); $('#btn-confirm-rollover').addEventListener('click', executeRollover);  $('#btn-open-whatif').addEventListener('click', openWhatIfModal); $('#whatif-card-select').addEventListener('change', updateWhatIfPreview); $('#whatif-target-select').addEventListener('change', updateWhatIfPreview); $('#btn-apply-whatif').addEventListener('click', applyWhatIf);  $('#btn-export-csv').addEventListener('click', exportCSV); $('#btn-export-summary').addEventListener('click', copyExecutiveSummary);  $('#config-form').addEventListener('submit', (e) => { e.preventDefault(); if (!isPM()) { SoundFX.denied(); return toast('Apenas o perfil PM (GP) pode alterar as configurações.', 'error'); } state.config = { ...state.config, teamsUrl: $('#cfg-teams-url').value.trim(), teamsEnabled: $('#cfg-teams-enabled').checked, emailService: $('#cfg-email-service').value.trim(), emailTemplate: $('#cfg-email-template').value.trim(), emailKey: $('#cfg-email-key').value.trim(), emailEnabled: $('#cfg-email-enabled').checked, firebaseJson: $('#cfg-firebase-json').value.trim(), wipLimit: parseInt($('#cfg-wip-limit').value) \vert{}\vert{} 2 }; saveState(); SoundFX.chime(); renderAll(); toast('Configurações salvas!', 'success'); });  $('#btn-clear-notifs').addEventListener('click', () => { if (!isPM()) return; state.notifications = []; saveState(); renderNotifications(); }); }  function renderAll() { renderHeaderAndUser(); renderBoard(); renderBacklogTab(); renderTimesheet(); renderCapacity(); renderDashboard(); renderConfig(); renderWorkflowBuilder(); renderNotifications(); }  function renderHeaderAndUser() { const user = getUser(); const sp = getSprint(); const baseH = getSprintBaseHours(sp); const daysLeft = getDaysUntilEnd(sp.endDate);  if ($('#active-user-name')) $('#active-user-name').textContent = user.name; $('#active-role-badge').textContent = user.role === 'PM' ? 'PERFIL: PM (ACESSO TOTAL)' : `PERFIL: ${user.role}`;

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
      .map(s => `<option value="${s.id}" ${s.id === sp.id ? 'selected' : ''}>${s.name} (${getSprintBaseHours(s)}h)</option>`).join('');  const badge = $('#sprint-status-badge'); badge.textContent = sp.status.toUpperCase(); badge.className = `sprint-lock-badge ${sp.status}`;

    let prazoTxt = '';
    if (sp.status !== 'encerrada' && daysLeft !== null) {
      if (daysLeft === 1) prazoTxt = ' • ⏳ Fecha amanhã (1d)';
      else if (daysLeft === 0) prazoTxt = ' • 🚨 Fecha hoje!';
      else if (daysLeft < 0) prazoTxt = ` • ⚠️ Vencida há ${Math.abs(daysLeft)}d`; else prazoTxt = ` • ${daysLeft}d p/ fechar`;
    }

    $('#sprint-dates-label').textContent = `${formatDateBr(sp.startDate)} a${formatDateBr(sp.endDate)} • Base: ${baseH}h${prazoTxt}`;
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
             <div class="hint">Origem: ${card.reqPdf.source} • Por: ${card.reqPdf.uploadedBy} em${card.reqPdf.uploadedAt}</div>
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
                if (f
