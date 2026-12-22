(() => {
  'use strict';

  const STORAGE_KEY = 'portal_operacoes_state_v2';
  const SESSION_USER_KEY = 'portal_operacoes_logged_user_v2';
  const THEME_STORAGE_KEY = 'portal_operacoes_theme_v2';
  const DEFAULT_FIREBASE_URL = 'https://planningpoker-e2caa-default-rtdb.firebaseio.com';
  const PRODUCTIVE_HOURS_PER_DAY = 6;

  const ALL_MODULES = ['board', 'backlog', 'timesheet', 'capacity', 'dashboard', 'billing', 'cascade', 'config'];

  const MODULE_LABELS = {
    board: 'Board & Sprint',
    backlog: 'Backlog & Planning',
    timesheet: 'Apontamento de Horas',
    capacity: 'Gestão de Capacity',
    dashboard: 'Dashboard Executivo',
    billing: 'Faturamento & Medição',
    cascade: 'Cascata & Gantt',
    config: 'Avisos & Configurações'
  };

  const ROLE_DEFAULT_MODULES = {
    PM: ['board', 'backlog', 'timesheet', 'capacity', 'dashboard', 'billing', 'cascade', 'config'],
    LT: ['board', 'backlog', 'timesheet', 'capacity', 'dashboard', 'billing', 'cascade'],
    REQ: ['board', 'backlog', 'timesheet', 'dashboard', 'cascade'],
    DEV: ['board', 'backlog', 'timesheet', 'dashboard', 'cascade'],
    QA: ['board', 'backlog', 'timesheet', 'dashboard', 'cascade'],
    STAKEHOLDER: ['board', 'dashboard', 'billing', 'cascade']
  };

  const DEFAULT_USERS = [
    { id: 'u_abner', name: 'Abner Maciel', role: 'PM', email: 'abner.junior@prodesp.sp.gov.br', pass: 'prodesp123', mustChangePassword: true, active: true, modules: [...ROLE_DEFAULT_MODULES.PM] },
    { id: 'u_susana', name: 'Susana Carvalho', role: 'LT', email: 'susana.carvalho@apoioprodesp.sp.gov.br', pass: 'prodesp123', mustChangePassword: true, active: true, modules: [...ROLE_DEFAULT_MODULES.LT] },
    //{ id: 'u_diego', name: 'Diego Melo', role: 'REQ', email: 'diego.melo@prodesp.sp.gov.br', pass: 'prodesp123', mustChangePassword: true, active: true, modules: [...ROLE_DEFAULT_MODULES.REQ] },
    { id: 'u_alan', name: 'Alan Raposo', role: 'DEV', email: 'alan.raposo@apoioprodesp.sp.gov.br', pass: 'prodesp123', mustChangePassword: true, active: true, modules: [...ROLE_DEFAULT_MODULES.DEV] },
    { id: 'u_gabriel', name: 'Gabriel Sousa', role: 'DEV', email: 'gabriel.sousa@prodesp.sp.gov.br', pass: 'prodesp123', mustChangePassword: true, active: true, modules: [...ROLE_DEFAULT_MODULES.DEV] },
    { id: 'u_guilherme', name: 'Guilherme Eubank', role: 'DEV', email: 'guilherme.eubank@apoioprodesp.sp.gov.br', pass: 'prodesp123', mustChangePassword: true, active: true, modules: [...ROLE_DEFAULT_MODULES.DEV] },
    { id: 'u_paulo', name: 'Paulo Bernardino', role: 'DEV', email: 'paulo.bernardino@apoioprodesp.sp.gov.br', pass: 'prodesp123', mustChangePassword: true, active: true, modules: [...ROLE_DEFAULT_MODULES.DEV] },
    { id: 'u_pretel', name: 'Tiago Pretel', role: 'STAKEHOLDER', email: 'tiago.pretel@prodesp.sp.gov.br', pass: 'prodesp123', mustChangePassword: true, active: true, modules: [...ROLE_DEFAULT_MODULES.STAKEHOLDER] }
  ];

  const DEFAULT_WORKFLOW = [
    { id: 'backlog', label: 'Backlog / Refinamento', roles: ['PM', 'LT', 'REQ'], from: ['ANY'], gate: 'none', system: true },
    { id: 'afazer', label: 'A Fazer (Sprint)', roles: ['PM', 'LT', 'REQ'], from: ['backlog', 'pronto_dev', 'bloqueado'], gate: 'none', system: true },
    { id: 'pronto_dev', label: 'Pronto p/ Dev', roles: ['PM', 'LT', 'REQ'], from: ['afazer', 'bloqueado'], gate: 'assign', system: true },
    { id: 'em_dev', label: 'Em Desenvolvimento', roles: ['PM', 'LT', 'DEV'], from: ['pronto_dev', 'em_homol', 'bloqueado'], gate: 'none', system: true },
    { id: 'em_homol', label: 'Em Homologação / QA', roles: ['PM', 'LT', 'DEV', 'QA'], from: ['em_dev', 'bloqueado'], gate: 'homol', system: true },
    { id: 'aguard_gmud', label: 'Aguardando GMUD', roles: ['PM', 'LT', 'QA'], from: ['em_homol', 'bloqueado'], gate: 'none', system: true },
    { id: 'concluido', label: 'Concluído (Produção)', roles: ['PM', 'LT'], from: ['aguard_gmud'], gate: 'gmud', system: true },
    { id: 'bloqueado', label: 'Bloqueado / Impedimento', roles: ['PM', 'LT', 'REQ', 'DEV', 'QA'], from: ['ANY'], gate: 'block', system: true },
    { id: 'cancelado', label: 'Cancelado', roles: ['PM', 'LT'], from: ['ANY'], gate: 'cancel', system: true }
  ];

  const ROUTINE_CATEGORIES = [
    'Cerimônias Ágeis (Daily / Planning / Review / Retro)',
    'Alinhamento Técnico / Arquitetura / Code Review',
    'Suporte Produção / Investigação de Incidentes',
    'Apoio Homologação Detran-SP / Documentação',
    'Treinamento / Reunião Administrativa Prodesp'
  ];

  const BILLING_APPROVERS_PRESET = [
    'Abner Maciel',
    'Susana Carvalho',
    'Tiago Pretel',
    'Sheyla Siqueira',
    'Bruna Martins'
  ];

  const DEFAULT_SPRINTS = [
    {
      id: 'sp_14',
      name: 'Sprint 14',
      startDate: '2026-11-30',
      endDate: '2026-12-11',
      workDays: 10,
      baseHours: 60,
      status: 'liberada',
      bh: {}
    }
  ];

  const INITIAL_CARDS = [
    {
      id: 'c_101',
      sprintId: 'sp_14',
      dmd: 'DMND0003410 • STRY0040112',
      storyId: 'STRY0040112',
      title: 'CNPJ Alfanumérico — Validação e Máscara no Portal Operações',
      assigneeId: 'u_alan',
      sp: 8,
      planned: 16,
      originalPlanned: 16,
      executed: 10,
      rolloverPlanned: 0,
      sei: 'SEI-140.00012450/2026-11',
      gmud: '',
      status: 'em_dev',
      homolEvidence: null,
      source: 'SPM',
      reqDoc: {
        title: 'Especificação Funcional CNPJ-A v2.docx',
        url: 'https://prodespsp.sharepoint.com/sites/PortalOperacoes/Documentos/CNPJ-A.docx',
        uploadedBy: 'Diego Melo',
        uploadedAt: '30/11/2026 09:15'
      },
      createdAt: Date.now() - 86400000 * 3,
      startedAt: '30/11/2026 10:00',
      completedAt: null,
      workLogs: [],
      statusHistory: [
        { date: '30/11/2026 09:30', from: 'A Fazer', to: 'Em Desenvolvimento', by: 'Alan Raposo (DEV)' }
      ],
      alertedLevels: [],
      blockType: '',
      blockReason: '',
      prevStatus: ''
    },
    {
      id: 'c_102',
      sprintId: 'sp_14',
      dmd: 'DMND0003425 • STRY0040155',
      storyId: 'STRY0040155',
      title: 'Integração PIX — Baixa Automática de Taxas de Licenciamento',
      assigneeId: 'u_gabriel',
      sp: 13,
      planned: 26,
      originalPlanned: 26,
      executed: 20,
      rolloverPlanned: 0,
      sei: 'SEI-140.00012988/2026-44',
      gmud: '',
      status: 'em_homol',
      homolEvidence: {
        title: 'Evidências Homologação PIX.pdf',
        url: 'https://prodespsp.sharepoint.com/sites/PortalOperacoes/Documentos/Evidencias_PIX.pdf',
        uploadedBy: 'Gabriel Sousa',
        uploadedAt: '01/12/2026 16:40'
      },
      source: 'SPM',
      reqDoc: {
        title: 'EF_Integracao_PIX_Portal.docx',
        url: 'https://prodespsp.sharepoint.com/sites/PortalOperacoes/Documentos/EF_PIX.docx',
        uploadedBy: 'Diego Melo',
        uploadedAt: '28/11/2026 14:20'
      },
      createdAt: Date.now() - 86400000 * 5,
      startedAt: '29/11/2026 08:30',
      completedAt: null,
      workLogs: [],
      statusHistory: [
        { date: '01/12/2026 16:40', from: 'Em Desenvolvimento', to: 'Em Homologação / QA', by: 'Gabriel Sousa (DEV)' }
      ],
      alertedLevels: [75],
      blockType: '',
      blockReason: '',
      prevStatus: ''
    },
    {
      id: 'c_103',
      sprintId: 'sp_14',
      dmd: 'DMND0003440 • STRY0040190',
      storyId: 'STRY0040190',
      title: 'Certidão de Propriedade de Veículo (Aluguel / Táxi)',
      assigneeId: 'u_guilherme',
      sp: 5,
      planned: 10,
      originalPlanned: 10,
      executed: 10,
      rolloverPlanned: 0,
      sei: 'SEI-140.00013102/2026-09',
      gmud: 'CHG0098412',
      status: 'aguard_gmud',
      homolEvidence: {
        title: 'Aceite Detran-SP Certidão Táxi',
        url: 'https://prodespsp.sharepoint.com/sites/PortalOperacoes/Documentos/Aceite_Certidao.pdf',
        uploadedBy: 'Diego Melo',
        uploadedAt: '01/12/2026 11:00'
      },
      source: 'SPM',
      reqDoc: null,
      createdAt: Date.now() - 86400000 * 6,
      startedAt: '27/11/2026 09:00',
      completedAt: null,
      workLogs: [],
      statusHistory: [],
      alertedLevels: [75, 100],
      blockType: '',
      blockReason: '',
      prevStatus: ''
    },
    {
      id: 'c_104',
      sprintId: null,
      dmd: 'DMND0003488 • STRY0040220',
      storyId: 'STRY0040220',
      title: 'ATPV-e — Consulta Consolidada de Intenção de Venda',
      assigneeId: 'UNASSIGNED',
      sp: 8,
      planned: 16,
      originalPlanned: 16,
      executed: 0,
      rolloverPlanned: 0,
      sei: '',
      gmud: '',
      status: 'backlog',
      homolEvidence: null,
      source: 'SPM',
      reqDoc: null,
      createdAt: Date.now() - 86400000 * 2,
      startedAt: null,
      completedAt: null,
      workLogs: [],
      statusHistory: [],
      alertedLevels: [],
      blockType: '',
      blockReason: '',
      prevStatus: ''
    }
  ];

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  let currentUserId = sessionStorage.getItem(SESSION_USER_KEY) || null;
  let pendingTransition = null;
  let createTargetStatus = 'afazer';
  let firebaseSyncTimer = null;
  let lastRemoteSignature = '';
let lastLocalEditAt = 0;
window.__lastLocalUserEditAt = 0;
  const EFFORT_COMPLEXITY_RATES = {
    'Baixa':   { mult: 1.00, lt: 0.10, gp: 0.10 },
    'Média':   { mult: 1.25, lt: 0.15, gp: 0.10 },
    'Alta':    { mult: 1.50, lt: 0.20, gp: 0.15 },
    'Crítica': { mult: 1.85, lt: 0.25, gp: 0.20 }
  };

  const DEFAULT_ROLE_HOURLY_RATES = {
    requirements: 156.01,
    dev: 201.52,
    qa: 201.52,
    lt: 189.92,
    pm: 189.92
  };

  function getDefaultBillingRates() {
    return {
      complexity: {
        'Baixa':   { mult: 1.00, ltPct: 10, gpPct: 10 },
        'Média':   { mult: 1.25, ltPct: 15, gpPct: 10 },
        'Alta':    { mult: 1.50, ltPct: 20, gpPct: 15 },
        'Crítica': { mult: 1.85, ltPct: 25, gpPct: 20 }
      },
      hourlyRates: { ...DEFAULT_ROLE_HOURLY_RATES },
      ltCalcMode: 'dev_hours',
      billingRoleRate: 'dev',
      includeLtGpInHours: true
    };
  }

  function getActiveBillingRates() {
    const def = getDefaultBillingRates();
    const saved = state.config?.billingRates || {};
    return {
      complexity: {
        'Baixa':   { ...def.complexity['Baixa'], ...(saved.complexity?.['Baixa'] || {}) },
        'Média':   { ...def.complexity['Média'], ...(saved.complexity?.['Média'] || {}) },
        'Alta':    { ...def.complexity['Alta'], ...(saved.complexity?.['Alta'] || {}) },
        'Crítica': { ...def.complexity['Crítica'], ...(saved.complexity?.['Crítica'] || {}) }
      },
      hourlyRates: { ...def.hourlyRates, ...(saved.hourlyRates || {}) },
      ltCalcMode: saved.ltCalcMode || def.ltCalcMode,
      billingRoleRate: saved.billingRoleRate || def.billingRoleRate,
      includeLtGpInHours: saved.includeLtGpInHours !== false
    };
  }

  function normalizeStateSchema(raw) {
    const base = raw && typeof raw === 'object' ? raw : {};
    const users = Array.isArray(base.users) && base.users.length
      ? base.users.map(u => ({
          ...u,
          active: u.active !== false,
          mustChangePassword: !!u.mustChangePassword,
          modules: Array.isArray(u.modules) && u.modules.length
            ? u.modules
            : [...(ROLE_DEFAULT_MODULES[u.role] || ROLE_DEFAULT_MODULES.DEV)]
        }))
      : structuredClone(DEFAULT_USERS);

    const workflow = Array.isArray(base.workflow) && base.workflow.length
      ? base.workflow
      : structuredClone(DEFAULT_WORKFLOW);

    const sprints = Array.isArray(base.sprints) && base.sprints.length
  ? base.sprints.map(s => ({
      ...s,
      bh: s.bh && typeof s.bh === 'object' ? s.bh : {},
      devContractHours: s.devContractHours && typeof s.devContractHours === 'object' ? s.devContractHours : {}
    }))
  : structuredClone(DEFAULT_SPRINTS);

    const activeSprintId = sprints.some(s => s.id === base.activeSprintId)
      ? base.activeSprintId
      : sprints[0].id;

    return {
      activeSprintId,
      sprints,
      cards: Array.isArray(base.cards) ? base.cards : structuredClone(INITIAL_CARDS),
      cascadeItems: Array.isArray(base.cascadeItems) ? base.cascadeItems : [],
      detailedLogs: base.detailedLogs && typeof base.detailedLogs === 'object' ? base.detailedLogs : {},
      resourceContractHours: base.resourceContractHours && typeof base.resourceContractHours === 'object'
  ? base.resourceContractHours
  : {},
      monthlyContractHours: base.monthlyContractHours && typeof base.monthlyContractHours === 'object'
  ? base.monthlyContractHours
  : {},
      workflow,
      users,
      billingManualRows: Array.isArray(base.billingManualRows) ? base.billingManualRows : [],
      billingByCard: base.billingByCard && typeof base.billingByCard === 'object' ? base.billingByCard : {},
      billingPermissions: {
        operators: Array.isArray(base.billingPermissions?.operators) ? base.billingPermissions.operators : ['u_susana'],
        manualCreators: Array.isArray(base.billingPermissions?.manualCreators) ? base.billingPermissions.manualCreators : ['u_susana']
      },
      notifications: Array.isArray(base.notifications) ? base.notifications : [],
      config: {
        teamsUrl: base.config?.teamsUrl || '',
        teamsEnabled: !!base.config?.teamsEnabled,
        emailService: base.config?.emailService || '',
        emailTemplate: base.config?.emailTemplate || '',
        emailKey: base.config?.emailKey || '',
        emailEnabled: !!base.config?.emailEnabled,
        firebaseJson: base.config?.firebaseJson || DEFAULT_FIREBASE_URL,
        wipLimit: Math.max(1, parseInt(base.config?.wipLimit, 10) || 2),
        pmBypassSequence: base.config?.pmBypassSequence !== false,
        billingRates: base.config?.billingRates && typeof base.config.billingRates === 'object'
          ? base.config.billingRates
          : getDefaultBillingRates()
      }
    };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return normalizeStateSchema(JSON.parse(saved));
    } catch (e) {
      console.warn('Falha ao ler localStorage:', e);
    }
    return normalizeStateSchema({});
  }

  let state = loadState();

  function getFirebaseBaseUrl() {
    let raw = (state.config?.firebaseJson || DEFAULT_FIREBASE_URL).trim();
    if (!raw) return '';
    if (raw.includes('portal-operacoes-prodesp')) {
      raw = DEFAULT_FIREBASE_URL;
      if (state.config) state.config.firebaseJson = DEFAULT_FIREBASE_URL;
    }
    return raw.replace(/\/+$/, '').replace(/\.json$/, '');
  }

  function setSyncIndicator(online, label) {
    const dot = $('#sync-dot');
    const txt = $('#sync-status-text');
    if (dot) {
      dot.classList.toggle('online', !!online);
      dot.classList.toggle('offline', !online);
    }
    if (txt) txt.textContent = label || (online ? 'Online (Firebase)' : 'LocalStorage');
  }

  async function pushFirebaseState() {
    const base = getFirebaseBaseUrl();
    if (!base) return;
    try {
      const payload = {
        activeSprintId: state.activeSprintId,
        sprints: state.sprints,
        cards: state.cards,
        cascadeItems: state.cascadeItems || [],
        detailedLogs: state.detailedLogs,
        workflow: state.workflow,
        users: state.users,
        billingManualRows: state.billingManualRows,
        billingByCard: state.billingByCard,
        billingPermissions: state.billingPermissions,
        notifications: state.notifications,
        config: state.config,
       resourceContractHours: state.resourceContractHours || {},
        monthlyContractHours: state.monthlyContractHours || {}
      };
      const sig = JSON.stringify(payload);
      lastRemoteSignature = sig;
      const currentSprintNum = Number(String(state.activeSprintId || '').replace(/\D+/g, '')) || 0;
    try {
      const checkRes = await fetch(`${base}/portal_operacoes_state.json?t=${Date.now()}`, { cache: 'no-store' });
      if (checkRes.ok) {
        const remoteNow = await checkRes.json();
        const remoteSprintNum = Number(String(remoteNow?.activeSprintId || '').replace(/\D+/g, '')) || 0;
        //if (remoteSprintNum > currentSprintNum && currentSprintNum > 0) {
          //console.warn('PUT bloqueado: servidor já está em Sprint mais nova:', remoteNow.activeSprintId);
          //await pullFirebaseState();
          //return;
        //}
      }
    } catch (_) {
      // Se falhar a checagem prévia, não bloqueia o fluxo normal
    }
      const res = await fetch(`${base}/portal_operacoes_state.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: sig
      });
      setSyncIndicator(res.ok, res.ok ? 'Online (Firebase)' : 'LocalStorage');
    } catch (e) {
      setSyncIndicator(false, 'LocalStorage');
    }
  }

  function getPokerInboxEndpoint() {
    const base = getFirebaseBaseUrl();
    if (!base) return '';
    return `${base}/portal_operacoes/poker_inbox.json`;
  }

  function mapPokerItemToBacklogCard(rawItem, index = 0) {
    const item = rawItem && typeof rawItem === 'object' ? rawItem : {};
    const dmd = String(item.dmd || item.demandId || item.code || item.storyId || `POKER-${Date.now()}-${index + 1}`).trim();
    const title = String(item.title || item.name || item.storyTitle || dmd).trim();
    const sp = Math.max(0, parseFloat(item.sp ?? item.storyPoints ?? item.estimate ?? 0) || 0);
    const planned = item.planned !== undefined && item.planned !== ''
      ? Math.max(0, parseFloat(item.planned) || 0)
      : +(sp * 2).toFixed(1);

    const matchedUser = getUsers().find(u =>
      u.active !== false &&
      (
        (item.assigneeId && u.id === item.assigneeId) ||
        (item.assigneeName && u.name.toLowerCase() === String(item.assigneeName).trim().toLowerCase()) ||
        (item.devName && u.name.toLowerCase().includes(String(item.devName).trim().toLowerCase()))
      )
    );

    const extraNote = [
      item.notes || item.observation || item.obs || '',
      item.consensus ? `Consenso Poker: ${item.consensus}` : '',
      item.room ? `Sala: ${item.room}` : ''
    ].filter(Boolean).join(' • ');

    return {
      id: 'c_pk_' + (item.id || item.itemId || `${Date.now()}_${index}`),
      sprintId: null,
      dmd,
      storyId: String(item.storyId || '').trim(),
      title,
      assigneeId: matchedUser ? matchedUser.id : 'UNASSIGNED',
      sp,
      planned,
      originalPlanned: planned,
      executed: 0,
      rolloverPlanned: 0,
      sei: String(item.sei || '').trim(),
      gmud: String(item.gmud || '').trim(),
      status: 'backlog',
      homolEvidence: null,
      source: 'Planning Poker',
      pokerMeta: {
        importedAt: formatNowBr(),
        room: item.room || '',
        consensus: item.consensus || '',
        notes: extraNote
      },
      reqDoc: item.docUrl && isValidProdespLink(item.docUrl)
        ? buildDocObject(item.docUrl, item.docTitle || 'Documento Planning Poker')
        : null,
      createdAt: Date.now() + index,
      startedAt: null,
      completedAt: null,
      workLogs: [],
      statusHistory: [{
        date: formatNowBr(),
        from: 'Planning Poker',
        to: 'Backlog',
        by: `${getUser().name} (${getUser().role})`,
        note: extraNote || `Importado do Planning Poker (${sp} SP / ${planned}h)`
      }],
      alertedLevels: [],
      blockType: '',
      blockReason: '',
      prevStatus: ''
    };
  }

  function applyPokerEstimatesToBacklog(payload, { silent = false } = {}) {
    if (!payload) return 0;

    let list = [];
    if (Array.isArray(payload)) {
      list = payload;
    } else if (Array.isArray(payload.items)) {
      list = payload.items;
    } else if (Array.isArray(payload.estimates)) {
      list = payload.estimates;
    } else if (typeof payload === 'object') {
      list = Object.entries(payload).map(([k, v]) => ({
        id: v?.id || k,
        ...(typeof v === 'object' ? v : { title: String(v) })
      }));
    }

    const validItems = list.filter(it => it && (it.title || it.dmd || it.storyId || it.sp !== undefined || it.estimate !== undefined));
    if (!validItems.length) {
      if (!silent) toast('Nenhuma estimativa encontrada no Planning Poker.', 'info');
      return 0;
    }

    let importedCount = 0;
    state.cards = Array.isArray(state.cards) ? state.cards : [];

    validItems.forEach((raw, idx) => {
      const mapped = mapPokerItemToBacklogCard(raw, idx);
      const existingIdx = state.cards.findIndex(c =>
        (raw.id && c.id === 'c_pk_' + raw.id) ||
        (mapped.dmd && c.dmd.toLowerCase() === mapped.dmd.toLowerCase() && c.status === 'backlog')
      );

      if (existingIdx >= 0) {
        const current = state.cards[existingIdx];
        state.cards[existingIdx] = {
          ...current,
          title: mapped.title || current.title,
          sp: mapped.sp || current.sp,
          planned: mapped.planned || current.planned,
          originalPlanned: mapped.planned || current.originalPlanned,
          assigneeId: mapped.assigneeId !== 'UNASSIGNED' ? mapped.assigneeId : current.assigneeId,
          sei: mapped.sei || current.sei,
          reqDoc: mapped.reqDoc || current.reqDoc,
          pokerMeta: { ...(current.pokerMeta || {}), ...mapped.pokerMeta }
        };
      } else {
        state.cards.unshift(mapped);
      }
      importedCount += 1;
    });

    if (importedCount > 0) {
      saveState();
      if (currentUserId) renderAll();
      if (!silent) {
        SoundFX.chime();
        toast(`${importedCount} estimativa(s) do Planning Poker enviada(s) para o Backlog!`, 'success');
      }
    }

    return importedCount;
  }

  async function pullPlanningPokerInbox({ clearAfterImport = true, silent = true } = {}) {
    const endpoint = getPokerInboxEndpoint();
    if (!endpoint) return 0;

    try {
      const res = await fetch(`${endpoint}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return 0;
      const data = await res.json();
      if (!data) return 0;

      const count = applyPokerEstimatesToBacklog(data, { silent });
      if (count > 0 && clearAfterImport) {
        await fetch(endpoint, { method: 'DELETE' }).catch(() => {});
      }
      return count;
    } catch (e) {
      return 0;
    }
  }

  window.receivePlanningPokerEstimates = (data) => applyPokerEstimatesToBacklog(data, { silent: false });

  async function pullFirebaseState() {
    const base = getFirebaseBaseUrl();
    if (!base) return;
    try {
      const res = await fetch(`${base}/portal_operacoes_state.json?t=${Date.now()}`, { cache: 'no-store' });
      if (res.status === 404) {
        setSyncIndicator(true, 'Online (Inicializando...)');
        await pushFirebaseState();
        await pullPlanningPokerInbox({ clearAfterImport: true, silent: false });
        return;
      }
      if (!res.ok) {
        setSyncIndicator(false, 'LocalStorage');
        return;
      }
      const remote = await res.json();
      setSyncIndicator(true, 'Online (Firebase)');
      if (!remote || typeof remote !== 'object') {
        await pushFirebaseState();
        await pullPlanningPokerInbox({ clearAfterImport: true, silent: false });
        return;
      }
      const remoteComparable = {
        activeSprintId: remote.activeSprintId,
        sprints: remote.sprints,
        cards: remote.cards,
        cascadeItems: remote.cascadeItems || [],
        detailedLogs: remote.detailedLogs,
        workflow: remote.workflow,
        users: remote.users,
        billingManualRows: remote.billingManualRows,
        billingByCard: remote.billingByCard,
        billingPermissions: remote.billingPermissions,
        notifications: remote.notifications,
        config: remote.config,
        resourceContractHours: remote.resourceContractHours || {},
        monthlyContractHours: remote.monthlyContractHours || {}
      };
      const sig = JSON.stringify(remoteComparable);
      if (sig) {
        const mergedCfg = {
          ...remote.config,
          firebaseJson: state.config.firebaseJson || remote.config?.firebaseJson || DEFAULT_FIREBASE_URL
        };
        const previousSprintId = state.activeSprintId;
        const keepLocalSprintId = (Date.now() - Math.max(lastLocalEditAt, window.__lastLocalUserEditAt || 0) < 30000)
  ? state.activeSprintId
  : null;
        state = normalizeStateSchema({ ...remote, config: mergedCfg });
if (keepLocalSprintId && state.sprints.some(s => s.id === keepLocalSprintId)) {
  state.activeSprintId = keepLocalSprintId;
}
        const remoteSprintId = remote.activeSprintId;
        const hasRemoteSprint = Boolean(remoteSprintId && state.sprints.some(s => s.id === remoteSprintId));
        if (!keepLocalSprintId && hasRemoteSprint) {
          state.activeSprintId = remoteSprintId;
        }

        const sprintChanged = hasRemoteSprint && previousSprintId !== state.activeSprintId;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

        if (sig !== lastRemoteSignature || sprintChanged) {
          lastRemoteSignature = sig;
          const spSel = $('#sprint-select');
          if (spSel) spSel.value = state.activeSprintId;
          if (currentUserId) renderAll();
        }
      }
      await pullPlanningPokerInbox({ clearAfterImport: true, silent: false });
    } catch (e) {
      setSyncIndicator(false, 'LocalStorage');
    }
  }

  function initFirebaseSync() {
    if (firebaseSyncTimer) {
      clearInterval(firebaseSyncTimer);
      firebaseSyncTimer = null;
    }
    const base = getFirebaseBaseUrl();
    if (!base) {
      setSyncIndicator(false, 'LocalStorage');
      return;
    }
    pullFirebaseState();
    pullPlanningPokerInbox({ clearAfterImport: true, silent: false });
    firebaseSyncTimer = setInterval(pullFirebaseState, 8000);
  }

  function saveState() {
    try {
      lastLocalEditAt = Math.max(lastLocalEditAt, window.__lastLocalUserEditAt || 0, Date.now());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Erro ao salvar no localStorage:', e);
    }
    pushFirebaseState();
  }

  const SoundFX = window.SoundFX || {
    enabled: true,
    toggle() { this.enabled = !this.enabled; return this.enabled; },
    chime() {},
    drop() {},
    denied() {},
    critical() {},
    celebrate() {}
  };

  function getUsers() {
    return state.users || DEFAULT_USERS;
  }

  function getUser(uid = currentUserId) {
    return getUsers().find(u => u.id === uid) || getUsers()[0];
  }

  function isPM(uid = currentUserId) {
    return getUser(uid)?.role === 'PM';
  }

  function hasAnyRole(roles, uid = currentUserId) {
    const u = getUser(uid);
    return !!u && Array.isArray(roles) && roles.includes(u.role);
  }

  function canAccessModule(mod, uid = currentUserId) {
    const u = getUser(uid);
    if (!u || u.active === false) return false;
    if (u.role === 'PM' || u.role === 'LT') return true;
    if (mod === 'billing') {
      const ops = state.billingPermissions?.operators || [];
      const crs = state.billingPermissions?.manualCreators || [];
      if (ops.includes(u.id) || crs.includes(u.id)) return true;
    }
    const mods = Array.isArray(u.modules) ? u.modules : (ROLE_DEFAULT_MODULES[u.role] || []);
    return mods.includes(mod);
  }

  function canOperateBilling(uid = currentUserId) {
    const u = getUser(uid);
    if (!u || u.active === false) return false;
    if (u.role === 'PM' || u.role === 'LT') return true;
    return (state.billingPermissions?.operators || []).includes(u.id);
  }

  function canCreateManualBilling(uid = currentUserId) {
    const u = getUser(uid);
    if (!u || u.active === false) return false;
    if (u.role === 'PM') return true;
    return (state.billingPermissions?.manualCreators || []).includes(u.id);
  }

  function getTechUsers() {
    return getUsers().filter(u => u.active !== false && ['DEV', 'LT', 'QA', 'REQ'].includes(u.role));
  }

  function getDevUsers() {
    return getUsers().filter(u => u.active !== false && u.role === 'DEV');
  }

  function getWorkflow() {
    return state.workflow || DEFAULT_WORKFLOW;
  }

  function getCol(id) {
    return getWorkflow().find(c => c.id === id);
  }

  function getSprint(id = state.activeSprintId) {
    return state.sprints.find(s => s.id === id) || state.sprints[0];
  }
function countSprintWorkDays(startIso, endIso) {
    if (!startIso || !endIso || !startIso.includes('-') || !endIso.includes('-')) return null;
    const [sy, sm, sd] = startIso.split('-').map(Number);
    const [ey, em, ed] = endIso.split('-').map(Number);
    const cur = new Date(sy, sm - 1, sd, 12, 0, 0);
    const end = new Date(ey, em - 1, ed, 12, 0, 0);
    if (Number.isNaN(cur.getTime()) || Number.isNaN(end.getTime()) || end < cur) return null;

    let days = 0;
    while (cur <= end) {
      if (!isNonWorkingDay(cur)) days += 1;
      cur.setDate(cur.getDate() + 1);
    }
    return days;
  }

  function computeSprintScheduleCapacity(sp = getSprint()) {
    if (!sp) {
      return { workDays: 10, baseHours: 10 * PRODUCTIVE_HOURS_PER_DAY };
    }
    const countedDays = countSprintWorkDays(sp.startDate, sp.endDate);
    const workDays = (typeof countedDays === 'number' && countedDays > 0)
      ? countedDays
      : Math.max(1, parseInt(sp.workDays, 10) || 10);

    const computedBase = +(workDays * PRODUCTIVE_HOURS_PER_DAY).toFixed(1);
    const hasManualOverride = typeof sp.baseHoursManual === 'number' && sp.baseHoursManual > 0;
    const baseHours = hasManualOverride
      ? +sp.baseHoursManual.toFixed(1)
      : (typeof sp.baseHours === 'number' && sp.baseHours > 0 ? +sp.baseHours.toFixed(1) : computedBase);

    return { workDays, computedBase, baseHours };
  }

function getSprintBaseHours(sp = getSprint()) {
    return computeSprintScheduleCapacity(sp).baseHours;
  }

  function getSprintCards(sprintId = state.activeSprintId) {
    return state.cards.filter(c => c.sprintId === sprintId);
  }

  function getBacklogCards() {
    return state.cards.filter(c => !c.sprintId || c.status === 'backlog');
  }

  function getSprintDetailedLogs(sprintId = state.activeSprintId) {
    if (!state.detailedLogs[sprintId]) state.detailedLogs[sprintId] = [];
    return state.detailedLogs[sprintId];
  }

  function getUserRoutineHours(userId, sprintId = state.activeSprintId) {
    return getSprintDetailedLogs(sprintId)
      .filter(l => l.userId === userId && l.type === 'ROTINA')
      .reduce((acc, l) => acc + (parseFloat(l.hours) || 0), 0);
  }

  const BR_SP_HOLIDAYS = new Set([
    '2026-12-25',
    '2027-01-01'
  ]);

  function isNonWorkingDay(dt) {
    const dow = dt.getDay();
    if (dow === 0 || dow === 6) return true;
    const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    return BR_SP_HOLIDAYS.has(iso);
  }

  function ensureResourceContractHours() {
    state.resourceContractHours = state.resourceContractHours && typeof state.resourceContractHours === 'object'
      ? state.resourceContractHours
      : {};
    return state.resourceContractHours;
  }
function countMonthWorkDays(yearMonth) {
    if (!yearMonth || !/^\d{4}-\d{2}$/.test(yearMonth)) return 0;
    const [y, m] = yearMonth.split('-').map(Number);
    const cur = new Date(y, m - 1, 1, 12, 0, 0);
    const end = new Date(y, m, 0, 12, 0, 0);
    let days = 0;
    while (cur <= end) {
      if (!isNonWorkingDay(cur)) days += 1;
      cur.setDate(cur.getDate() + 1);
    }
    return days;
  }

  function getSprintMonthlyProratedHours(userId, sp, monthlyMap) {
    if (!sp?.startDate || !sp?.endDate || !monthlyMap) return null;
    const [sy, sm, sd] = sp.startDate.split('-').map(Number);
    const [ey, em, ed] = sp.endDate.split('-').map(Number);
    const cur = new Date(sy, sm - 1, sd, 12, 0, 0);
    const end = new Date(ey, em - 1, ed, 12, 0, 0);
    if (Number.isNaN(cur.getTime()) || Number.isNaN(end.getTime()) || end < cur) return null;

    const sprintWorkDaysByMonth = new Map();
    while (cur <= end) {
      if (!isNonWorkingDay(cur)) {
        const ym = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}`;
        sprintWorkDaysByMonth.set(ym, (sprintWorkDaysByMonth.get(ym) || 0) + 1);
      }
      cur.setDate(cur.getDate() + 1);
    }

    let totalProrated = 0;
    let matchedAny = false;

    for (const [ym, sprintDays] of sprintWorkDaysByMonth.entries()) {
      const monthHours = parseFloat(monthlyMap[ym]);
      if (!Number.isFinite(monthHours) || monthHours < 0) continue;
      const monthWorkDays = countMonthWorkDays(ym);
      if (monthWorkDays <= 0) continue;
      matchedAny = true;
      totalProrated += monthHours * (sprintDays / monthWorkDays);
    }

    return matchedAny ? +totalProrated.toFixed(1) : null;
  }
  function getResourceContractHours(userId, sp = getSprint()) {
    const sprintBase = getSprintBaseHours(sp);
    const hasExplicitOverride =
      !!sp?.hasDevContractOverride?.[userId] &&
      typeof sp?.devContractHours?.[userId] === 'number' &&
      Number.isFinite(sp.devContractHours[userId]) &&
      sp.devContractHours[userId] >= 0;

    if (hasExplicitOverride) {
      return +sp.devContractHours[userId].toFixed(1);
    }

    const monthlyMap = state.monthlyContractHours?.[userId];
    const hasMonthlyEntries =
      !!monthlyMap &&
      typeof monthlyMap === 'object' &&
      Object.values(monthlyMap).some(v => typeof v === 'number' && Number.isFinite(v) && v >= 0);

    if (hasMonthlyEntries && sp?.startDate && sp?.endDate && typeof getSprintMonthlyProratedHours === 'function') {
      const prorated = getSprintMonthlyProratedHours(userId, sp, monthlyMap);
      if (typeof prorated === 'number' && Number.isFinite(prorated) && prorated > 0) {
        const capped = Math.min(sprintBase, +prorated.toFixed(1));
        return +capped.toFixed(1);
      }
    }

    return sprintBase;
  }
  function setResourceContractHours(userId, hours, { sprintId = null } = {}) {
    const val = Math.max(0, parseFloat(hours) || 0);
    if (sprintId) {
      const sp = getSprint(sprintId);
      if (sp) {
        sp.devContractHours = sp.devContractHours || {};
        sp.devContractHours[userId] = +val.toFixed(1);
      }
    } else {
      ensureResourceContractHours()[userId] = +val.toFixed(1);
    }
    saveState();
  }

  function getCardExecutedInSprint(card, sprintId) {
    const logs = Array.isArray(state.detailedLogs?.[sprintId]) ? state.detailedLogs[sprintId] : [];
    const fromLogs = logs
      .filter(l => l.type === 'DEMANDA' && l.cardId === card.id)
      .reduce((acc, l) => acc + (parseFloat(l.hours) || 0), 0);

    if (fromLogs > 0) return +fromLogs.toFixed(1);
    if (card.sprintId === sprintId) {
      return +(parseFloat(card.executed) || parseFloat(card.initialExecuted) || 0).toFixed(1);
    }
    return 0;
  }

  function getUserCapacityStats(userId, sprintId = state.activeSprintId) {
    const sp = getSprint(sprintId);
    const baseHours = getResourceContractHours(userId, sp);
    const bh = parseFloat(sp?.bh?.[userId]) || 0;
    const capNet = Math.max(0, +(baseHours - bh * PRODUCTIVE_HOURS_PER_DAY).toFixed(1));

    const initialExcludedStatuses = new Set(['backlog', 'afazer', 'pronto_para_dev']);
    const sprintCards = getSprintCards(sprintId);
    const sprintLogs = Array.isArray(state.detailedLogs?.[sprintId]) ? state.detailedLogs[sprintId] : [];

    const userCards = sprintCards.filter(c => {
      if (c.assigneeId !== userId) return false;
      if (initialExcludedStatuses.has(c.status)) return false;

      const execInSprint = getCardExecutedInSprint(c, sprintId);
      if (c.status === 'cancelado') return execInSprint > 0;
      return true;
    });

    const loggedCardIds = new Set(
      sprintLogs
        .filter(l => l.type === 'DEMANDA' && l.userId === userId && l.cardId)
        .map(l => l.cardId)
    );

    const extraLoggedCards = (state.cards || []).filter(c =>
      loggedCardIds.has(c.id) && !userCards.some(uc => uc.id === c.id)
    );

    const cas = getCascadeSprintHoursForUser(userId, sprintId);
    const execRoutine = +getUserRoutineHours(userId, sprintId).toFixed(1);

    let plannedCards = cas.planned;
    let execCards = cas.executed;
    let pendCards = cas.pending;
    let runningLoad = execCards + pendCards + execRoutine;
    let overflowExcess = 0;

    extraLoggedCards.forEach(c => {
      const logHours = sprintLogs
        .filter(l => l.type === 'DEMANDA' && l.userId === userId && l.cardId === c.id)
        .reduce((acc, l) => acc + (parseFloat(l.hours) || 0), 0);
      execCards += logHours;
      runningLoad += logHours;
    });

    userCards.forEach(c => {
      const p = Math.max(0, parseFloat(c.planned) || 0);
      const ex = getCardExecutedInSprint(c, sprintId);
      const isCancelled = c.status === 'cancelado';
      const isCompleted = c.status === 'concluido';

      const overflowCut = (c.overflowToNextSprint && !isCancelled && !isCompleted)
        ? Math.min(p, Math.max(0, parseFloat(c.overflowHours) || 0))
        : 0;

      const effPlanned = Math.max(0, +(p - overflowCut).toFixed(1));
      const rem = (isCompleted || isCancelled) ? 0 : Math.max(0, +(effPlanned - ex).toFixed(1));

      let cardOverflow = overflowCut;
      let effRem = rem;

      if (c.overflowToNextSprint && !isCancelled && !isCompleted) {
        const projected = runningLoad + ex + rem;
        if (projected > capNet) {
          const excess = +(projected - capNet).toFixed(1);
          effRem = Math.max(0, +(rem - excess).toFixed(1));
          cardOverflow = +(overflowCut + excess).toFixed(1);
          runningLoad = capNet;
        } else {
          runningLoad = projected;
        }
      } else {
        runningLoad += ex + rem;
      }

      overflowExcess += cardOverflow;
      plannedCards += effPlanned;
      execCards += ex;
      pendCards += effRem;
    });

    const execTotal = +(execCards + execRoutine).toFixed(1);
    const saldo = +(capNet - execTotal - pendCards).toFixed(1);

    return {
      baseHours,
      bh,
      capNet,
      plannedCards: +plannedCards.toFixed(1),
      execCards: +execCards.toFixed(1),
      pendCards: +pendCards.toFixed(1),
      execRoutine,
      execTotal,
      saldo,
      overflowExcess: +overflowExcess.toFixed(1)
    };
  }

  function getUnifiedResourceAvailability(userId, sprintId = state.activeSprintId) {
    const sp = getSprint(sprintId);
    const st = getUserCapacityStats(userId, sp?.id);
    const totalCommitted = +(st.execCards + st.execRoutine + st.pendCards).toFixed(1);
    const availableHours = Math.max(0, +(st.capNet - totalCommitted).toFixed(1));
    const overloadHours = Math.max(0, +(totalCommitted - st.capNet).toFixed(1));

    return {
      contractHours: st.baseHours,
      capNet: st.capNet,
      totalCommitted,
      availableHours,
      overloadHours
    };
  }
  function formatDateBr(iso) {
    if (!iso || !iso.includes('-')) return iso || '—';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function formatNowBr() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, '0');
    const mi = String(now.getMinutes()).padStart(2, '0');
    return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
  }

  function isValidProdespLink(url) {
    if (!url) return false;
    return /^https?:\/\/.+/i.test(url.trim());
  }

  function getCardDoc(card) {
    if (!card || !card.reqDoc) return null;
    if (typeof card.reqDoc === 'string' && isValidProdespLink(card.reqDoc)) {
      return { title: 'Documento SharePoint', url: card.reqDoc };
    }
    if (typeof card.reqDoc === 'object' && isValidProdespLink(card.reqDoc.url)) {
      return card.reqDoc;
    }
    return null;
  }

  function buildDocObject(url, title) {
    const u = getUser();
    return {
      title: (title || '').trim() || 'Especificação SharePoint / OneDrive',
      url: url.trim(),
      uploadedBy: u ? u.name : 'Equipe',
      uploadedAt: formatNowBr()
    };
  }

  function toast(msg, type = 'info') {
    const container = $('#toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3600);
  }

  function notify(title, body, level = 'info') {
    state.notifications = state.notifications || [];
    state.notifications.unshift({
      id: 'n_' + Date.now() + Math.random().toString(16).slice(2, 6),
      date: formatNowBr(),
      title,
      body,
      level
    });
    if (state.notifications.length > 60) state.notifications.length = 60;
    saveState();
    renderNotifications();
    renderHeaderAndUser();
  }

  function checkHourAlerts(card, prevExec) {
    if (!card || !card.planned || card.planned <= 0) return;
    const pct = Math.round(((card.executed || 0) / card.planned) * 100);
    const prevPct = Math.round(((prevExec || 0) / card.planned) * 100);
    card.alertedLevels = card.alertedLevels || [];

    if (pct >= 100 && prevPct < 100 && !card.alertedLevels.includes(100)) {
      card.alertedLevels.push(100);
      SoundFX.critical();
      notify(`🚨 Estouro de Horas (100%+) — ${card.dmd}`, `${card.title} atingiu ${card.executed}h de ${card.planned}h planejadas (${pct}%).`, 'danger');
    } else if (pct >= 75 && prevPct < 75 && !card.alertedLevels.includes(75)) {
      card.alertedLevels.push(75);
      SoundFX.critical();
      notify(`⚠️ Alerta 75% de Horas — ${card.dmd}`, `${card.title} consumiu ${card.executed}h de ${card.planned}h (${pct}%).`, 'warn');
    }
  }

  function applySavedTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) || 'dark';
    document.body.classList.toggle('light-mode', saved === 'light');
    const btn = $('#btn-theme-toggle');
    if (btn) btn.textContent = saved === 'light' ? '🌙 Dark' : '☀️ Light';
  }

  function toggleTheme() {
    const isLight = document.body.classList.toggle('light-mode');
    localStorage.setItem(THEME_STORAGE_KEY, isLight ? 'light' : 'dark');
    const btn = $('#btn-theme-toggle');
    if (btn) btn.textContent = isLight ? '🌙 Dark' : '☀️ Light';
    SoundFX.drop();
  }

  function renderNotifications() {
    const list = $('#notifications-list');
    if (!list) return;
    const items = state.notifications || [];
    if (!items.length) {
      list.innerHTML = '<div class="hint">Nenhum aviso registrado.</div>';
      return;
    }
    list.innerHTML = items.map(n => `
      <div class="notif-item ${n.level === 'warn' ? 'warn' : n.level === 'danger' ? 'danger' : ''}">
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <strong>${n.title}</strong>
          <span class="hint">${n.date}</span>
        </div>
        <div style="margin-top:4px;font-size:12px;">${n.body}</div>
      </div>
    `).join('');
  }

  function ensureFirstPasswordModal() {
    if ($('#modal-force-password')) return;
    const div = document.createElement('div');
    div.id = 'modal-force-password';
    div.className = 'modal-backdrop hidden';
    div.innerHTML = `
      <div class="modal-card glass">
        <div class="modal-header">
          <h3>🔐 Alteração Obrigatória de Senha</h3>
        </div>
        <form id="form-force-password">
          <p class="hint" style="margin-bottom:12px;">Este é o seu primeiro acesso (ou sua senha foi resetada pelo administrador). Defina uma nova senha pessoal para continuar.</p>
          <div class="form-group">
            <label>Nova Senha (mínimo 6 caracteres) *</label>
            <input type="password" id="fp-new-pass" class="input-dark" minlength="6" required />
          </div>
          <div class="form-group">
            <label>Confirmar Nova Senha *</label>
            <input type="password" id="fp-confirm-pass" class="input-dark" minlength="6" required />
          </div>
          <div id="fp-error" class="alert-error hidden"></div>
          <div class="modal-footer">
            <button type="submit" class="btn-primary">Salvar Nova Senha</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(div);

    $('#form-force-password').addEventListener('submit', (e) => {
      e.preventDefault();
      const p1 = $('#fp-new-pass').value;
      const p2 = $('#fp-confirm-pass').value;
      const err = $('#fp-error');
      err.classList.add('hidden');
      if (p1.length < 6) {
        err.textContent = 'A senha deve ter pelo menos 6 caracteres.';
        err.classList.remove('hidden');
        return;
      }
      if (p1 !== p2) {
        err.textContent = 'As senhas não conferem.';
        err.classList.remove('hidden');
        return;
      }
      if (p1 === 'prodesp123') {
        err.textContent = 'Escolha uma senha diferente da senha padrão inicial.';
        err.classList.remove('hidden');
        return;
      }
      const u = getUser();
      if (u) {
        u.pass = p1;
        u.mustChangePassword = false;
        saveState();
      }
      $('#modal-force-password').classList.add('hidden');
      SoundFX.celebrate();
      toast('Senha atualizada com sucesso!', 'success');
    });
  }

  function openForcePasswordIfNeeded() {
    const u = getUser();
    if (!u || !u.mustChangePassword) return;
    ensureFirstPasswordModal();
    $('#fp-new-pass').value = '';
    $('#fp-confirm-pass').value = '';
    $('#fp-error').classList.add('hidden');
    $('#modal-force-password').classList.remove('hidden');
  }

  function renderUserManagementSection() {
    const box = $('#user-management-box');
    if (!box) return;
    if (!isPM()) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');

    const users = getUsers();
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        <div>
          <h3>👥 Gestão de Usuários, Perfis & Permissões de Módulos</h3>
          <p class="hint">Cadastre novos integrantes, defina perfil, resete senha (exigirá troca no próximo login) e marque os módulos liberados.</p>
        </div>
      </div>

      <form id="form-new-user" class="glass" style="padding:14px;margin-bottom:14px;">
        <div class="grid-3">
          <div class="form-group">
            <label>Nome Completo *</label>
            <input type="text" id="nu-name" class="input-dark" placeholder="Ex: Mariana Oliveira" required />
          </div>
          <div class="form-group">
            <label>E-mail Corporativo *</label>
            <input type="email" id="nu-email" class="input-dark" placeholder="mariana.oliveira@prodesp.sp.gov.br" required />
          </div>
          <div class="form-group">
            <label>Perfil *</label>
            <select id="nu-role" class="select-dark">
              <option value="DEV">DEV — Desenvolvedor</option>
              <option value="LT">LT — Líder Técnica</option>
              <option value="REQ">REQ — Requisitos</option>
              <option value="QA">QA — Qualidade / Testes</option>
              <option value="STAKEHOLDER">STAKEHOLDER — Gestão / Detran</option>
              <option value="PM">PM — Gerente de Projetos</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Módulos Liberados</label>
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:4px;">
            ${ALL_MODULES.map(m => `
              <label class="checkbox-inline" style="margin-top:0;">
                <input type="checkbox" class="nu-mod-cb" value="${m}" ${ROLE_DEFAULT_MODULES.DEV.includes(m) ? 'checked' : ''} />
                <span>${MODULE_LABELS[m]}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <button type="submit" class="btn-primary">+ Cadastrar Usuário (Senha inicial: prodesp123)</button>
      </form>

      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nome / E-mail</th>
              <th>Perfil</th>
              <th>Módulos Acessíveis</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(u => `
              <tr data-uid="${u.id}">
                <td>
                  <strong>${u.name}</strong>
                  <div class="hint">${u.email || '—'}</div>
                </td>
                <td>
                  <select class="select-dark um-role-sel" ${u.id === 'u_abner' ? 'disabled' : ''}>
                    ${['PM', 'LT', 'REQ', 'DEV', 'QA', 'STAKEHOLDER'].map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}
                  </select>
                </td>
                <td>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;max-width:440px;">
                    ${ALL_MODULES.map(m => `
                      <label class="checkbox-inline" style="margin-top:0;font-size:11px;">
                        <input type="checkbox" class="um-mod-cb" data-mod="${m}" ${canAccessModule(m, u.id) ? 'checked' : ''} ${u.role === 'PM' ? 'disabled' : ''} />
                        <span>${MODULE_LABELS[m].split(' ')[0]}</span>
                      </label>
                    `).join('')}
                  </div>
                </td>
                <td>
                  <span class="badge ${u.active !== false ? 'badge-gmud' : 'badge-sei-miss'}">${u.active !== false ? 'Ativo' : 'Inativo'}</span>
                  ${u.mustChangePassword ? '<div class="hint" style="color:var(--amber);">1º acesso pendente</div>' : ''}
                </td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn-secondary um-reset-pass" style="padding:4px 8px;font-size:11px;">Resetar Senha</button>
                    ${u.id !== 'u_abner' ? `<button type="button" class="btn-danger um-toggle-active" style="padding:4px 8px;font-size:11px;">${u.active !== false ? 'Inativar' : 'Ativar'}</button>` : ''}
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    $('#nu-role')?.addEventListener('change', (e) => {
      const defaults = ROLE_DEFAULT_MODULES[e.target.value] || [];
      box.querySelectorAll('.nu-mod-cb').forEach(cb => {
        cb.checked = defaults.includes(cb.value);
      });
    });

    $('#form-new-user')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#nu-name').value.trim();
      const email = $('#nu-email').value.trim().toLowerCase();
      const role = $('#nu-role').value;
      const modules = Array.from(box.querySelectorAll('.nu-mod-cb:checked')).map(cb => cb.value);

      if (!name || !email) return;
      if (users.some(x => (x.email || '').toLowerCase() === email)) {
        SoundFX.denied();
        return toast('Já existe um usuário com este e-mail.', 'error');
      }

      const newUser = {
        id: 'u_' + Date.now(),
        name,
        role,
        email,
        pass: 'prodesp123',
        mustChangePassword: true,
        active: true,
        modules: modules.length ? modules : [...(ROLE_DEFAULT_MODULES[role] || ['board'])]
      };

      state.users.push(newUser);
      saveState();
      SoundFX.chime();
      toast(`Usuário ${name} cadastrado! Senha inicial: prodesp123`, 'success');
      renderAll();
    });

    box.querySelectorAll('tr[data-uid]').forEach(tr => {
      const uid = tr.dataset.uid;
      const targetUser = state.users.find(x => x.id === uid);
      if (!targetUser) return;

      tr.querySelector('.um-role-sel')?.addEventListener('change', (e) => {
        targetUser.role = e.target.value;
        targetUser.modules = [...(ROLE_DEFAULT_MODULES[targetUser.role] || ['board'])];
        saveState();
        SoundFX.drop();
        renderAll();
      });

      tr.querySelectorAll('.um-mod-cb').forEach(cb => {
        cb.addEventListener('change', () => {
          const mod = cb.dataset.mod;
          const setMods = new Set(targetUser.modules || []);
          if (cb.checked) setMods.add(mod);
          else setMods.delete(mod);
          targetUser.modules = Array.from(setMods);
          saveState();
          SoundFX.drop();
          renderHeaderAndUser();
        });
      });

      tr.querySelector('.um-reset-pass')?.addEventListener('click', () => {
        targetUser.pass = 'prodesp123';
        targetUser.mustChangePassword = true;
        saveState();
        SoundFX.chime();
        toast(`Senha de ${targetUser.name} resetada para prodesp123.`, 'info');
        renderUserManagementSection();
      });
      tr.querySelector('.um-toggle-active')?.addEventListener('click', () => {
        targetUser.active = targetUser.active === false;
        saveState();
        SoundFX.drop();
        toast(`${targetUser.name} agora está ${targetUser.active ? 'Ativo' : 'Inativo'}.`, 'info');
        renderAll();
      });
    });
  }
function renderMonthlyContractHoursSection() {
    const box = $('#monthly-contract-hours-box');
    if (!box) return;
    if (!isPM()) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');

    state.monthlyContractHours = state.monthlyContractHours && typeof state.monthlyContractHours === 'object'
      ? state.monthlyContractHours
      : {};

    const users = getUsers().filter(u => u.active !== false && ['DEV', 'LT', 'QA', 'REQ'].includes(u.role));
    const defaultYm = (getSprint()?.startDate || getTodayIsoLocal()).slice(0, 7);

    const rows = [];
    Object.entries(state.monthlyContractHours).forEach(([uid, map]) => {
      if (!map || typeof map !== 'object') return;
      const u = getUsers().find(x => x.id === uid);
      Object.entries(map).forEach(([ym, hrs]) => {
        if (typeof hrs === 'number' && Number.isFinite(hrs) && hrs >= 0) {
          rows.push({ uid, name: u ? u.name : uid, role: u?.role || '—', ym, hrs });
        }
      });
    });
    rows.sort((a, b) => b.ym.localeCompare(a.ym) || a.name.localeCompare(b.name));

    box.innerHTML = `
      <div style="margin-bottom:12px;">
        <h3>⏱️ Carga Mensal por Colaborador (Parcialidade / Ex.: 40h)</h3>
        <p class="hint">Define o teto mensal (YYYY-MM) para rateio automático nas Sprints e Cascata, sem mexer na coluna BASE da tabela.</p>
      </div>

      <form id="form-monthly-contract-hours" class="glass" style="padding:14px;margin-bottom:14px;">
        <div class="grid-3">
          <div class="form-group">
            <label>Colaborador *</label>
            <select id="mch-user" class="select-dark">
              ${users.map(u => `<option value="${u.id}">${u.name} (${u.role})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Mês (YYYY-MM) *</label>
            <input type="month" id="mch-ym" class="input-dark" value="${defaultYm}" required />
          </div>
          <div class="form-group">
            <label>Horas no Mês *</label>
            <input type="number" id="mch-hours" class="input-dark" min="0" step="0.5" placeholder="Ex: 40" required />
          </div>
        </div>
        <button type="submit" class="btn-primary">Salvar Carga Mensal</button>
      </form>

      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Colaborador</th>
              <th>Mês</th>
              <th>Horas/Mês</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(r => `
              <tr data-uid="${r.uid}" data-ym="${r.ym}">
                <td><strong>${r.name}</strong> <span class="hint">(${r.role})</span></td>
                <td>${r.ym}</td>
                <td><strong>${r.hrs}h</strong></td>
                <td><button type="button" class="btn-danger mch-del" style="padding:4px 8px;font-size:11px;">Remover</button></td>
              </tr>
            `).join('') : '<tr><td colspan="4" class="hint">Nenhuma parcialidade mensal cadastrada (todos usam a base da Sprint).</td></tr>'}
          </tbody>
        </table>
      </div>
    `;

    $('#form-monthly-contract-hours')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const uid = $('#mch-user')?.value;
      const ym = $('#mch-ym')?.value;
      const hrs = parseFloat($('#mch-hours')?.value);
      if (!uid || !ym || !Number.isFinite(hrs) || hrs < 0) {
        SoundFX.denied();
        return toast('Informe colaborador, mês e horas válidas.', 'error');
      }
      state.monthlyContractHours[uid] = state.monthlyContractHours[uid] || {};
      state.monthlyContractHours[uid][ym] = +hrs.toFixed(1);
      saveState();
      SoundFX.chime();
      toast(`Carga mensal de ${hrs}h salva para ${ym}.`, 'success');
      renderAll();
    });

    box.querySelectorAll('.mch-del').forEach(btn => {
      btn.addEventListener('click', () => {
        const tr = btn.closest('tr');
        const uid = tr?.dataset.uid;
        const ym = tr?.dataset.ym;
        if (!uid || !ym || !state.monthlyContractHours[uid]) return;
        delete state.monthlyContractHours[uid][ym];
        if (!Object.keys(state.monthlyContractHours[uid]).length) {
          delete state.monthlyContractHours[uid];
        }
        saveState();
        SoundFX.drop();
        toast(`Parcialidade de ${ym} removida.`, 'info');
        renderAll();
      });
    });
  }
  function resetDemoDataForProduction() {
    if (!isPM()) return toast('Apenas o PM pode zerar os dados.', 'error');
    if (!confirm('ATENÇÃO: Isso limpará os cards de demonstração, apontamentos e notificações, mantendo os usuários e a estrutura da Sprint. Continuar?')) return;
    state.cards = [];
    state.detailedLogs = {};
    state.billingManualRows = [];
    state.billingByCard = {};
    state.notifications = [];
    saveState();
    SoundFX.celebrate();
    toast('Base limpa e pronta para uso em produção!', 'success');
    renderAll();
  }

  function renderWorkflowBuilder() {
    const container = $('#workflow-builder-list');
    if (!container) return;
    const wf = getWorkflow();
    const canEdit = isPM();

    container.innerHTML = wf.map((col, idx) => `
      <div class="wf-row-card" data-col-id="${col.id}">
        <div class="wf-row-top">
          <div>
            <strong>${idx + 1}. ${col.label}</strong>
            <span class="hint" style="margin-left:8px;">ID: ${col.id} • Gate: ${col.gate || 'none'}</span>
          </div>
          ${canEdit && !col.system ? `<button type="button" class="btn-danger wf-del-col" data-id="${col.id}">Remover</button>` : ''}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
          ${['PM', 'LT', 'REQ', 'DEV', 'QA'].map(r => `
            <label class="checkbox-inline" style="margin-top:0;font-size:11px;">
              <input type="checkbox" class="wf-role-cb" data-col="${col.id}" data-role="${r}" ${(col.roles || []).includes(r) ? 'checked' : ''} ${!canEdit ? 'disabled' : ''} />
              <span>${r}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.wf-role-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        if (!canEdit) return;
        const col = getCol(cb.dataset.col);
        if (!col) return;
        const setRoles = new Set(col.roles || []);
        if (cb.checked) setRoles.add(cb.dataset.role);
        else setRoles.delete(cb.dataset.role);
        col.roles = Array.from(setRoles);
        saveState();
        SoundFX.drop();
      });
    });

    container.querySelectorAll('.wf-del-col').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!canEdit) return;
        const id = btn.dataset.id;
        if (state.cards.some(c => c.status === id)) {
          return toast('Mova os cards desta coluna antes de removê-la.', 'error');
        }
        state.workflow = state.workflow.filter(c => c.id !== id);
        saveState();
        renderAll();
      });
    });
  }

  function renderHeaderAndUser() {
    const u = getUser();
    if (!u) return;

    const pillRole = $('#user-role-pill');
    if (pillRole) pillRole.textContent = `${u.name} (${u.role})`;

    const roleSel = $('#current-role-select');
    if (roleSel) {
      const canSwitch = isPM();
      roleSel.classList.toggle('hidden', !canSwitch);
      if (canSwitch) {
        roleSel.innerHTML = getUsers()
          .filter(x => x.active !== false)
          .map(x => `<option value="${x.id}" ${x.id === u.id ? 'selected' : ''}>Simular: ${x.name} (${x.role})</option>`)
          .join('');
      }
    }

    $$('.nav-item[data-tab]').forEach(btn => {
      const tab = btn.dataset.tab;
      btn.classList.toggle('hidden', !canAccessModule(tab));
    });

    const activeNav = $('.nav-item[data-tab].active');
    if (activeNav && !canAccessModule(activeNav.dataset.tab)) {
      const firstAllowed = ALL_MODULES.find(m => canAccessModule(m)) || 'board';
      switchTab(firstAllowed);
      return;
    }

    const spSel = $('#sprint-select');
    if (spSel) {
      spSel.innerHTML = state.sprints
        .map(s => `<option value="${s.id}" ${s.id === state.activeSprintId ? 'selected' : ''}>${s.name} (${s.status === 'encerrada' ? 'Encerrada' : 'Ativa'})</option>`)
        .join('');
    }

    const sp = getSprint();
    const spBadge = $('#sprint-status-badge');
    if (spBadge && sp) {
      spBadge.textContent = sp.status === 'encerrada' ? '🔒 Encerrada' : '🟢 Liberada';
      spBadge.className = `badge ${sp.status === 'encerrada' ? 'badge-sei-miss' : 'badge-gmud'}`;
    }

    const spDates = $('#sprint-dates-label');
    if (spDates && sp) {
      spDates.textContent = `${formatDateBr(sp.startDate)} → ${formatDateBr(sp.endDate)} (${getSprintBaseHours(sp)}h/pessoa)`;
    }

    const badgeNotif = $('#badge-notif-count');
    if (badgeNotif) {
      const count = (state.notifications || []).length;
      badgeNotif.textContent = count;
      badgeNotif.classList.toggle('hidden', count === 0);
    }

    const canManageSprint = (isPM() || hasAnyRole(['LT'])) && sp?.status !== 'encerrada';
    $('#btn-close-sprint')?.classList.toggle('hidden', !canManageSprint);
    $('#btn-new-sprint')?.classList.toggle('hidden', !(isPM() || hasAnyRole(['LT'])));
  }

  function renderBoard() {
    const boardEl = $('#kanban-board');
    if (!boardEl) return;

    const sp = getSprint();
    const isLocked = sp?.status === 'encerrada';
    const techUsers = getTechUsers();

    const devFilterSel = $('#filter-dev');
    const selectedDev = devFilterSel?.value || 'ALL';
    if (devFilterSel) {
      devFilterSel.innerHTML = `<option value="ALL">Todos os Devs</option>` +
        techUsers.map(d => `<option value="${d.id}" ${selectedDev === d.id ? 'selected' : ''}>${d.name}</option>`).join('');
    }

    const tagFilter = $('#filter-tag')?.value || 'ALL';
    const hasBoardBacklogCol = getWorkflow().some(col => col.id === 'backlog');
    const boardBacklogCards = hasBoardBacklogCol
      ? getBacklogCards().filter(c => !c.sprintId || c.sprintId === sp.id)
      : [];
    const allSprintCards = [
      ...getSprintCards(sp.id),
      ...boardBacklogCards,
      ...getCascadeBoardCards(sp.id)
    ].filter((card, index, arr) => arr.findIndex(item => item.id === card.id) === index);

    const filteredCards = allSprintCards.filter(c => {
      if (selectedDev !== 'ALL' && c.assigneeId !== selectedDev) return false;
      if (tagFilter === 'BLOCKED' && c.status !== 'bloqueado') return false;
      if (tagFilter === 'NO_SEI' && !!c.sei) return false;
      if (tagFilter === 'CASCADE' && !c.isCascade) return false;
      if (tagFilter === 'TRANSBORDO' && !c.overflowToNextSprint) return false;
      if (tagFilter === 'RISK_75') {
        const pct = c.planned > 0 ? (c.executed / c.planned) * 100 : 0;
        if (pct < 75) return false;
      }
      return true;
    });

    const wf = getWorkflow();
    boardEl.innerHTML = wf.map(col => {
      const colCards = filteredCards.filter(c => c.status === col.id);
      const colSp = colCards.reduce((a, c) => a + (parseFloat(c.sp) || 0), 0);
      const isWipAlert = col.id === 'em_dev' && colCards.length > (state.config.wipLimit || 2) * Math.max(1, getDevUsers().length);

      return `
        <div class="kanban-col glass" data-status="${col.id}">
          <div class="col-header">
            <div class="col-title">
              <span>${col.label}</span>
              <span class="col-count ${isWipAlert ? 'wip-alert' : ''}">${colCards.length}</span>
            </div>
            <span class="hint">${colSp} SP</span>
          </div>
          <div class="col-body" data-status="${col.id}">
            ${colCards.map(c => renderCardHtml(c, isLocked)).join('')}
          </div>
          ${!isLocked && col.id !== 'concluido' && col.id !== 'cancelado'
            ? `<button type="button" class="btn-add-col-card" data-status="${col.id}">+ Adicionar aqui</button>`
            : ''
          }
        </div>
      `;
    }).join('');

    boardEl.querySelectorAll('.btn-add-col-card').forEach(btn => {
      btn.addEventListener('click', () => {
        createTargetStatus = btn.dataset.status;
        openCardModal(null, btn.dataset.status);
      });
    });

    boardEl.querySelectorAll('.kanban-card').forEach(cardEl => {
      cardEl.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        const id = cardEl.dataset.id;
        if (id && id.startsWith('cas_')) {
          openCascadeModal(id);
          return;
        }
        openCardModal(id);
      });

      if (!isLocked) {
        cardEl.addEventListener('dragstart', (e) => {
          cardEl.classList.add('dragging');
          e.dataTransfer.setData('text/plain', cardEl.dataset.id);
        });
        cardEl.addEventListener('dragend', () => {
          cardEl.classList.remove('dragging');
          boardEl.querySelectorAll('.col-body').forEach(b => b.classList.remove('drag-over'));
        });
      }
    });

    if (!isLocked) {
      boardEl.querySelectorAll('.col-body').forEach(colBody => {
        colBody.addEventListener('dragover', (e) => {
          e.preventDefault();
          colBody.classList.add('drag-over');
        });
        colBody.addEventListener('dragleave', () => {
          colBody.classList.remove('drag-over');
        });
        colBody.addEventListener('drop', (e) => {
          e.preventDefault();
          colBody.classList.remove('drag-over');
          const cardId = e.dataTransfer.getData('text/plain');
          const targetStatus = colBody.dataset.status;
          if (cardId && targetStatus) {
            attemptMoveCard(cardId, targetStatus);
          }
        });
      });
    }
  }

  function getCarriedLateMeta(card) {
    const isLate = Boolean(card?.carriedOverLate) && card?.status !== 'concluido' && card?.status !== 'cancelado';
    if (!isLate) {
      return { active: false, cardClass: '', badgeHtml: '', label: '' };
    }

    const delayedSprint = card.delayedFromSprintName || 'Sprint anterior';
    const originSprint = card.originSprintName || delayedSprint;
    const sprintTag = originSprint && originSprint !== delayedSprint
      ? `${delayedSprint} (Origem: ${originSprint})`
      : delayedSprint;
    const label = `Atrasada • ${sprintTag}`;
    const safeTitle = String(card.carryOverNote || label).replace(/"/g, '&quot;');

    return {
      active: true,
      cardClass: 'is-carried-late',
      label,
      badgeHtml: `<span class="badge badge-carried-late" title="${safeTitle}">⏱️ ${label}</span>`
    };
  }

  function renderCardHtml(c, isLocked) {
    const dev = c.assigneeId && c.assigneeId !== 'UNASSIGNED' ? getUser(c.assigneeId) : null;
    const pct = c.planned > 0 ? Math.min(100, Math.round((c.executed / c.planned) * 100)) : 0;
    const isDanger = pct >= 100;
    const isWarn = pct >= 75 && pct < 100;
    const doc = getCardDoc(c);
    const lateMeta = getCarriedLateMeta(c);

    return `
      <div class="kanban-card ${c.status === 'bloqueado' ? 'is-blocked' : ''} ${c.isCascade ? 'is-cascade' : ''} ${c.overflowToNextSprint ? 'is-overflow' : ''} ${lateMeta.cardClass}" data-id="${c.id}" draggable="${!isLocked}">
        <div class="card-top">
          <span class="card-id">${c.dmd}</span>
          <span class="card-sp">${c.sp || 0} SP</span>
        </div>
        <div class="card-title">${c.title}</div>
        <div class="card-badges">
          ${lateMeta.badgeHtml}
          ${c.overflowToNextSprint ? `<span class="badge badge-overflow">⚡ Transbordo → ${c.overflowTargetSprint || 'Próx. Sprint'}</span>` : ''}
          ${c.isCascade ? `<span class="badge badge-cascade">🌊 CASCATA • ${getCascadePhaseLabel(c.cascadePhase)}</span>` : ''}
          ${!c.sei ? '<span class="badge badge-sei-miss">SEM SEI</span>' : `<span class="badge badge-gmud">SEI</span>`}
          ${c.gmud ? `<span class="badge badge-gmud">${c.gmud}</span>` : ''}
          ${doc ? `<a href="${doc.url}" target="_blank" rel="noopener noreferrer" class="badge badge-gmud" style="text-decoration:none;">🔗 DOC</a>` : ''}
          ${c.status === 'bloqueado' ? `<span class="badge badge-ext-block">🔒 ${c.blockType || 'Bloqueado'}</span>` : ''}
          ${isDanger ? '<span class="badge badge-hour-crit">🔥 100%+</span>' : isWarn ? '<span class="badge badge-hour-warn">⚠️ 75%+</span>' : ''}
        </div>
        <div class="card-progress">
          <div class="card-progress-fill ${isDanger ? 'danger' : isWarn ? 'warn' : ''}" style="width:${pct}%"></div>
        </div>
        <div class="card-footer">
          <span>👤 ${dev ? dev.name.split(' ')[0] : 'A definir'}</span>
          <span>⏱️ ${c.executed || 0}h / ${c.planned || 0}h</span>
        </div>
      </div>
    `;
  }

  function attemptMoveCard(cardId, targetStatus) {
    if (cardId && cardId.startsWith('cas_')) {
      const casItem = getCascadeItems().find(x => x.id === cardId);
      if (!casItem) return;
      const spCas = getSprint(casItem.sprintId);
      if (spCas && spCas.status === 'encerrada') {
        SoundFX.denied();
        return toast('Sprint encerrada: movimentações bloqueadas.', 'error');
      }
      if (casItem.status === targetStatus) return;
      const targetCol = getCol(targetStatus);
      casItem.status = targetStatus;
      saveState();
      renderAll();
      SoundFX.chime();
      toast(`${casItem.code || casItem.dmd} (Cascata) → ${targetCol ? targetCol.label : targetStatus}`, 'success');
      return;
    }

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
    if (targetStatus === 'backlog') {
      card.sprintId = null;
    } else if (!card.sprintId) {
      card.sprintId = state.activeSprintId;
    }

    if (!card.startedAt && targetStatus === 'em_dev') {
      card.startedAt = formatNowBr();
    }

    if (targetStatus === 'em_dev') {
      if (!card.startDate) {
        card.startDate = getTodayIsoLocal();
      }
      if (!card.endDate) {
        card.endDate = computeEndDateFromHours(card.startDate, card.planned || 0, card.executed || 0);
      }
      const sprintRef = card.sprintId || state.activeSprintId;
      if (sprintRef) {
        const info = evaluateCardOverflowAndRisk({
          sprintId: sprintRef,
          assigneeId: card.assigneeId,
          planned: card.planned || 0,
          executed: card.executed || 0,
          startDate: card.startDate,
          endDate: card.endDate,
          ignoreCardId: card.id
        });
        if (targetStatus === 'em_dev' && info.isHighRisk) {
          const accepted = promptOverflowDecision(info, card.title);
          card.overflowToNextSprint = accepted;
          card.overflowHours = accepted ? info.overflowHours : 0;
          card.overflowTargetSprint = accepted ? info.nextSprintName : '';
        }
      }
    }

    if (targetStatus !== 'em_dev') {
      clearCardOverflow(card);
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
    if ($('#gate-cancel-reason')) $('#gate-cancel-reason').value = '';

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

  function syncCardEndDateAuto() {
    const startInp = $('#card-start-date');
    const endInp = $('#card-end-date');
    const plannedVal = parseFloat($('#card-planned')?.value) || 0;
    const executedVal = parseFloat($('#card-executed')?.value) || 0;
    if (!startInp || !endInp) return;

    const baseStart = startInp.value || getTodayIsoLocal();
    if (!startInp.value && $('#card-status')?.value === 'em_dev') {
      startInp.value = baseStart;
    }
    if (!endInp.dataset.manualEdited && startInp.value) {
      endInp.value = computeEndDateFromHours(startInp.value, plannedVal, executedVal);
    }
  }

  function getTodayIsoLocal() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addBusinessDaysIso(startIso, businessDays) {
    if (!startIso) return getTodayIsoLocal();
    const parts = String(startIso).split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return startIso;

    const dt = new Date(parts[0], parts[1] - 1, parts[2] || 1);
    let remaining = Math.max(0, Math.ceil(businessDays));

    while (remaining > 0) {
      dt.setDate(dt.getDate() + 1);
      const day = dt.getDay();
      if (day !== 0 && day !== 6) {
        remaining -= 1;
      }
    }

    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function computeEndDateFromHours(startIso, plannedHours, executedHours = 0) {
    const baseStart = startIso || getTodayIsoLocal();
    const p = Math.max(0, parseFloat(plannedHours) || 0);
    const ex = Math.max(0, parseFloat(executedHours) || 0);
    const remainingHours = Math.max(0, p - ex);
    const hoursPerDay = typeof PRODUCTIVE_HOURS_PER_DAY === 'number' && PRODUCTIVE_HOURS_PER_DAY > 0
      ? PRODUCTIVE_HOURS_PER_DAY
      : 6;
    const neededDays = remainingHours > 0 ? Math.max(1, Math.ceil(remainingHours / hoursPerDay)) : 0;
    return addBusinessDaysIso(baseStart, neededDays);
  }

  function getNextSprintFor(sprintId = state.activeSprintId) {
    const sp = getSprint(sprintId);
    const currentNumMatch = String(sp?.name || '').match(/(\d+)/);
    const currentNum = currentNumMatch ? parseInt(currentNumMatch[1], 10) : null;

    if (currentNum !== null) {
      const exactNext = state.sprints.find(s => {
        if (s.id === sprintId || s.status === 'encerrada') return false;
        const m = String(s.name || '').match(/(\d+)/);
        return m && parseInt(m[1], 10) === currentNum + 1;
      });
      if (exactNext) return exactNext;
    }

    const idx = state.sprints.findIndex(s => s.id === sprintId);
    if (idx > 0 && state.sprints[idx - 1]?.status !== 'encerrada') {
      return state.sprints[idx - 1];
    }

    const openOther = state.sprints.find(s => s.id !== sprintId && s.status !== 'encerrada');
    if (openOther) return openOther;

    const nextLabelNum = currentNum !== null ? currentNum + 1 : state.sprints.length + 1;
    return {
      id: `next_sp_${nextLabelNum}`,
      name: `Sprint ${nextLabelNum}`,
      startDate: sp?.endDate || getTodayIsoLocal(),
      endDate: sp?.endDate || getTodayIsoLocal(),
      workDays: sp?.workDays || 10,
      baseHours: getSprintBaseHours(sp),
      status: 'liberada',
      bh: {}
    };
  }

  function evaluateCardOverflowAndRisk({
    sprintId = state.activeSprintId,
    assigneeId = 'UNASSIGNED',
    planned = 0,
    executed = 0,
    startDate = '',
    endDate = '',
    ignoreCardId = null
  } = {}) {
    const p = Math.max(0, parseFloat(planned) || 0);
    const ex = Math.max(0, parseFloat(executed) || 0);
    const remaining = Math.max(0, p - ex);
    const pctDone = p > 0 ? Math.min(100, (ex / p) * 100) : 0;

    const sp = getSprint(sprintId);
    const nextSp = getNextSprintFor(sprintId);
    const baseHours = getSprintBaseHours(sp);
    const bh = assigneeId && assigneeId !== 'UNASSIGNED' ? (parseFloat(sp?.bh?.[assigneeId]) || 0) : 0;
    const hoursPerDay = typeof PRODUCTIVE_HOURS_PER_DAY === 'number' && PRODUCTIVE_HOURS_PER_DAY > 0
      ? PRODUCTIVE_HOURS_PER_DAY
      : 6;
    const capNet = Math.max(0, +(baseHours - bh * hoursPerDay).toFixed(1));

    const otherCards = getSprintCards(sprintId).filter(c =>
      c.id !== ignoreCardId &&
      c.status !== 'cancelado' &&
      c.status !== 'concluido' &&
      (!assigneeId || assigneeId === 'UNASSIGNED' || c.assigneeId === assigneeId)
    );
    const otherPending = otherCards.reduce(
      (acc, c) => acc + Math.max(0, (parseFloat(c.planned) || 0) - (parseFloat(c.executed) || 0)),
      0
    );

    const totalCommitted = +(otherPending + ex + remaining).toFixed(1);
    const overflowHours = assigneeId && assigneeId !== 'UNASSIGNED'
      ? Math.max(0, +(totalCommitted - capNet).toFixed(1))
      : remaining;

    const exceedsCapacity = assigneeId && assigneeId !== 'UNASSIGNED' && totalCommitted > capNet;
    const lowProgressHeavyLoad = p > 0 && pctDone < 25 && remaining >= hoursPerDay * 2;
    const isHighRisk = Boolean(exceedsCapacity || lowProgressHeavyLoad);
    const hasOverflow = Boolean(exceedsCapacity || overflowHours > 0);

    const reasons = [];
    if (exceedsCapacity) {
      reasons.push(`Carga comprometida (${totalCommitted}h) acima da capacidade líquida (${capNet}h) na ${sp?.name || 'Sprint atual'}`);
    }
    if (lowProgressHeavyLoad) {
      reasons.push(`Progresso abaixo de 25% (${Math.round(pctDone)}%) com ${remaining}h pendentes`);
    }

    return {
      hasOverflow,
      isHighRisk,
      overflowHours: overflowHours > 0 ? overflowHours : remaining,
      remainingHours: remaining,
      capNet,
      totalCommitted,
      pctDone: Math.round(pctDone),
      startDate,
      endDate,
      currentSprintName: sp?.name || 'Sprint atual',
      nextSprintId: nextSp?.id || null,
      nextSprintName: nextSp?.name || 'Próxima Sprint',
      reasons
    };
  }

  function promptOverflowDecision(info, cardTitle = '') {
    const labelTitle = cardTitle ? `"${cardTitle}"` : 'esta demanda';
    const detalhes = [
      `Alerta de risco / transbordo para ${labelTitle}:`,
      ...(info.reasons || []).map(r => `• ${r}`),
      `• Horas sugeridas para transbordo: ${info.overflowHours}h → ${info.nextSprintName}`,
      '',
      'Deseja marcar esta demanda para transbordo para a próxima sprint ao encerrar a sprint atual? (Salvará normalmente de qualquer forma)'
    ].join('\n');

    return typeof window !== 'undefined' && typeof window.confirm === 'function'
      ? window.confirm(detalhes)
      : false;
  }

  function renderCardCarryOverNote(card) {
    const el = $('#card-carryover-note');
    if (!el) return;

    const isLate = Boolean(card?.carriedOverLate) && card?.status !== 'concluido' && card?.status !== 'cancelado';
    const sprintRef = card?.delayedFromSprintName || card?.sprintId || 'Sprint anterior';
    const noteText = card?.carryOverNote || (
      isLate
        ? `Demanda não concluída na ${sprintRef}; movida automaticamente e marcada como atrasada na sprint anterior.`
        : ''
    );

    if (!isLate && !noteText) {
      el.classList.add('hidden');
      el.innerHTML = '';
      return;
    }

    const originText = card?.originSprintName ? ` • Origem: ${card.originSprintName}` : '';
    const delayedText = card?.delayedFromSprintName ? ` • Atrasou na: ${card.delayedFromSprintName}` : '';
    const safeNote = String(noteText).replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeMeta = `${originText}${delayedText}`.replace(/</g, '&lt;').replace(/>/g, '&gt;');

    el.classList.remove('hidden');
    el.innerHTML = `
      <label>Observação de Transbordo / Atraso</label>
      <div class="badge badge-carried-late" style="display:block;white-space:normal;text-align:left;padding:10px 12px;border-radius:8px;line-height:1.45;">
        <div>${safeNote}</div>
        ${safeMeta ? `<div style="margin-top:4px;font-size:12px;opacity:0.9;">${safeMeta.replace(/^ • /, '')}</div>` : ''}
      </div>
    `;
  }

  function recalculateCardExecutedHours(card) {
    if (!card) return 0;
    const initialExec = Math.max(0, parseFloat(card.initialExecuted) || 0);
    let loggedHours = 0;

    Object.keys(state.detailedLogs || {}).forEach(spId => {
      const logs = Array.isArray(state.detailedLogs[spId]) ? state.detailedLogs[spId] : [];
      logs.forEach(l => {
        if (l.type === 'DEMANDA' && l.cardId === card.id) {
          loggedHours += Math.max(0, parseFloat(l.hours) || 0);
        }
      });
    });

    const total = +(initialExec + loggedHours).toFixed(1);
    card.executed = total;
    return total;
  }

  function clearCardOverflow(card) {
    if (!card) return;
    card.overflowToNextSprint = false;
    card.overflowHours = 0;
    card.overflowTargetSprint = '';
    card.rolloverPlanned = 0;
  }

  function openCardModal(cardId = null, forcedStatus = null) {
    const isEdit = !!cardId;
    const card = isEdit ? state.cards.find(c => c.id === cardId) : null;
    if (isEdit && !card) return;

    const sp = getSprint(card ? card.sprintId : state.activeSprintId);
    const isLocked = sp && sp.status === 'encerrada';
    const techUsers = getTechUsers();

    const setVal = (sel, val) => {
      const el = $(sel);
      if (el) el.value = val;
    };
    const setText = (sel, val) => {
      const el = $(sel);
      if (el) el.textContent = val;
    };

    setText('#card-modal-title', isEdit ? `Demanda — ${card.dmd}` : 'Nova Demanda / Card');
    setVal('#card-edit-id', isEdit ? card.id : '');
    setVal('#card-dmd', isEdit ? (card.dmd || '') : '');
    setVal('#card-title', isEdit ? (card.title || '') : '');
    setVal('#card-sei', isEdit ? (card.sei || '') : '');
    setVal('#card-gmud', isEdit ? (card.gmud || '') : '');
    setVal('#card-sp', isEdit ? (card.sp || 0) : 5);
    setVal('#card-planned', isEdit ? (card.planned || 0) : 10);
    setVal('#card-executed', isEdit ? (card.executed || 0) : 0);

    const execInp = $('#card-executed');
    if (execInp) {
      const currentExec = isEdit ? recalculateCardExecutedHours(card) : 0;
      execInp.value = currentExec;
      execInp.disabled = true;
      execInp.readOnly = true;
      execInp.style.backgroundColor = 'rgba(148, 163, 184, 0.16)';
      execInp.style.color = '#94a3b8';
      execInp.style.cursor = 'not-allowed';
      execInp.style.opacity = '0.85';
      execInp.title = 'Calculado automaticamente pelos lançamentos no Apontamento de Horas';
    }

    const selStatus = $('#card-status');
    const targetStatus = isEdit ? card.status : (forcedStatus || createTargetStatus || 'backlog');
    if (selStatus) {
      selStatus.innerHTML = getWorkflow().map(c => `<option value="${c.id}">${c.label}</option>`).join('');
      selStatus.value = targetStatus;
    }

    const selAss = $('#card-assignee');
    if (selAss) {
      selAss.innerHTML = `<option value="UNASSIGNED">A Definir (Não Alocado)</option>` +
        techUsers.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      selAss.value = isEdit ? (card.assigneeId || 'UNASSIGNED') : 'UNASSIGNED';
    }

    const startInp = $('#card-start-date');
    const endInp = $('#card-end-date');
    const initialStart = isEdit
      ? (card.startDate || (targetStatus === 'em_dev' ? getTodayIsoLocal() : ''))
      : (targetStatus === 'em_dev' ? getTodayIsoLocal() : '');
    const initialEnd = isEdit && card.endDate
      ? card.endDate
      : computeEndDateFromHours(initialStart || getTodayIsoLocal(), isEdit ? (card.planned || 0) : 10, isEdit ? (card.executed || 0) : 0);

    if (startInp) {
      startInp.value = initialStart;
      startInp.dataset.manualEdited = isEdit && card.startDate ? '1' : '';
    }
    if (endInp) {
      endInp.value = initialEnd;
      endInp.dataset.manualEdited = isEdit && card.endDate ? '1' : '';
    }

    const docObj = isEdit ? getCardDoc(card) : null;
    setVal('#card-doc-url', docObj?.url || '');
    setVal('#card-doc-title', docObj?.title || docObj?.name || '');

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

    renderCardCarryOverNote(card);

    const histEl = $('#card-history-list');
    if (histEl) {
      const hist = (card && card.statusHistory) || [];
      histEl.innerHTML = hist.length
        ? hist.slice().reverse().map(h => `<div class="notif-item"><strong>${h.date}</strong> • ${h.from} → <strong>${h.to}</strong> (${h.by})${h.note ? `<div class="hint">${h.note}</div>` : ''}</div>`).join('')
        : '<div class="hint">Sem histórico de movimentações.</div>';
    }

    const canSave = !isLocked && (isPM() || hasAnyRole(['LT', 'REQ', 'DEV', 'QA']));
    $('#btn-save-card')?.classList.toggle('hidden', !canSave);
    $('#btn-delete-card')?.classList.toggle('hidden', !isEdit || !isPM());

    $('#modal-card')?.classList.remove('hidden');
  }

  function handleCardSubmit(e) {
    e.preventDefault();
    const editId = $('#card-edit-id')?.value || '';
    const dmd = ($('#card-dmd')?.value || '').trim();
    const title = ($('#card-title')?.value || '').trim();
    const sei = ($('#card-sei')?.value || '').trim();
    const gmud = ($('#card-gmud')?.value || '').trim();
    const sp = Math.max(0, parseFloat($('#card-sp')?.value) || 0);
    const planned = Math.max(0, parseFloat($('#card-planned')?.value) || 0);
    const executed = Math.max(0, parseFloat($('#card-executed')?.value) || 0);
    const existingCard = editId ? state.cards.find(c => c.id === editId) : null;
    const status = $('#card-status')?.value || existingCard?.status || 'a_fazer';
    const assigneeId = $('#card-assignee')?.value || existingCard?.assigneeId || 'UNASSIGNED';
    const docUrl = ($('#card-doc-url')?.value || '').trim();
    const docTitle = ($('#card-doc-title')?.value || '').trim();

    let startDate = ($('#card-start-date')?.value || '').trim();
    let endDate = ($('#card-end-date')?.value || '').trim();

    if (!dmd || !title) {
      if (typeof SoundFX?.denied === 'function') SoundFX.denied();
      return toast('Preencha o ID da Demanda/Story e o Título.', 'error');
    }
    if (docUrl && typeof isValidProdespLink === 'function' && !isValidProdespLink(docUrl)) {
      if (typeof SoundFX?.denied === 'function') SoundFX.denied();
      return toast('Informe uma URL válida começando com https:// ou http:// para o SharePoint/OneDrive.', 'error');
    }

    if (status === 'em_dev' && !startDate) {
      startDate = getTodayIsoLocal();
    }
    if (!endDate && (startDate || status === 'em_dev')) {
      endDate = computeEndDateFromHours(startDate || getTodayIsoLocal(), planned, executed);
    }

    const targetSprintId = status === 'backlog'
      ? null
      : (existingCard?.sprintId || state.activeSprintId);

    const isDevStatus = status === 'em_dev';

    const overflowInfo = isDevStatus && targetSprintId && typeof evaluateCardOverflowAndRisk === 'function'
      ? evaluateCardOverflowAndRisk({
          sprintId: targetSprintId,
          assigneeId,
          planned,
          executed,
          startDate,
          endDate,
          ignoreCardId: editId || null
        })
      : { hasOverflow: false, isHighRisk: false, overflowHours: 0, nextSprintName: '' };

    let overflowToNextSprint = isDevStatus && existingCard ? !!existingCard.overflowToNextSprint : false;
    let overflowHours = isDevStatus && existingCard ? (parseFloat(existingCard.overflowHours) || 0) : 0;
    let overflowTargetSprint = isDevStatus && existingCard ? (existingCard.overflowTargetSprint || '') : '';

    if (isDevStatus && (overflowInfo.hasOverflow || overflowInfo.isHighRisk) && typeof promptOverflowDecision === 'function') {
      const accepted = promptOverflowDecision(overflowInfo, title);
      overflowToNextSprint = Boolean(accepted);
      overflowHours = accepted ? (parseFloat(overflowInfo.overflowHours) || 0) : 0;
      overflowTargetSprint = accepted ? (overflowInfo.nextSprintName || '') : '';
    } else {
      overflowToNextSprint = false;
      overflowHours = 0;
      overflowTargetSprint = '';
    }

    const u = getUser();
    if (existingCard) {
      const prevExec = existingCard.executed || 0;
      const prevStatus = existingCard.status;
      existingCard.dmd = dmd;
      existingCard.title = title;
      existingCard.sei = sei;
      existingCard.gmud = gmud;
      existingCard.sp = sp;
      existingCard.planned = planned;
      if (existingCard.initialExecuted === undefined || existingCard.initialExecuted === null || existingCard.initialExecuted === '') {
        existingCard.initialExecuted = 0;
      }
      existingCard.startDate = startDate;
      existingCard.endDate = endDate;
      existingCard.overflowToNextSprint = overflowToNextSprint;
      existingCard.overflowHours = overflowHours;
      existingCard.overflowTargetSprint = overflowTargetSprint;
      existingCard.assigneeId = assigneeId;
      if (docUrl) {
        existingCard.reqDoc = buildDocObject(docUrl, docTitle);
      }
      if (prevStatus !== status) {
        existingCard.status = status;
        existingCard.sprintId = status === 'backlog' ? null : (existingCard.sprintId || state.activeSprintId);
        if (status === 'em_dev' && !existingCard.startedAt) existingCard.startedAt = formatNowBr();
        if (status === 'concluido' && !existingCard.completedAt) existingCard.completedAt = formatNowBr();
        existingCard.statusHistory = existingCard.statusHistory || [];
        existingCard.statusHistory.push({
          date: formatNowBr(),
          from: getCol(prevStatus)?.label || prevStatus,
          to: getCol(status)?.label || status,
          by: `${u.name} (${u.role})`
        });
      }
      if (existingCard.status !== 'em_dev') {
        clearCardOverflow(existingCard);
      }
      recalculateCardExecutedHours(existingCard);
      if (typeof checkHourAlerts === 'function') checkHourAlerts(existingCard, prevExec);
      saveState();
      if (typeof SoundFX?.chime === 'function') SoundFX.chime();
      toast(`Card ${existingCard.dmd} atualizado!`, 'success');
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
        initialExecuted: 0,
        rolloverPlanned: 0,
        startDate,
        endDate,
        overflowToNextSprint: isDevStatus ? overflowToNextSprint : false,
        overflowHours: isDevStatus ? overflowHours : 0,
        overflowTargetSprint: isDevStatus ? overflowTargetSprint : '',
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
      if (typeof SoundFX?.chime === 'function') SoundFX.chime();
      toast(`Demanda ${newCard.dmd} criada!`, 'success');
    }

    $('#modal-card')?.classList.add('hidden');
    renderAll();
  }

  function handleDeleteCard() {
    if (typeof isPM === 'function' && !isPM()) {
      return toast('Apenas o PM pode excluir cards.', 'error');
    }
    const id = $('#card-edit-id')?.value;
    if (!id) return;
    if (!confirm('Excluir permanentemente esta demanda?')) return;
    state.cards = state.cards.filter(c => c.id !== id);
    if (state.billingByCard) delete state.billingByCard[id];
    saveState();
    $('#modal-card')?.classList.add('hidden');
    if (typeof SoundFX?.drop === 'function') SoundFX.drop();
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
      const pokerNote = c.pokerMeta?.notes ? `<div class="hint" style="margin-top:4px;color:var(--cyan);">🃏 ${c.pokerMeta.notes}</div>` : '';
      return `
        <div class="glass" style="padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:10px;">
          <div style="flex:1;min-width:240px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="card-id">${c.dmd}</span>
              ${c.source === 'Planning Poker' ? '<span class="badge badge-cascade">🃏 Planning Poker</span>' : ''}
              ${!c.sei ? '<span class="badge badge-sei-miss">SEM SEI</span>' : `<span class="badge badge-gmud">SEI: ${c.sei}</span>`}
              ${hasDoc ? '<span class="badge badge-gmud">🔗 DOC</span>' : ''}
              <span class="badge badge-ext-block">${c.sp || 0} SP • ${c.planned || 0}h</span>
            </div>
            <div style="font-size:14px;font-weight:700;">${c.title}</div>
            ${pokerNote}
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
        clearCardOverflow(card);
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

    recalculateCardExecutedHours(card);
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
        if (Array.isArray(card.workLogs)) {
          const wIdx = card.workLogs.findIndex(w => w.date === removed.date && w.userId === removed.userId && parseFloat(w.hours) === parseFloat(removed.hours));
          if (wIdx !== -1) card.workLogs.splice(wIdx, 1);
        }
        recalculateCardExecutedHours(card);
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
    const devUsers = getDevUsers();
    const canEditBh = (isPM() || hasAnyRole(['LT'])) && !isLocked;

    const baseHoursInp = $('#cap-base-hours');
    if (baseHoursInp) {
      baseHoursInp.value = getSprintBaseHours(sp);
      baseHoursInp.disabled = !canEditBh;
    }

    const tbody = $('#capacity-table tbody');
    if (!tbody) return;

    tbody.innerHTML = devUsers.map(dev => {
      const st = getUserCapacityStats(dev.id, sp.id);
      const saldoColor = st.saldo < 0 ? 'var(--pink)' : (st.saldo === 0 ? 'var(--amber)' : 'var(--emerald)');
      return `
        <tr>
          <td><strong>${dev.name}</strong> <span class="hint">(${dev.role})</span></td>
          <td>
            <input type="number" step="0.5" min="0" class="input-dark base-hours-input"
              data-uid="${dev.id}" value="${st.baseHours}" style="width:76px;text-align:center;"
              title="Horas base de alocação deste dev nesta Sprint"
              ${!canEditBh ? 'disabled' : ''} />
          </td>
          <td>
            <input type="number" step="0.5" min="0" class="input-dark bh-input"
              data-uid="${dev.id}" value="${st.bh}" style="width:76px;text-align:center;"
              ${!canEditBh ? 'disabled' : ''} />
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

    tbody.querySelectorAll('.base-hours-input').forEach(inp => {
      inp.addEventListener('change', () => {
        if (!canEditBh) return;
        const uid = inp.dataset.uid;
        sp.devContractHours = sp.devContractHours || {};
        sp.hasDevContractOverride = sp.hasDevContractOverride || {};

        if (inp.value === '') {
          delete sp.devContractHours[uid];
          delete sp.hasDevContractOverride[uid];
        } else {
          const val = Math.max(0, +(parseFloat(inp.value) || 0).toFixed(1));
          inp.value = val;
          sp.devContractHours[uid] = val;
          sp.hasDevContractOverride[uid] = true;
        }

        saveState();
        SoundFX.drop();
        renderCapacity();
        renderDashboard();
        renderBoard();
      });
    });

    tbody.querySelectorAll('.bh-input').forEach(inp => {
      inp.addEventListener('change', () => {
        if (!canEditBh) return;
        const uid = inp.dataset.uid;
        const st = getUserCapacityStats(uid, sp.id);
        const maxDays = Math.max(0, Math.floor(st.baseHours / PRODUCTIVE_HOURS_PER_DAY));
        const val = Math.max(0, Math.min(maxDays, parseFloat(inp.value) || 0));
        inp.value = val;
        sp.bh = sp.bh || {};
        sp.bh[uid] = val;
        saveState();
        SoundFX.drop();
        renderCapacity();
        renderDashboard();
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
      return toast('Informe um valor válido de horas base por recurso para a Sprint.', 'error');
    }
    const nextBase = +val.toFixed(1);
    const changed = sp.baseHours !== nextBase;
    sp.baseHours = nextBase;
    sp.baseHoursManual = nextBase;
    sp.workDays = Math.max(1, Math.round(sp.baseHours / PRODUCTIVE_HOURS_PER_DAY));
    if (changed) {
      sp.hasDevContractOverride = {};
    }
    saveState();
    SoundFX.chime();
    toast(`Horas base por recurso da ${sp.name} atualizadas para ${sp.baseHours}h (${sp.workDays} dias × ${PRODUCTIVE_HOURS_PER_DAY}h/dia).`, 'success');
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
    const devUsers = getDevUsers();

    const totalSp = cards.reduce((a, c) => a + (parseFloat(c.sp) || 0), 0);
    const totalPlanned = cards.reduce((a, c) => a + (parseFloat(c.planned) || 0), 0);
    const totalExecCards = cards.reduce((a, c) => a + getCardExecutedInSprint(c, sp.id), 0);
    const totalExecRoutine = devUsers.reduce((a, d) => a + getUserRoutineHours(d.id, sp.id), 0);
    const totalExec = +(totalExecCards + totalExecRoutine).toFixed(1);
    const capTotal = devUsers.reduce((a, d) => a + getUserCapacityStats(d.id, sp.id).capNet, 0);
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
          <small>Base ${sp.name} (${getSprintBaseHours(sp)}h/dev • ${devUsers.length} devs)</small>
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
      devBars.innerHTML = devUsers.map(dev => {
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

      devUsers.forEach(dev => {
        const st = getUserCapacityStats(dev.id, sp.id);
        if (st.saldo < 0) {
          risks.push({ level: 'danger', text: `⏱️ <strong>${dev.name}</strong> com saldo negativo de <strong>${st.saldo}h</strong> na ${sp.name}.` });
        }
      });

      radarEl.innerHTML = risks.length
        ? risks.map(r => `<div class="radar-item ${r.level}">${r.text}</div>`).join('')
        : '<div class="radar-item">✅ Nenhum risco crítico identificado na Sprint ativa.</div>';
    }

    if (typeof window.initExecutiveDevForecast === 'function') {
      window.initExecutiveDevForecast();
    }
  }

  function calculateDemandEstimate({ complexity = 'Média', devHours = 28 } = {}) {
    const active = getActiveBillingRates();
    const validComp = active.complexity[complexity] ? complexity : 'Média';
    const cCfg = active.complexity[validComp];
    const mult = Number(cCfg.mult) || 1;
    const ltFactor = (Number(cCfg.ltPct) || 0) / 100;
    const gpFactor = (Number(cCfg.gpPct) || 0) / 100;
    const roleKey = active.billingRoleRate || 'dev';
    const roleRate = Number(active.hourlyRates[roleKey] ?? active.hourlyRates.dev) || 201.52;

    const baseDevHours = Math.max(0, Number(devHours) || 0);
    const devAdjusted = +(baseDevHours * mult).toFixed(2);
    const govBase = active.ltCalcMode === 'total_dev_hours' ? devAdjusted : baseDevHours;
    const ltHours = +(govBase * ltFactor).toFixed(2);
    const gpHours = +(govBase * gpFactor).toFixed(2);

    const totalHours = active.includeLtGpInHours
      ? +(devAdjusted + ltHours + gpHours).toFixed(2)
      : devAdjusted;
    const totalCost = +(totalHours * roleRate).toFixed(2);

    return {
      complexity: validComp,
      totalHours,
      totalCost,
      breakdown: {
        baseDevHours,
        multiplier: mult,
        ltFactor,
        gpFactor,
        ltHours,
        gpHours,
        roleRate
      }
    };
  }
  window.calculateDemandEstimate = calculateDemandEstimate;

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

      const initialEst = b.initialEstimatedHours !== undefined && b.initialEstimatedHours !== ''
        ? parseFloat(b.initialEstimatedHours) || 0
        : estHours;
      const reestDev = parseFloat(b.reestimatedDevHours) || 0;
      const effectiveEst = b.estimatedHours !== undefined && b.estimatedHours !== ''
        ? parseFloat(b.estimatedHours) || 0
        : +(initialEst + reestDev).toFixed(2);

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
        approvedAt: b.approvedAt || '',
        complexity: b.complexity || 'Média',
        initialEstimatedHours: initialEst,
        reestimatedDevHours: reestDev,
        effectiveEstimatedHours: effectiveEst,
        estimatedCost: b.estimatedCost ?? '',
        workflowStage: b.workflowStage || 'Pre-estimado',
        sheylaPriority: b.sheylaPriority || '',
        estimateBreakdown: b.estimateBreakdown || null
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
      approvedAt: m.approvedAt || '',
      complexity: m.complexity || 'Média',
      initialEstimatedHours: parseFloat(m.initialEstimatedHours) || (parseFloat(m.estimatedHours) || 0),
      reestimatedDevHours: parseFloat(m.reestimatedDevHours) || 0,
      effectiveEstimatedHours: parseFloat(m.effectiveEstimatedHours) || (parseFloat(m.estimatedHours) || 0),
      estimatedCost: m.estimatedCost ?? '',
      workflowStage: m.workflowStage || 'Pre-estimado',
      sheylaPriority: m.sheylaPriority || '',
      estimateBreakdown: m.estimateBreakdown || null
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
      tbody.innerHTML = '<tr><td colspan="13" class="hint" style="text-align:center;padding:24px;">Nenhum item encontrado com os filtros atuais.</td></tr>';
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
          <td style="min-width:215px;">
            <div style="display:flex;gap:4px;margin-bottom:4px;">
              <select class="select-dark bm-complexity-sel" style="font-size:11px;padding:3px 6px;" ${!canOp ? 'disabled' : ''}>
                ${['Baixa', 'Média', 'Alta', 'Crítica'].map(c => `<option value="${c}" ${r.complexity === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
              <select class="select-dark bm-stage-sel" style="font-size:11px;padding:3px 6px;" ${!canOp ? 'disabled' : ''}>
                ${['Pre-estimado', 'Enviado Roseli', 'Priorizado Sheyla', 'Reestimado Dev', 'Pronto Medicao'].map(st => `<option value="${st}" ${r.workflowStage === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;gap:4px;align-items:center;margin-bottom:4px;">
              <input type="text" class="input-dark bm-sheyla-prio-inp" value="${r.sheylaPriority || ''}" placeholder="Prioridade Sheyla..." style="width:105px;font-size:11px;padding:3px 6px;" ${!canOp ? 'disabled' : ''} />
              <input type="number" step="0.5" class="input-dark bm-reest-dev-inp" value="${r.reestimatedDevHours ?? 0}" title="Reestimativa Dev (+/- h)" style="width:68px;font-size:11px;padding:3px 6px;text-align:center;" ${!canOp ? 'disabled' : ''} />
            </div>
            <button type="button" class="btn-secondary bm-calc-preest-btn" style="padding:3px 8px;font-size:11px;width:100%;" ${!canOp ? 'disabled' : ''}>⚡ Pré-preencher Estimativa</button>
            <button type="button" class="btn-secondary bm-memo-btn" style="padding:3px 8px;font-size:11px;width:100%;margin-top:4px;">🧾 Memória de Cálculo</button>
            ${r.estimatedCost !== '' && r.estimatedCost !== undefined ? `<div class="hint" style="margin-top:3px;">Prev. R$: <strong>${r.estimatedCost}</strong></div>` : ''}
          </td>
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

      tr.querySelector('.bm-calc-preest-btn')?.addEventListener('click', () => {
        if (typeof calculateDemandEstimate !== 'function') {
          return toast('Função calculateDemandEstimate não encontrada.', 'error');
        }
        const comp = tr.querySelector('.bm-complexity-sel')?.value || row.complexity || 'Média';
        const baseDev = row.sourceType === 'BOARD' && row.cardId
          ? (parseFloat(state.cards.find(x => x.id === row.cardId)?.planned) || 28)
          : (parseFloat(row.estimatedHours) || 28);

        const estCalc = calculateDemandEstimate({
          complexity: comp,
          devHours: baseDev
        });

        const reestDev = parseFloat(tr.querySelector('.bm-reest-dev-inp')?.value ?? row.reestimatedDevHours) || 0;
        const totalWithReest = +(estCalc.totalHours + reestDev).toFixed(2);
        const pct = totalWithReest > 0 ? Math.min(100, Math.round((row.completedHours / totalWithReest) * 100)) : 0;

        updateBillingItemField(row, {
          complexity: estCalc.complexity,
          initialEstimatedHours: estCalc.totalHours,
          estimatedHours: totalWithReest,
          estimatedCost: estCalc.totalCost,
          estimateBreakdown: estCalc.breakdown,
          progressPct: pct
        });
        SoundFX.chime();
        toast(`Pré-estimativa (${estCalc.complexity}) preenchida: ${totalWithReest}h!`, 'success');
        renderBilling();
      });

      tr.querySelector('.bm-complexity-sel')?.addEventListener('change', (e) => {
        updateBillingItemField(row, { complexity: e.target.value });
        SoundFX.drop();
        renderBilling();
      });

      tr.querySelector('.bm-stage-sel')?.addEventListener('change', (e) => {
        updateBillingItemField(row, { workflowStage: e.target.value });
        SoundFX.drop();
        renderBilling();
      });

      tr.querySelector('.bm-sheyla-prio-inp')?.addEventListener('change', (e) => {
        updateBillingItemField(row, { sheylaPriority: e.target.value.trim() });
        SoundFX.drop();
        renderBilling();
      });

      tr.querySelector('.bm-reest-dev-inp')?.addEventListener('change', (e) => {
        const reestDev = parseFloat(e.target.value) || 0;
        const baseInitial = parseFloat(row.initialEstimatedHours ?? row.estimatedHours) || 0;
        const newEst = Math.max(0, +(baseInitial + reestDev).toFixed(2));
        const pct = newEst > 0 ? Math.min(100, Math.round((row.completedHours / newEst) * 100)) : 0;

        updateBillingItemField(row, {
          reestimatedDevHours: reestDev,
          estimatedHours: newEst,
          progressPct: pct
        });
        SoundFX.drop();
        renderBilling();
      });

      tr.querySelector('.bm-memo-btn')?.addEventListener('click', () => {
        openBillingMemoModal(row);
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
    a.download = 'faturamento_portal_operacoes.csv';
    a.click();
    URL.revokeObjectURL(url);
    SoundFX.chime();
    toast('CSV de faturamento exportado!', 'success');
  }

  function formatBrl(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 'R$ 0,00';
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function formatNum2(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return '0.00';
    return num.toFixed(2);
  }

  function buildDemandEffortSheet(row) {
    const active = getActiveBillingRates();
    const comp = active.complexity[row.complexity] ? row.complexity : 'Média';
    const cCfg = active.complexity[comp];
    const hourlyRates = active.hourlyRates;
    const ltFactor = (Number(cCfg.ltPct) || 0) / 100;
    const gpFactor = (Number(cCfg.gpPct) || 0) / 100;

    const breakdown = row.estimateBreakdown || {};
    const reestDev = Number(row.reestimatedDevHours ?? 0) || 0;
    const totalHoursRow = Number(row.effectiveEstimatedHours ?? row.estimatedHours ?? 0) || 0;
    const baseHoursTotal = Number(breakdown.baseDevHours ?? row.initialEstimatedHours ?? totalHoursRow) || 0;

    const execBase = Math.max(0, +(baseHoursTotal / (1 + ltFactor + gpFactor)).toFixed(2)) || Math.max(0, +(baseHoursTotal * 0.72).toFixed(2));
    const reqPrev = +(execBase * 0.2857).toFixed(2);
    const devBuildPrev = +(execBase * 0.5).toFixed(2);
    const qaPrev = +(execBase * 0.1429).toFixed(2);
    const gmudPrev = +Math.max(0, +(execBase - reqPrev - devBuildPrev - qaPrev)).toFixed(2);

    const devBuildReal = +(devBuildPrev + reestDev).toFixed(2);
    const reqReal = reqPrev;
    const qaReal = qaPrev;
    const gmudReal = gmudPrev;

    const subPrevHours = +(reqPrev + devBuildPrev + qaPrev + gmudPrev).toFixed(2);
    const reqCostPrev = +(reqPrev * hourlyRates.requirements).toFixed(2);
    const devBuildCostPrev = +(devBuildPrev * hourlyRates.dev).toFixed(2);
    const qaCostPrev = +(qaPrev * hourlyRates.qa).toFixed(2);
    const gmudCostPrev = +(gmudPrev * hourlyRates.dev).toFixed(2);
    const subCostPrev = +(reqCostPrev + devBuildCostPrev + qaCostPrev + gmudCostPrev).toFixed(2);
    const subRateSum = +(hourlyRates.requirements + hourlyRates.dev + hourlyRates.qa + hourlyRates.dev).toFixed(2);

    const subRealHours = +(reqReal + devBuildReal + qaReal + gmudReal).toFixed(2);
    const subDesvioHours = +(subRealHours - subPrevHours).toFixed(2);

    const ltPrevHours = +(subPrevHours * ltFactor).toFixed(2);
    const gpPrevHours = +(subPrevHours * gpFactor).toFixed(2);
    const ltCostPrev = +(ltPrevHours * hourlyRates.lt).toFixed(2);
    const gpCostPrev = +(gpPrevHours * hourlyRates.pm).toFixed(2);

    const ltRealHours = ltPrevHours;
    const gpRealHours = gpPrevHours;

    const totalPrevHours = +(subPrevHours + ltPrevHours + gpPrevHours).toFixed(2);
    const totalCostPrev = +(subCostPrev + ltCostPrev + gpCostPrev).toFixed(2);
    const totalRateSum = +(subRateSum + hourlyRates.lt + hourlyRates.pm).toFixed(2);

    const completedSaved = Number(row.completedHours ?? 0);
    const totalRealHours = completedSaved > 0 && Math.abs(completedSaved - totalPrevHours) > 0.01
      ? +completedSaved.toFixed(2)
      : +(subRealHours + ltRealHours + gpRealHours).toFixed(2);
    const totalDesvioHours = +(totalRealHours - totalPrevHours).toFixed(2);
    const desvioPct = totalPrevHours > 0 ? +((totalDesvioHours / totalPrevHours) * 100).toFixed(2) : 0;

    return {
      comp,
      ltFactor,
      gpFactor,
      hourlyRates,
      lines: [
        { role: 'Requisitos', activity: 'Levantamento, Documentação e critérios de aceite', prevH: reqPrev, rate: hourlyRates.requirements, costPrev: reqCostPrev, realH: reqReal, devH: +(reqReal - reqPrev).toFixed(2) },
        { role: 'Desenvolvimento', activity: 'Back-end e ou Front-end', prevH: devBuildPrev, rate: hourlyRates.dev, costPrev: devBuildCostPrev, realH: devBuildReal, devH: +(devBuildReal - devBuildPrev).toFixed(2) },
        { role: 'Testes', activity: 'Planejamento e execução dos testes', prevH: qaPrev, rate: hourlyRates.qa, costPrev: qaCostPrev, realH: qaReal, devH: +(qaReal - qaPrev).toFixed(2) },
        { role: 'Desenvolvimento', activity: 'Preparação de pacote e Geração de GMUD p/Implantação', prevH: gmudPrev, rate: hourlyRates.dev, costPrev: gmudCostPrev, realH: gmudReal, devH: +(gmudReal - gmudPrev).toFixed(2) }
      ],
      subtotal: { prevH: subPrevHours, rate: subRateSum, costPrev: subCostPrev, realH: subRealHours, devH: subDesvioHours },
      governance: [
        { role: 'Líder Técnico', activity: 'Liderança e direcionamento', prevH: ltPrevHours, rate: hourlyRates.lt, costPrev: ltCostPrev, realH: ltRealHours, devH: 0 },
        { role: 'Gerente de Projetos', activity: 'Gestão e acompanhamento', prevH: gpPrevHours, rate: hourlyRates.pm, costPrev: gpCostPrev, realH: gpRealHours, devH: 0 }
      ],
      total: { prevH: totalPrevHours, rate: totalRateSum, costPrev: totalCostPrev, realH: totalRealHours, devH: totalDesvioHours, desvioPct }
    };
  }

  function openBillingMemoModal(row) {
    if (!row) return;

    const sheet = buildDemandEffortSheet(row);
    const stage = row.workflowStage || 'Pre-estimado';
    const prioSheyla = row.sheylaPriority ? row.sheylaPriority : 'Não informada';
    const seiText = row.sei ? `vinculada ao SEI nº ${row.sei}` : 'SEI não informado';
    const demandHeaderLabel = `${row.dmd || 'DEMANDA'} - "${row.title || 'Sem título'}", ${seiText}`;

    const renderRowHtml = (item, isGov = false) => `
      <tr style="background:${isGov ? 'rgba(15,23,42,0.55)' : 'rgba(15,23,42,0.35)'};border-bottom:1px solid rgba(148,163,184,0.14);">
        <td style="padding:7px 8px;font-weight:600;color:#f8fafc;">${item.role}</td>
        <td style="padding:7px 8px;color:#cbd5e1;">${item.activity}</td>
        <td style="padding:7px 8px;text-align:right;background:rgba(56,189,248,0.12);color:#e0f2fe;font-weight:600;">${formatNum2(item.prevH)}</td>
        <td style="padding:7px 8px;text-align:right;color:#e2e8f0;">${formatBrl(item.rate)}</td>
        <td style="padding:7px 8px;text-align:right;background:rgba(56,189,248,0.12);color:#e0f2fe;font-weight:600;">${formatBrl(item.costPrev)}</td>
        <td style="padding:7px 8px;text-align:right;background:rgba(56,189,248,0.12);color:#e0f2fe;">${formatNum2(item.realH)}</td>
        <td style="padding:7px 8px;text-align:right;color:${item.devH > 0 ? '#fbbf24' : '#cbd5e1'};">${formatNum2(item.devH)}</td>
      </tr>
    `;

    let modal = document.getElementById('bm-memo-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'bm-memo-modal';
      modal.style.cssText = `
        position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;
        background:rgba(2,6,23,0.78);backdrop-filter:blur(6px);padding:16px;
      `;
      modal.innerHTML = `
        <div id="bm-memo-card" style="
          width:100%;max-width:920px;max-height:92vh;overflow:auto;
          background:#0f172a;color:#e2e8f0;border:1px solid rgba(34,211,238,0.28);
          border-radius:14px;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,0.6);
          font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
        "></div>
      `;
      document.body.appendChild(modal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('#bm-memo-close')) {
          modal.style.display = 'none';
        }
      });
    }

    const card = modal.querySelector('#bm-memo-card');
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:14px;">
        <div>
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#22d3ee;font-weight:700;">
            Estimativa de Esforços | Por Demanda • Memória de Cálculo
          </div>
          <h2 style="margin:4px 0 0;font-size:17px;color:#f8fafc;">${demandHeaderLabel}</h2>
          <div class="meta" style="font-size:12px;color:#94a3b8;margin-top:4px;">
            Complexidade: <strong>${sheet.comp}</strong> • Etapa: <strong>${stage}</strong> • Prioridade Sheyla: <strong>${prioSheyla}</strong>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-shrink:0;">
          <button type="button" id="bm-memo-print" style="background:#0891b2;color:#fff;border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:600;cursor:pointer;">
            🖨️ Gerar / Imprimir PDF da Demanda
          </button>
          <button type="button" id="bm-memo-close" style="background:rgba(148,163,184,0.16);color:#e2e8f0;border:none;border-radius:8px;padding:7px 10px;font-size:12px;cursor:pointer;">
            ✕
          </button>
        </div>
      </div>

      <div class="table-responsive" style="margin-top:16px;">
        <table class="sheet-table" style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#0f294a;color:#ffffff;text-align:left;">
              <th style="padding:8px;">Papel</th>
              <th style="padding:8px;">Atividade</th>
              <th style="padding:8px;text-align:right;">Previsto (h)</th>
              <th style="padding:8px;text-align:right;">Valor/h (R$)</th>
              <th style="padding:8px;text-align:right;">Custo previsto (R$)</th>
              <th style="padding:8px;text-align:right;">Realizado (h)</th>
              <th style="padding:8px;text-align:right;">Desvio (h)</th>
            </tr>
          </thead>
          <tbody>
            ${sheet.lines.map(item => renderRowHtml(item, false)).join('')}
            <tr class="subtotal-row" style="background:rgba(30,58,95,0.65);font-weight:700;border-top:1px solid rgba(148,163,184,0.25);border-bottom:1px solid rgba(148,163,184,0.25);">
              <td style="padding:8px;color:#f8fafc;">Subtotal</td>
              <td style="padding:8px;color:#e2e8f0;">Execução</td>
              <td style="padding:8px;text-align:right;color:#22d3ee;">${formatNum2(sheet.subtotal.prevH)}</td>
              <td style="padding:8px;text-align:right;color:#e2e8f0;">${formatBrl(sheet.subtotal.rate)}</td>
              <td style="padding:8px;text-align:right;color:#34d399;">${formatBrl(sheet.subtotal.costPrev)}</td>
              <td style="padding:8px;text-align:right;color:#f8fafc;">${formatNum2(sheet.subtotal.realH)}</td>
              <td style="padding:8px;text-align:right;color:#fbbf24;">${formatNum2(sheet.subtotal.devH)}</td>
            </tr>
            ${sheet.governance.map(item => renderRowHtml(item, true)).join('')}
            <tr class="total-row" style="background:#0f294a;color:#ffffff;font-weight:700;border-top:2px solid #22d3ee;">
              <td style="padding:9px 8px;">TOTAL</td>
              <td style="padding:9px 8px;">Esforço consolidado</td>
              <td style="padding:9px 8px;text-align:right;color:#22d3ee;">${formatNum2(sheet.total.prevH)}</td>
              <td style="padding:9px 8px;text-align:right;">${formatBrl(sheet.total.rate)}</td>
              <td style="padding:9px 8px;text-align:right;color:#34d399;">${formatBrl(sheet.total.costPrev)}</td>
              <td style="padding:9px 8px;text-align:right;">${formatNum2(sheet.total.realH)}</td>
              <td style="padding:9px 8px;text-align:right;color:#fbbf24;">${formatNum2(sheet.total.devH)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="deviation-bar" style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-radius:8px;background:rgba(30,41,59,0.7);font-size:12px;">
        <strong>Desvio total (%)</strong>
        <strong style="color:#fbbf24;">${formatNum2(sheet.total.desvioPct)}%</strong>
      </div>

      <div class="plain-guide" style="margin-top:16px;padding:12px 14px;border-radius:10px;background:rgba(15,23,42,0.75);border-left:3px solid #22d3ee;font-size:12px;line-height:1.55;color:#cbd5e1;">
        <div style="font-weight:700;color:#f8fafc;margin-bottom:4px;">Como entender este cálculo (explicação simples):</div>
        <div>
          • <strong>Execução (Subtotal):</strong> soma as horas previstas de Requisitos, Desenvolvimento, Testes e preparação de GMUD (${formatNum2(sheet.subtotal.prevH)}h previstas, custo de ${formatBrl(sheet.subtotal.costPrev)}).
        </div>
        <div>
          • <strong>Líder Técnico e Gerente de Projetos:</strong> calculados sobre a execução conforme a complexidade <strong>${sheet.comp}</strong> (${Math.round(sheet.ltFactor * 100)}% LT = ${formatNum2(sheet.governance[0].prevH)}h e ${Math.round(sheet.gpFactor * 100)}% GP = ${formatNum2(sheet.governance[1].prevH)}h).
        </div>
        <div>
          • <strong>Consolidado e Desvio:</strong> o esforço total previsto é de <strong>${formatNum2(sheet.total.prevH)}h</strong> (${formatBrl(sheet.total.costPrev)}), contra <strong>${formatNum2(sheet.total.realH)}h</strong> realizadas, gerando desvio de <strong>${formatNum2(sheet.total.devH)}h</strong> (<strong>${formatNum2(sheet.total.desvioPct)}%</strong>).
        </div>
      </div>
    `;

    card.querySelector('#bm-memo-print')?.addEventListener('click', () => printBillingMemo(row));
    modal.style.display = 'flex';
  }
  window.openBillingMemoModal = openBillingMemoModal;

  function printBillingMemo(row = null) {
    const card = document.getElementById('bm-memo-card');
    if (!card) return;

    const titleSuffix = row?.dmd ? ` — ${row.dmd}` : '';
    const clone = card.cloneNode(true);
    clone.querySelectorAll('button').forEach(btn => btn.remove());

    const printWin = window.open('', '_blank', 'width=940,height=740');
    if (!printWin) {
      window.print();
      return;
    }

    printWin.document.write(`
      <!doctype html>
      <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <title>Estimativa de Esforços${titleSuffix}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #111827; padding: 20px; line-height: 1.45; background: #ffffff; }
          h2 { margin: 4px 0; font-size: 16px; color: #0f172a; }
          .meta { font-size: 12px; color: #374151; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 11px; }
          thead tr { background: #0f294a !important; color: #ffffff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          th, td { border: 1px solid #cbd5e1; padding: 6px 8px; }
          th { text-align: left; }
          td { color: #111827 !important; background: #ffffff !important; }
          tr.subtotal-row td { background: #e2e8f0 !important; font-weight: 700; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          tr.total-row td { background: #0f294a !important; color: #ffffff !important; font-weight: 700; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .deviation-bar { margin-top: 8px; padding: 7px 10px; border: 1px solid #cbd5e1; background: #f8fafc; display: flex; justify-content: space-between; font-size: 12px; }
          .plain-guide { margin-top: 14px; padding: 10px 12px; border-left: 3px solid #0f294a; background: #f8fafc; font-size: 11px; color: #1f2937 !important; }
          .plain-guide div { color: #1f2937 !important; }
        </style>
      </head>
      <body>
        ${clone.innerHTML}
        <script>
          window.onload = function() { window.print(); };
        <\/script>
      </body>
      </html>
    `);
    printWin.document.close();
  }

  function renderBillingRatesConfigUI() {
    const active = getActiveBillingRates();
    const rows = $$('#cfg-complexity-rates-table tbody tr[data-comp]');
    rows.forEach(tr => {
      const comp = tr.dataset.comp;
      const c = active.complexity[comp] || {};
      const multInp = tr.querySelector('.cfg-comp-mult');
      const ltInp = tr.querySelector('.cfg-comp-lt');
      const gpInp = tr.querySelector('.cfg-comp-gp');
      if (multInp) multInp.value = Number(c.mult ?? 1).toFixed(2);
      if (ltInp) ltInp.value = Number(c.ltPct ?? 10);
      if (gpInp) gpInp.value = Number(c.gpPct ?? 10);
    });

    if ($('#rate-requirements')) $('#rate-requirements').value = active.hourlyRates.requirements;
    if ($('#rate-dev')) $('#rate-dev').value = active.hourlyRates.dev;
    if ($('#rate-qa')) $('#rate-qa').value = active.hourlyRates.qa;
    if ($('#rate-lt')) $('#rate-lt').value = active.hourlyRates.lt;
    if ($('#rate-pm')) $('#rate-pm').value = active.hourlyRates.pm;
    if ($('#cfg-lt-calc-mode')) $('#cfg-lt-calc-mode').value = active.ltCalcMode;
    if ($('#cfg-billing-role-rate')) $('#cfg-billing-role-rate').value = active.billingRoleRate;
    if ($('#cfg-include-ltgp-in-hours')) $('#cfg-include-ltgp-in-hours').checked = active.includeLtGpInHours;
  }

  function handleSaveBillingRates() {
    if (!isPM()) {
      SoundFX.denied();
      return toast('Apenas o PM pode alterar os parâmetros de faturamento.', 'error');
    }

    const complexity = {};
    $$('#cfg-complexity-rates-table tbody tr[data-comp]').forEach(tr => {
      const comp = tr.dataset.comp;
      complexity[comp] = {
        mult: Math.max(0.1, parseFloat(tr.querySelector('.cfg-comp-mult')?.value) || 1),
        ltPct: Math.max(0, parseFloat(tr.querySelector('.cfg-comp-lt')?.value) || 0),
        gpPct: Math.max(0, parseFloat(tr.querySelector('.cfg-comp-gp')?.value) || 0)
      };
    });

    state.config = {
      ...state.config,
      billingRates: {
        complexity,
        hourlyRates: {
          requirements: Math.max(0, parseFloat($('#rate-requirements')?.value) || 0),
          dev: Math.max(0, parseFloat($('#rate-dev')?.value) || 0),
          qa: Math.max(0, parseFloat($('#rate-qa')?.value) || 0),
          lt: Math.max(0, parseFloat($('#rate-lt')?.value) || 0),
          pm: Math.max(0, parseFloat($('#rate-pm')?.value) || 0)
        },
        ltCalcMode: $('#cfg-lt-calc-mode')?.value || 'dev_hours',
        billingRoleRate: $('#cfg-billing-role-rate')?.value || 'dev',
        includeLtGpInHours: !!$('#cfg-include-ltgp-in-hours')?.checked
      }
    };

    saveState();
    SoundFX.chime();
    toast('Parâmetros de faturamento salvos e sincronizados!', 'success');
    renderBilling();
  }

  function handleResetBillingRates() {
    if (!isPM()) {
      SoundFX.denied();
      return toast('Apenas o PM pode restaurar os parâmetros de faturamento.', 'error');
    }
    if (!confirm('Restaurar os percentuais e valores/hora padrão da planilha?')) return;
    state.config = {
      ...state.config,
      billingRates: getDefaultBillingRates()
    };
    saveState();
    renderBillingRatesConfigUI();
    SoundFX.chime();
    toast('Parâmetros restaurados para o padrão da planilha!', 'info');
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

    renderBillingRatesConfigUI();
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
    const baseHours = Math.max(1, parseFloat($('#new-sprint-hours')?.value) || (10 * PRODUCTIVE_HOURS_PER_DAY));

    if (!name || !startDate || !endDate) {
      SoundFX.denied();
      return toast('Preencha o nome, data de início e data de término da Sprint.', 'error');
    }

    const newSp = {
      id: 'sp_' + Date.now(),
      name,
      startDate,
      endDate,
      workDays: Math.max(1, Math.round(baseHours / PRODUCTIVE_HOURS_PER_DAY)),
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
    const pendingCards = getSprintCards(sp.id).filter(
      c => c.status !== 'concluido' && c.status !== 'cancelado'
    );

    let targetSprint = state.sprints.find(s => s.id !== sp.id && s.status !== 'encerrada')
  || (typeof getNextSprintFor === 'function' ? getNextSprintFor(sp.id) : null);
    const existsInState = targetSprint && state.sprints.some(s => s.id === targetSprint.id);

    if (pendingCards.length > 0 && !existsInState) {
      const nextNum = state.sprints.length + 1;
      targetSprint = {
        id: 'sp_' + Date.now(),
        name: targetSprint?.name || `Sprint ${nextNum}`,
        startDate: sp.endDate || getTodayIsoLocal(),
        endDate: sp.endDate || getTodayIsoLocal(),
        workDays: sp.workDays || 10,
        baseHours: typeof getSprintBaseHours === 'function' ? getSprintBaseHours(sp) : 0,
        status: 'liberada',
        bh: {}
      };
      state.sprints.unshift(targetSprint);
    }

    const u = getUser();
    const delayNote = `Demanda não concluída na ${sp.name}; movida automaticamente e marcada como atrasada na sprint anterior.`;

    pendingCards.forEach(c => {
      const p = Math.max(0, parseFloat(c.planned) || 0);
      const ex = Math.max(0, parseFloat(c.executed) || 0);
      const rem = Math.max(0, +(p - ex).toFixed(1));
      const isOverflow = c.status === 'em_dev' && Boolean(c.overflowToNextSprint);

      if (c.status !== 'em_dev') {
        clearCardOverflow(c);
      }

      if (!c.originSprintId) {
        c.originSprintId = c.sprintId || sp.id;
        c.originSprintName = c.originSprintName || sp.name;
      }

      c.delayedFromSprintId = sp.id;
      c.delayedFromSprintName = sp.name;
      c.carriedOverLate = true;
      c.carryOverNote = delayNote;

      c.rolloverPlanned = +(c.rolloverPlanned || 0) + rem;
      if (targetSprint) {
        c.sprintId = targetSprint.id;
      }

      if (isOverflow) {
        const carryHours = rem > 0 ? rem : p;
        c.planned = +carryHours.toFixed(1);
        c.executed = 0;
        c.overflowToNextSprint = false;
        c.overflowHours = 0;
        c.overflowTargetSprint = '';
        if (c.status === 'em_dev' && typeof computeEndDateFromHours === 'function') {
          c.startDate = targetSprint?.startDate || getTodayIsoLocal();
          c.endDate = computeEndDateFromHours(c.startDate, c.planned, 0);
        }
      }

      c.statusHistory = c.statusHistory || [];
      c.statusHistory.push({
        date: formatNowBr(),
        from: `${sp.name} (${getCol(c.status)?.label || c.status})`,
        to: `${targetSprint ? targetSprint.name : 'Próxima Sprint'} (${getCol(c.status)?.label || c.status})`,
        by: `${u.name} (${u.role})`,
        note: delayNote
      });
    });

    if (targetSprint && pendingCards.length > 0) {
      state.activeSprintId = targetSprint.id;
    }

    saveState();
    $('#modal-close-sprint')?.classList.add('hidden');
    if (typeof SoundFX?.celebrate === 'function') SoundFX.celebrate();
    if (typeof notify === 'function') {
      notify(
        `🔒 ${sp.name} Encerrada`,
        `${pendingCards.length} demanda(s) movida(s) para ${targetSprint ? targetSprint.name : 'próxima Sprint'}.`,
        'info'
      );
    }
    if (typeof toast === 'function') {
      toast(`${sp.name} encerrada com sucesso!`, 'success');
    }
    renderAll();
  }

  function openWhatIfModal() {
    const sp = getSprint();
    const devUsers = getDevUsers();
    const selDev = $('#whatif-dev');
    if (selDev) {
      selDev.innerHTML = devUsers.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
    }
    if ($('#whatif-extra-hours')) $('#whatif-extra-hours').value = 6;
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
    const simCapNet = Math.max(0, +(st.capNet - (extraBhDays * PRODUCTIVE_HOURS_PER_DAY)).toFixed(1));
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

  function applyRoleVisibility() {
    $$('.nav-item[data-tab]').forEach(btn => {
      const tab = btn.dataset.tab;
      btn.classList.toggle('hidden', !canAccessModule(tab));
    });
  }

  function renderAll() {
    applyRoleVisibility();
    renderHeaderAndUser();
    renderDashboard();
    renderBoard();
    renderBacklog();
    renderCapacity();
    renderTimesheet();
    renderBilling();
    renderCascadeModule();
    renderWorkflowBuilder();
    renderIntegrationsAndConfig();
    if (typeof window.__portalSyncHScroll === 'function') {
      requestAnimationFrame(window.__portalSyncHScroll);
    }
  }

  function renderLoginScreen() {
    const overlay = $('#login-overlay');
    if (!overlay) return;
    if ($('#login-email')) $('#login-email').value = '';
    if ($('#login-password')) $('#login-password').value = '';
    const errEl = $('#login-error');
    if (errEl) errEl.classList.add('hidden');
    overlay.classList.remove('hidden');
    $('.app-shell')?.classList.add('hidden');
    setTimeout(() => $('#login-email')?.focus(), 50);
  }

  function handleLoginSubmit(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const emailInput = ($('#login-email')?.value || '').trim().toLowerCase();
    const pass = $('#login-password')?.value || '';
    const errEl = $('#login-error');

    const user = getUsers().find(
      u => u.active !== false && (u.email || '').trim().toLowerCase() === emailInput
    );

    if (!user || user.pass !== pass) {
      SoundFX.denied();
      if (errEl) {
        errEl.textContent = 'E-mail corporativo ou senha inválidos.';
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
    $('#btn-login')?.addEventListener('click', handleLoginSubmit);
    $('#btn-logout')?.addEventListener('click', handleLogout);

    $('#btn-theme-toggle')?.addEventListener('click', toggleTheme);
    $('#btn-sound-toggle')?.addEventListener('click', () => {
      const on = SoundFX.toggle();
      $('#btn-sound-toggle').textContent = on ? '🔊 Som' : '🔇 Mudo';
      toast(on ? 'Efeitos sonoros ativados.' : 'Efeitos sonoros silenciados.', 'info');
    });

    $('#card-status')?.addEventListener('change', syncCardEndDateAuto);
    $('#card-start-date')?.addEventListener('change', () => {
      if ($('#card-start-date')) $('#card-start-date').dataset.manualEdited = '1';
      if ($('#card-end-date')) $('#card-end-date').dataset.manualEdited = '';
      syncCardEndDateAuto();
    });
    $('#card-end-date')?.addEventListener('change', () => {
      if ($('#card-end-date')) $('#card-end-date').dataset.manualEdited = '1';
    });
    $('#card-planned')?.addEventListener('input', syncCardEndDateAuto);
    $('#card-executed')?.addEventListener('input', syncCardEndDateAuto);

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
      if ($('#new-sprint-name')) $('#new-sprint-name').value = `Sprint ${state.sprints.length + 14}`;
      if ($('#new-sprint-hours')) $('#new-sprint-hours').value = 10 * PRODUCTIVE_HOURS_PER_DAY;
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

    $('#bm-open-selected-memo-btn')?.addEventListener('click', () => {
      const firstRow = document.querySelector('#billing-table tbody tr[data-row-id]');
      if (!firstRow) return toast('Nenhuma demanda disponível na tabela.', 'info');
      firstRow.querySelector('.bm-memo-btn')?.click();
    });
    $('#btn-save-billing-rates')?.addEventListener('click', handleSaveBillingRates);
    $('#btn-reset-billing-rates')?.addEventListener('click', handleResetBillingRates);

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

    $('#btn-new-cascade')?.addEventListener('click', () => openCascadeModal(null));
    $('#form-cascade')?.addEventListener('submit', handleCascadeSubmit);
    $('#btn-cas-delete')?.addEventListener('click', handleDeleteCascadeItem);
    $('#btn-export-cascade-csv')?.addEventListener('click', exportCascadeItemsCsv);
    $('#btn-export-cascade-gantt')?.addEventListener('click', exportCascadeGanttVisual);
    $('#cascade-filter-sprint')?.addEventListener('change', renderCascadeModule);
    $('#cascade-filter-dev')?.addEventListener('change', renderCascadeModule);
    $('#cascade-filter-phase')?.addEventListener('change', renderCascadeModule);
  $('#cas-assignee')?.addEventListener('change', () => {
    renderCascadeResourceHint($('#cas-sprint')?.value || state.activeSprintId);
  });
  $('#cas-sprint')?.addEventListener('change', (e) => {
    renderCascadeResourceHint(e.target.value || state.activeSprintId);
  });
  $('#cas-planned')?.addEventListener('input', () => {
    renderCascadeResourceHint($('#cas-sprint')?.value || state.activeSprintId);
  });
  $('#cas-executed')?.addEventListener('input', () => {
    renderCascadeResourceHint($('#cas-sprint')?.value || state.activeSprintId);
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

  const CASCADE_PHASES = [
    { id: 'levantamento', label: 'Levantamento' },
    { id: 'desenho', label: 'Desenho Técnico' },
    { id: 'construcao', label: 'Construção / Dev' },
    { id: 'homologacao', label: 'Homologação / QA' },
    { id: 'implantacao', label: 'GMUD / Implantação' }
  ];

  let editingCascadeId = null;

  function getCascadeItems() {
    state.cascadeItems = Array.isArray(state.cascadeItems) ? state.cascadeItems : [];
    return state.cascadeItems;
  }

  function getCascadePhaseLabel(phaseId) {
    return CASCADE_PHASES.find(p => p.id === phaseId)?.label || phaseId || 'Levantamento';
  }

  function getCascadeSprintHoursForUser(userId, sprintId = state.activeSprintId) {
    const items = getCascadeItems().filter(
      it => it.sprintId === sprintId && it.assigneeId === userId && it.status !== 'cancelado'
    );
    const planned = +items.reduce((acc, it) => acc + (parseFloat(it.planned) || 0), 0).toFixed(1);
    const executed = +items.reduce((acc, it) => acc + (parseFloat(it.executed) || 0), 0).toFixed(1);
    const pending = +items
      .filter(it => it.status !== 'concluido')
      .reduce((acc, it) => acc + Math.max(0, (parseFloat(it.planned) || 0) - (parseFloat(it.executed) || 0)), 0)
      .toFixed(1);
    return { planned, executed, pending, items };
  }

  function getCascadeBoardCards(sprintId = state.activeSprintId) {
    return getCascadeItems()
      .filter(it => it.sprintId === sprintId && it.showOnBoard !== false && it.status !== 'cancelado')
      .map(it => ({
        id: it.id,
        sprintId: it.sprintId,
        dmd: it.code || it.dmd || 'CASC',
        storyId: '',
        title: it.title,
        assigneeId: it.assigneeId || 'UNASSIGNED',
        sp: parseFloat(it.sp) || 0,
        planned: parseFloat(it.planned) || 0,
        executed: parseFloat(it.executed) || 0,
        sei: it.sei || '',
        gmud: it.gmud || '',
        status: it.status || 'afazer',
        reqDoc: it.reqDoc || null,
        blockType: it.blockType || '',
        blockReason: it.blockReason || '',
        isCascade: true,
        cascadePhase: it.phase || 'levantamento',
        cascadeStart: it.startDate || '',
        cascadeEnd: it.endDate || ''
      }));
  }
function getCascadeResourcePool(sprintId = state.activeSprintId) {
  const rolesAllowed = new Set(['DEV', 'LT', 'QA', 'REQ']);
  return getUsers()
    .filter(u => u.active !== false && rolesAllowed.has(u.role))
    .map(u => {
      const av = getUnifiedResourceAvailability(u.id, sprintId);
      return { id: u.id, name: u.name, role: u.role, ...av };
    })
    .sort((a, b) => b.availableHours - a.availableHours || a.name.localeCompare(b.name));
}

function renderCascadeResourceHint(sprintId = state.activeSprintId) {
  const devSel = $('#cas-assignee');
  if (!devSel) return;
  let hintEl = document.getElementById('cas-assignee-pool-hint');
  if (!hintEl) {
    hintEl = document.createElement('small');
    hintEl.id = 'cas-assignee-pool-hint';
    hintEl.className = 'hint';
    hintEl.style.cssText = 'display:block;margin-top:4px;';
    devSel.insertAdjacentElement('afterend', hintEl);
  }
  const chosen = getCascadeResourcePool(sprintId).find(r => r.id === devSel.value);
  if (!chosen) {
    hintEl.textContent = 'Selecione um recurso para ver perfil e saldo disponível.';
    hintEl.style.color = '';
    return;
  }
  const plannedCas = Math.max(0, parseFloat($('#cas-planned')?.value) || 0);
  const afterLoad = +(chosen.availableHours - plannedCas).toFixed(1);
  hintEl.style.color = afterLoad < 0 ? 'var(--pink)' : '';
  hintEl.textContent =
    `Perfil: ${chosen.role} • Disp.: ${chosen.availableHours}h (de ${chosen.capNet}h)` +
    (plannedCas > 0 ? ` • Após etapa (${plannedCas}h): ${afterLoad}h` : '');
}
  function openCascadeModal(itemId = null) {
    const isEdit = !!itemId;
    const item = isEdit ? getCascadeItems().find(x => x.id === itemId) : null;
    editingCascadeId = isEdit ? item.id : null;

    const sp = getSprint();
    const devUsers = getDevUsers();
    const allItems = getCascadeItems().filter(x => x.id !== itemId);

    if ($('#cascade-modal-title')) {
      $('#cascade-modal-title').textContent = isEdit
        ? `Editar Demanda em Cascata — ${item.code || item.dmd || ''}`
        : 'Nova Demanda / Etapa em Cascata';
    }

    if ($('#cas-code')) $('#cas-code').value = isEdit ? (item.code || '') : `CASC-${String(getCascadeItems().length + 1).padStart(3, '0')}`;
    if ($('#cas-dmd')) $('#cas-dmd').value = isEdit ? (item.dmd || '') : '';
    if ($('#cas-title')) $('#cas-title').value = isEdit ? (item.title || '') : '';
    if ($('#cas-sei')) $('#cas-sei').value = isEdit ? (item.sei || '') : '';
    if ($('#cas-gmud')) $('#cas-gmud').value = isEdit ? (item.gmud || '') : '';

    const phaseSel = $('#cas-phase');
    if (phaseSel) {
      phaseSel.innerHTML = CASCADE_PHASES.map(p => `<option value="${p.id}">${p.label}</option>`).join('');
      phaseSel.value = isEdit ? (item.phase || 'levantamento') : 'levantamento';
    }

    const sprintSel = $('#cas-sprint');
    if (sprintSel) {
      sprintSel.innerHTML = `<option value="">Sem vínculo de Sprint</option>` +
        state.sprints.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
      sprintSel.value = isEdit ? (item.sprintId || '') : (sp?.id || '');
    }

    const devSel = $('#cas-assignee');
  if (devSel) {
    const targetSpId = isEdit ? (item.sprintId || sp?.id) : sp?.id;
    const pool = getCascadeResourcePool(targetSpId);
    devSel.innerHTML = `<option value="UNASSIGNED">A Definir (Não Alocado)</option>` +
      pool.map(r => `<option value="${r.id}">${r.name} — ${r.role} (${r.availableHours}h disp. / ${r.capNet}h)</option>`).join('');
    devSel.value = isEdit ? (item.assigneeId || 'UNASSIGNED') : 'UNASSIGNED';
    renderCascadeResourceHint(targetSpId);
  }

    const depSel = $('#cas-depends-on');
    if (depSel) {
      depSel.innerHTML = `<option value="">Nenhuma dependência</option>` +
        allItems.map(x => `<option value="${x.id}">${x.code || x.dmd || x.id} — ${x.title}</option>`).join('');
      depSel.value = isEdit ? (item.dependsOn || '') : '';
    }

    if ($('#cas-start')) $('#cas-start').value = isEdit ? (item.startDate || '') : (sp?.startDate || '');
    if ($('#cas-end')) $('#cas-end').value = isEdit ? (item.endDate || '') : (sp?.endDate || '');
    if ($('#cas-planned')) $('#cas-planned').value = isEdit ? (item.planned ?? 12) : 12;
    if ($('#cas-executed')) $('#cas-executed').value = isEdit ? (item.executed ?? 0) : 0;

    const statusSel = $('#cas-status');
    if (statusSel) {
      statusSel.innerHTML = getWorkflow().map(c => `<option value="${c.id}">${c.label}</option>`).join('');
      statusSel.value = isEdit ? (item.status || 'afazer') : 'afazer';
    }

    const boardCb = $('#cas-show-board');
    if (boardCb) {
      boardCb.checked = isEdit ? (item.showOnBoard !== false) : true;
    }

    const docObj = isEdit ? getCardDoc(item) : null;
    if ($('#cas-doc-url')) $('#cas-doc-url').value = docObj?.url || '';
    if ($('#cas-doc-title')) $('#cas-doc-title').value = docObj?.title || '';

    $('#btn-cas-delete')?.classList.toggle('hidden', !isEdit || !isPM());
    $('#modal-cascade')?.classList.remove('hidden');
  }

  function handleCascadeSubmit(e) {
    e.preventDefault();
    const code = ($('#cas-code')?.value || '').trim() || `CASC-${Date.now().toString().slice(-4)}`;
    const dmd = ($('#cas-dmd')?.value || '').trim();
    const title = ($('#cas-title')?.value || '').trim();
    const sei = ($('#cas-sei')?.value || '').trim();
    const gmud = ($('#cas-gmud')?.value || '').trim();
    const phase = $('#cas-phase')?.value || 'levantamento';
    const sprintId = $('#cas-sprint')?.value || null;
    const assigneeId = $('#cas-assignee')?.value || 'UNASSIGNED';
    const dependsOn = $('#cas-depends-on')?.value || '';
    const startDate = $('#cas-start')?.value || '';
    const endDate = $('#cas-end')?.value || '';
    const planned = Math.max(0, parseFloat($('#cas-planned')?.value) || 0);
    const executed = Math.max(0, parseFloat($('#cas-executed')?.value) || 0);
    const status = $('#cas-status')?.value || 'afazer';
    const showOnBoard = !!$('#cas-show-board')?.checked;
    const docUrl = ($('#cas-doc-url')?.value || '').trim();
    const docTitle = ($('#cas-doc-title')?.value || '').trim();

    if (!title) {
      SoundFX.denied();
      return toast('Informe o título da demanda/etapa em cascata.', 'error');
    }
    if (startDate && endDate && endDate < startDate) {
      SoundFX.denied();
      return toast('A data de término não pode ser anterior à data de início.', 'error');
    }
    if (docUrl && !isValidProdespLink(docUrl)) {
      SoundFX.denied();
      return toast('Informe um link válido (https://...) para o SharePoint/OneDrive.', 'error');
    }

    const items = getCascadeItems();
    if (editingCascadeId) {
      const target = items.find(x => x.id === editingCascadeId);
      if (!target) return;
      const prevExec = target.executed || 0;
      Object.assign(target, {
        code,
        dmd: dmd || code,
        title,
        sei,
        gmud,
        phase,
        sprintId,
        assigneeId,
        dependsOn,
        startDate,
        endDate,
        planned,
        executed,
        status,
        showOnBoard,
        reqDoc: docUrl ? buildDocObject(docUrl, docTitle) : target.reqDoc
      });
      if (executed > prevExec && executed >= planned && planned > 0) {
        notify(`✅ Etapa Cascata Concluída — ${code}`, `${title} atingiu ${executed}h/${planned}h.`, 'info');
      }
      saveState();
      SoundFX.chime();
      toast(`Demanda em cascata ${code} atualizada!`, 'success');
    } else {
      items.push({
        id: 'cas_' + Date.now(),
        code,
        dmd: dmd || code,
        title,
        sei,
        gmud,
        phase,
        sprintId,
        assigneeId,
        dependsOn,
        startDate,
        endDate,
        planned,
        executed,
        status,
        showOnBoard,
        reqDoc: docUrl ? buildDocObject(docUrl, docTitle) : null,
        createdAt: Date.now()
      });
      saveState();
      SoundFX.chime();
      toast(`Demanda em cascata ${code} criada!`, 'success');
    }

    editingCascadeId = null;
    $('#modal-cascade')?.classList.add('hidden');
    renderAll();
  }

  function handleDeleteCascadeItem() {
    if (!editingCascadeId) return;
    if (!isPM() && !hasAnyRole(['LT'])) {
      SoundFX.denied();
      return toast('Apenas PM ou LT podem excluir itens da cascata.', 'error');
    }
    if (!confirm('Excluir este item da cascata?')) return;
    state.cascadeItems = getCascadeItems().filter(x => x.id !== editingCascadeId);
    editingCascadeId = null;
    saveState();
    $('#modal-cascade')?.classList.add('hidden');
    SoundFX.drop();
    toast('Item da cascata removido.', 'info');
    renderAll();
  }

  function renderCascadeGantt(items) {
    const container = $('#cascade-gantt-chart');
    if (!container) return;

    const dated = items.filter(it => it.startDate && it.endDate);
    if (!dated.length) {
      container.innerHTML = '<div class="hint" style="padding:16px;">Defina data de início e fim nas etapas da cascata para visualizar o gráfico de Gantt.</div>';
      return;
    }

    const dayMs = 86400000;
    const parseDay = (iso) => new Date(`${iso}T00:00:00`).getTime();
    const minTs = Math.min(...dated.map(it => parseDay(it.startDate)));
    const maxTs = Math.max(...dated.map(it => parseDay(it.endDate)));
    const totalDays = Math.max(1, Math.round((maxTs - minTs) / dayMs) + 1);

    const dayHeaders = [];
    for (let i = 0; i < totalDays; i++) {
      const d = new Date(minTs + i * dayMs);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      dayHeaders.push(`<div class="gantt-day-col">${dd}/${mm}</div>`);
    }

    const rowsHtml = dated.map(it => {
      const startIdx = Math.max(0, Math.round((parseDay(it.startDate) - minTs) / dayMs));
      const spanDays = Math.max(1, Math.round((parseDay(it.endDate) - parseDay(it.startDate)) / dayMs) + 1);
      const leftPct = (startIdx / totalDays) * 100;
      const widthPct = Math.min(100 - leftPct, (spanDays / totalDays) * 100);
      const pctDone = it.planned > 0 ? Math.min(100, Math.round(((it.executed || 0) / it.planned) * 100)) : 0;
      const dev = it.assigneeId && it.assigneeId !== 'UNASSIGNED' ? getUser(it.assigneeId) : null;
      const depItem = it.dependsOn ? getCascadeItems().find(x => x.id === it.dependsOn) : null;
      const depBlocked = depItem && depItem.status !== 'concluido';

      return `
        <div class="gantt-row">
          <div class="gantt-task-info">
            <div>
              <strong>${it.code || it.dmd}</strong> • <span class="badge badge-cascade">${getCascadePhaseLabel(it.phase)}</span>
            </div>
            <div class="gantt-task-title">${it.title}</div>
            <div class="hint">
              👤 ${dev ? dev.name.split(' ')[0] : 'A definir'} • ${it.executed || 0}h / ${it.planned || 0}h (${pctDone}%)
              ${depItem ? ` • 🔗 Dep: ${depItem.code || depItem.dmd}${depBlocked ? ' ⚠️' : ''}` : ''}
            </div>
          </div>
          <div class="gantt-timeline-track" style="--gantt-cols:${totalDays};">
            <div class="gantt-grid-bg">${dayHeaders.join('')}</div>
            <div class="gantt-bar ${it.status === 'bloqueado' ? 'is-blocked' : ''}"
                 style="left:${leftPct}%;width:${widthPct}%;"
                 title="${it.title} (${formatDateBr(it.startDate)} → ${formatDateBr(it.endDate)})">
              <div class="gantt-bar-fill" style="width:${pctDone}%;"></div>
              <span class="gantt-bar-label">${pctDone}%</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="gantt-wrapper">
        <div class="gantt-header">
          <div class="gantt-task-col-head">Etapa / Demanda</div>
          <div class="gantt-days-head" style="grid-template-columns:repeat(${totalDays}, minmax(54px, 1fr));">
            ${dayHeaders.join('')}
          </div>
        </div>
        <div class="gantt-body">${rowsHtml}</div>
      </div>
    `;
  }

  function renderCascadeModule() {
    const tbody = $('#cascade-table tbody');
    if (!tbody) return;

    const sp = getSprint();
    const filterSprint = $('#cascade-filter-sprint')?.value || 'ALL';
    const filterDev = $('#cascade-filter-dev')?.value || 'ALL';
    const filterPhase = $('#cascade-filter-phase')?.value || 'ALL';

    const devFilterSel = $('#cascade-filter-dev');
    if (devFilterSel && devFilterSel.options.length <= 1) {
      devFilterSel.innerHTML = `<option value="ALL">Todos os Devs</option>` +
        getDevUsers().map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      devFilterSel.value = filterDev;
    }

    const sprintFilterSel = $('#cascade-filter-sprint');
    if (sprintFilterSel && sprintFilterSel.options.length <= 1) {
      sprintFilterSel.innerHTML = `<option value="ALL">Todas as Sprints</option><option value="ACTIVE">${sp?.name || 'Sprint Atual'}</option>` +
        state.sprints.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
      sprintFilterSel.value = filterSprint;
    }

    const allItems = getCascadeItems();
    const filtered = allItems.filter(it => {
      if (filterSprint === 'ACTIVE' && it.sprintId !== sp?.id) return false;
      if (filterSprint !== 'ALL' && filterSprint !== 'ACTIVE' && it.sprintId !== filterSprint) return false;
      if (filterDev !== 'ALL' && it.assigneeId !== filterDev) return false;
      if (filterPhase !== 'ALL' && it.phase !== filterPhase) return false;
      return true;
    });

    const totalPlanned = filtered.reduce((a, x) => a + (parseFloat(x.planned) || 0), 0);
    const totalExec = filtered.reduce((a, x) => a + (parseFloat(x.executed) || 0), 0);
    const onBoardCount = filtered.filter(x => x.sprintId === sp?.id && x.showOnBoard !== false).length;

    const kpiBox = $('#cascade-kpis');
    if (kpiBox) {
      kpiBox.innerHTML = `
        <div class="kpi-card glass"><span>ETAPAS / ITENS</span><strong class="neon-cyan">${filtered.length}</strong><small>Total filtrado na cascata</small></div>
        <div class="kpi-card glass"><span>HORAS PLANEJADAS</span><strong class="neon-purple">${totalPlanned}h</strong><small>Vinculadas aos recursos</small></div>
        <div class="kpi-card glass"><span>HORAS EXECUTADAS</span><strong class="neon-emerald">${totalExec}h</strong><small>Progresso acumulado</small></div>
        <div class="kpi-card glass"><span>NO BOARD (${sp?.name || 'Sprint'})</span><strong style="color:#34d399;">${onBoardCount}</strong><small>Destaque verde + CASCATA</small></div>
      `;
    }

    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="hint" style="text-align:center;padding:20px;">Nenhuma demanda em cascata cadastrada com este filtro.</td></tr>';
    } else {
      tbody.innerHTML = filtered.map(it => {
        const spObj = state.sprints.find(s => s.id === it.sprintId);
        const dev = it.assigneeId && it.assigneeId !== 'UNASSIGNED' ? getUser(it.assigneeId) : null;
        const saldo = +((parseFloat(it.planned) || 0) - (parseFloat(it.executed) || 0)).toFixed(1);
        return `
          <tr>
            <td><strong>${it.code || it.dmd}</strong><div class="hint">${it.dmd || ''}</div></td>
            <td><strong>${it.title}</strong>${it.sei ? `<div class="hint">SEI: ${it.sei}</div>` : ''}</td>
            <td><span class="badge badge-cascade">${getCascadePhaseLabel(it.phase)}</span></td>
            <td>${spObj ? spObj.name : '<span class="hint">Sem sprint</span>'}</td>
            <td>${dev ? dev.name : '<span class="hint">A definir</span>'}</td>
            <td>${formatDateBr(it.startDate)} → ${formatDateBr(it.endDate)}</td>
            <td><strong>${it.executed || 0}h</strong> / ${it.planned || 0}h <span class="hint">(rest: ${saldo}h)</span></td>
            <td>${it.showOnBoard !== false ? '<span class="badge badge-cascade">Board ✓</span>' : '<span class="hint">Oculto</span>'}</td>
            <td><button type="button" class="btn-secondary btn-edit-cascade" data-id="${it.id}" style="padding:4px 8px;font-size:11px;">Editar</button></td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.btn-edit-cascade').forEach(btn => {
        btn.addEventListener('click', () => openCascadeModal(btn.dataset.id));
      });
    }

    renderCascadeGantt(filtered);
  }

  function exportCascadeItemsCsv() {
    const items = getCascadeItems();
    const headers = [
      'Codigo', 'Demanda', 'Titulo', 'Fase', 'Sprint', 'Responsavel',
      'Inicio', 'Termino', 'Horas Planejadas', 'Horas Executadas',
      'Status', 'SEI', 'GMUD', 'Link Doc'
    ];
    const rows = items.map(it => {
      const spName = state.sprints.find(s => s.id === it.sprintId)?.name || '';
      const devName = it.assigneeId && it.assigneeId !== 'UNASSIGNED' ? (getUser(it.assigneeId)?.name || '') : '';
      return [
        it.code || '',
        it.dmd || '',
        it.title || '',
        getCascadePhaseLabel(it.phase),
        spName,
        devName,
        it.startDate || '',
        it.endDate || '',
        it.planned || 0,
        it.executed || 0,
        it.status || '',
        it.sei || '',
        it.gmud || '',
        it.reqDoc?.url || ''
      ];
    });

    const csv = [headers, ...rows]
      .map(r => r.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';'))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'demandas_cascata_projeto.csv';
    a.click();
    URL.revokeObjectURL(url);
    SoundFX.chime();
    toast('CSV das demandas em cascata exportado!', 'success');
  }

  function exportCascadeGanttVisual() {
    const ganttEl = $('#cascade-gantt-chart');
    if (!ganttEl) return;

    const svgData = `
      <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="680">
        <rect width="100%" height="100%" fill="#0b1120" />
        <foreignObject x="16" y="16" width="1168" height="648">
          <div xmlns="http://www.w3.org/1999/xhtml" style="color:#f8fafc;font-family:sans-serif;">
            ${ganttEl.innerHTML}
          </div>
        </foreignObject>
      </svg>
    `;
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gantt_demandas_cascata.svg';
    a.click();
    URL.revokeObjectURL(url);
    if (typeof SoundFX?.chime === 'function') SoundFX.chime();
    toast('Gráfico de Gantt exportado (.svg)!', 'success');
  }

  function addBusinessDaysIso(startIso, businessDays) {
    if (!startIso || !startIso.includes('-')) return '';
    const [y, m, d] = startIso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (Number.isNaN(dt.getTime())) return '';
    let remaining = Math.max(0, Math.ceil(businessDays) - 1);
    while (remaining > 0) {
      dt.setDate(dt.getDate() + 1);
      const day = dt.getDay();
      if (day !== 0 && day !== 6) remaining--;
    }
    const ry = dt.getFullYear();
    const rm = String(dt.getMonth() + 1).padStart(2, '0');
    const rd = String(dt.getDate()).padStart(2, '0');
    return `${ry}-${rm}-${rd}`;
  }

  function computeEndDateFromHours(startIso, planned, executed, hoursPerDay = PRODUCTIVE_HOURS_PER_DAY) {
    if (!startIso) return '';
    const remHours = Math.max(0, (parseFloat(planned) || 0) - (parseFloat(executed) || 0));
    const effHours = remHours > 0 ? remHours : (parseFloat(planned) || 0);
    const daysNeeded = Math.max(1, Math.ceil(effHours / Math.max(1, hoursPerDay)));
    return addBusinessDaysIso(startIso, daysNeeded);
  }

  function getNextSprintFor(sprintId = state.activeSprintId) {
    const sp = getSprint(sprintId);
    const currentNumMatch = String(sp?.name || '').match(/(\d+)/);
    const currentNum = currentNumMatch ? parseInt(currentNumMatch[1], 10) : null;

    if (currentNum !== null) {
      const exactNext = state.sprints.find(s => {
        if (s.id === sprintId || s.status === 'encerrada') return false;
        const m = String(s.name || '').match(/(\d+)/);
        return m && parseInt(m[1], 10) === currentNum + 1;
      });
      if (exactNext) return exactNext;
    }

    const idx = state.sprints.findIndex(s => s.id === sprintId);
    if (idx > 0 && state.sprints[idx - 1]?.status !== 'encerrada') {
      return state.sprints[idx - 1];
    }

    const openOther = state.sprints.find(s => s.id !== sprintId && s.status !== 'encerrada');
    if (openOther) return openOther;

    const nextLabelNum = currentNum !== null ? currentNum + 1 : state.sprints.length + 1;
    return {
      id: `next_sp_${nextLabelNum}`,
      name: `Sprint ${nextLabelNum}`,
      startDate: sp?.endDate || getTodayIsoLocal(),
      endDate: sp?.endDate || getTodayIsoLocal(),
      workDays: sp?.workDays || 10,
      baseHours: getSprintBaseHours(sp),
      status: 'liberada',
      bh: {}
    };
  }

  function evaluateCardOverflowAndRisk({ sprintId, assigneeId, planned, executed, startDate, endDate, ignoreCardId = null }) {
    const sp = getSprint(sprintId);
    const planVal = Math.max(0, parseFloat(planned) || 0);
    const execVal = Math.max(0, parseFloat(executed) || 0);
    const remHours = Math.max(0, +(planVal - execVal).toFixed(1));

    if (!sp || !assigneeId || assigneeId === 'UNASSIGNED' || remHours <= 0) {
      return { hasOverflow: false, isHighRisk: false, overflowHours: 0, fitsInSprintHours: remHours, nextSprintName: '' };
    }

    const baseHours = getSprintBaseHours(sp);
    const bh = parseFloat(sp?.bh?.[assigneeId]) || 0;
    const capNet = Math.max(0, +(baseHours - bh * PRODUCTIVE_HOURS_PER_DAY).toFixed(1));

    const otherCards = getSprintCards(sp.id).filter(c => c.id !== ignoreCardId && c.status !== 'cancelado' && c.assigneeId === assigneeId);
    const cas = getCascadeSprintHoursForUser(assigneeId, sp.id);
    const routine = getUserRoutineHours(assigneeId, sp.id);

    const usedByOthers = otherCards.reduce((acc, c) => {
      const cPlan = Math.max(0, parseFloat(c.planned) || 0);
      const cExec = Math.max(0, parseFloat(c.executed) || 0);
      const cRem = c.status === 'concluido' ? 0 : Math.max(0, cPlan - cExec);
      const cShare = c.overflowToNextSprint ? Math.max(0, cPlan - (c.overflowHours || 0)) : cPlan;
      return acc + Math.max(cExec + cRem, cShare * 0 + cExec + Math.min(cRem, cShare));
    }, 0) + cas.executed + cas.pending + routine;

    const availableInSprint = Math.max(0, +(capNet - usedByOthers).toFixed(1));
    const overflowHours = Math.max(0, +(remHours - availableInSprint).toFixed(1));
    const fitsInSprintHours = +(remHours - overflowHours).toFixed(1);

    const calcEnd = endDate || computeEndDateFromHours(startDate || getTodayIsoLocal(), planVal, execVal);
    const exceedsSprintEnd = !!(calcEnd && sp.endDate && calcEnd > sp.endDate);
    const hasOverflow = overflowHours > 0 || exceedsSprintEnd;
    const isHighRisk = hasOverflow || (planVal > 0 && (execVal / planVal) < 0.25 && remHours > PRODUCTIVE_HOURS_PER_DAY * 3);

    const nextSp = getNextSprintFor(sp.id);
    return {
      hasOverflow,
      isHighRisk,
      overflowHours: overflowHours > 0 ? overflowHours : remHours,
      fitsInSprintHours,
      availableInSprint,
      nextSprintName: nextSp?.name || 'Próxima Sprint'
    };
  }

  function promptOverflowDecision(info, cardTitle) {
    const msg = [
      `⚠️ Risco alto de entrega na Sprint atual para "${cardTitle}".`,
      `Horas restantes/planejadas (${info.overflowHours}h) excedem a folga/janela disponível (${info.availableInSprint ?? 0}h) para este recurso.`,
      `Deseja marcar/enviar o excedente para transbordo na ${info.nextSprintName}?`
    ].join('\n\n');
    return window.confirm(msg);
  }

  function getAdjustedUserCapacityStats(userId, sprintId = state.activeSprintId) {
    const sp = getSprint(sprintId);
    const baseHours = getSprintBaseHours(sp);
    const bh = parseFloat(sp?.bh?.[userId]) || 0;
    const capNet = Math.max(0, +(baseHours - bh * PRODUCTIVE_HOURS_PER_DAY).toFixed(1));
    const userCards = getSprintCards(sprintId).filter(c => c.assigneeId === userId && c.status !== 'cancelado');
    const cas = getCascadeSprintHoursForUser(userId, sprintId);
    const execRoutine = +getUserRoutineHours(userId, sprintId).toFixed(1);

    let plannedCards = cas.planned;
    let execCards = cas.executed;
    let pendCards = cas.pending;
    let runningLoad = execCards + pendCards + execRoutine;
    let overflowExcess = 0;

    userCards.forEach(c => {
      const p = Math.max(0, parseFloat(c.planned) || 0);
      const ex = Math.max(0, parseFloat(c.executed) || 0);
      const rem = c.status === 'concluido' ? 0 : Math.max(0, p - ex);

      if (c.overflowToNextSprint) {
        const currentTotal = runningLoad + ex + rem;
        if (currentTotal > capNet) {
          const excess = +(currentTotal - capNet).toFixed(1);
          overflowExcess += excess;
          plannedCards += Math.max(0, p - excess);
          pendCards += Math.max(0, rem - excess);
          execCards += ex;
          runningLoad = capNet;
          return;
        }
      }

      plannedCards += p;
      execCards += ex;
      pendCards += rem;
      runningLoad += ex + rem;
    });

    const execTotal = +(execCards + execRoutine).toFixed(1);
    const saldo = +(capNet - execTotal - pendCards).toFixed(1);
    return {
      baseHours,
      bh,
      capNet,
      plannedCards: +plannedCards.toFixed(1),
      execCards: +execCards.toFixed(1),
      pendCards: +pendCards.toFixed(1),
      execRoutine,
      execTotal,
      saldo,
      overflowExcess: +overflowExcess.toFixed(1)
    };
  }

  async function initApp() {
    applySavedTheme();
    ensureFirstPasswordModal();
    bindEvents();
    initSingleFloatingHorizontalScrollbar();
    initFirebaseSync();

    const base = getFirebaseBaseUrl();
    if (base) {
      await Promise.race([
        pullFirebaseState(),
        new Promise(resolve => setTimeout(resolve, 2500))
      ]);
    }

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
  // =========================================================================
  // MOTOR DE AGENDA ÚNICA POR DEV (ÁGIL + CASCATA + PARALELO BIDIRECIONAL)
  // =========================================================================

  function nextBusinessDayIso(iso) {
    if (!iso || !iso.includes('-')) return getTodayIsoLocal();
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    do {
      dt.setDate(dt.getDate() + 1);
    } while (dt.getDay() === 0 || dt.getDay() === 6);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function ensureBusinessDayIso(iso) {
    if (!iso || !iso.includes('-')) return getTodayIsoLocal();
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    while (dt.getDay() === 0 || dt.getDay() === 6) {
      dt.setDate(dt.getDate() + 1);
    }
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function calcEndWithDailyRate(startIso, planned, executed = 0, dailyHours = PRODUCTIVE_HOURS_PER_DAY) {
    const baseStart = ensureBusinessDayIso(startIso || getTodayIsoLocal());
    const rem = Math.max(0, (parseFloat(planned) || 0) - (parseFloat(executed) || 0));
    const eff = rem > 0 ? rem : (parseFloat(planned) || 0);
    if (eff <= 0) return baseStart;
    const daysNeeded = Math.max(1, Math.ceil(eff / Math.max(0.5, dailyHours)));
    return addBusinessDaysIso(baseStart, daysNeeded);
  }

  function makeActivityKey(type, id) {
    return `${type}:${id}`;
  }

  function parseActivityKey(key) {
    if (!key || !key.includes(':')) return null;
    const idx = key.indexOf(':');
    return { type: key.slice(0, idx), id: key.slice(idx + 1) };
  }

  function findActivityByKey(key) {
    const parsed = parseActivityKey(key);
    if (!parsed) return null;
    if (parsed.type === 'agile') {
      const ref = (state.cards || []).find(c => c.id === parsed.id);
      return ref ? { key, type: 'agile', ref } : null;
    }
    if (parsed.type === 'cascade') {
      const ref = getCascadeItems().find(t => t.id === parsed.id);
      return ref ? { key, type: 'cascade', ref } : null;
    }
    return null;
  }

  function getUnifiedDevActivities(devId, excludeKey = null) {
    if (!devId || devId === 'UNASSIGNED') return [];
    const closed = new Set(['concluido', 'cancelado']);

    const agile = (state.cards || [])
      .filter(c => c.assigneeId === devId && !closed.has(c.status))
      .map(c => ({
        key: makeActivityKey('agile', c.id),
        type: 'agile',
        id: c.id,
        label: `[Ágil] ${c.dmd || 'CARD'} — ${c.title}`,
        planned: parseFloat(c.planned) || 0,
        executed: parseFloat(c.executed) || 0,
        startDate: c.startDate || '',
        endDate: c.endDate || '',
        parallelWithKey: c.parallelWithKey || '',
        dependsOn: '',
        orderTs: c.createdAt || 0,
        ref: c
      }));

    const cascade = getCascadeItems()
      .filter(t => t.assigneeId === devId && !closed.has(t.status))
      .map(t => ({
        key: makeActivityKey('cascade', t.id),
        type: 'cascade',
        id: t.id,
        label: `[Cascata] ${t.code || t.dmd || 'CASC'} — ${t.title}`,
        planned: parseFloat(t.planned) || 0,
        executed: parseFloat(t.executed) || 0,
        startDate: t.startDate || '',
        endDate: t.endDate || '',
        parallelWithKey: t.parallelWithKey || '',
        dependsOn: t.dependsOn || '',
        orderTs: t.createdAt || 0,
        ref: t
      }));

    return [...agile, ...cascade]
      .filter(it => it.key !== excludeKey)
      .sort((a, b) => {
        if (a.startDate && b.startDate && a.startDate !== b.startDate) {
          return a.startDate.localeCompare(b.startDate);
        }
        return (a.orderTs || 0) - (b.orderTs || 0);
      });
  }

  function getLastEndDateForDev(devId, excludeKey = null) {
    const list = getUnifiedDevActivities(devId, excludeKey).filter(it => it.endDate);
    if (!list.length) return '';
    return list.reduce((max, it) => (it.endDate > max ? it.endDate : max), list[0].endDate);
  }

  function syncBidirectionalParallel(currentKey, partnerKey) {
    const curr = findActivityByKey(currentKey);
    if (!curr) return;

    const oldPartnerKey = curr.ref.parallelWithKey || '';
    if (oldPartnerKey && oldPartnerKey !== partnerKey) {
      const oldPartner = findActivityByKey(oldPartnerKey);
      if (oldPartner && oldPartner.ref.parallelWithKey === currentKey) {
        oldPartner.ref.parallelWithKey = '';
        oldPartner.ref.isParallel = false;
      }
    }

    if (!partnerKey) {
      curr.ref.parallelWithKey = '';
      curr.ref.isParallel = false;
      return;
    }

    const partner = findActivityByKey(partnerKey);
    if (!partner) {
      curr.ref.parallelWithKey = '';
      curr.ref.isParallel = false;
      return;
    }

    curr.ref.parallelWithKey = partnerKey;
    curr.ref.isParallel = true;
    partner.ref.parallelWithKey = currentKey;
    partner.ref.isParallel = true;
  }

  function recalculateUnifiedDevSchedule(devId) {
    if (!devId || devId === 'UNASSIGNED') return;
    const all = getUnifiedDevActivities(devId, null);
    if (!all.length) return;

    const byKey = new Map(all.map(it => [it.key, it]));
    const visited = new Set();
    let cursorEnd = '';

    for (const item of all) {
      if (visited.has(item.key)) continue;

      const partner = item.parallelWithKey ? byKey.get(item.parallelWithKey) : null;

      const getDepMinStart = (it) => {
        if (it.type === 'cascade' && it.dependsOn) {
          const dep = getCascadeItems().find(x => x.id === it.dependsOn);
          if (dep && dep.endDate) return nextBusinessDayIso(dep.endDate);
        }
        return '';
      };

      let startCandidate = cursorEnd
        ? nextBusinessDayIso(cursorEnd)
        : ensureBusinessDayIso(item.startDate || getSprint()?.startDate || getTodayIsoLocal());

      const depMinA = getDepMinStart(item);
      if (depMinA && depMinA > startCandidate) startCandidate = depMinA;

      if (partner && !visited.has(partner.key)) {
        const depMinB = getDepMinStart(partner);
        if (depMinB && depMinB > startCandidate) startCandidate = depMinB;

        const halfRate = PRODUCTIVE_HOURS_PER_DAY / 2;
        const endA = calcEndWithDailyRate(startCandidate, item.planned, item.executed, halfRate);
        const endB = calcEndWithDailyRate(startCandidate, partner.planned, partner.executed, halfRate);

        item.ref.startDate = startCandidate;
        item.ref.endDate = endA;
        partner.ref.startDate = startCandidate;
        partner.ref.endDate = endB;

        visited.add(item.key);
        visited.add(partner.key);

        const maxEnd = endA > endB ? endA : endB;
        cursorEnd = !cursorEnd || maxEnd > cursorEnd ? maxEnd : cursorEnd;
      } else {
        const endA = calcEndWithDailyRate(startCandidate, item.planned, item.executed, PRODUCTIVE_HOURS_PER_DAY);
        item.ref.startDate = startCandidate;
        item.ref.endDate = endA;
        visited.add(item.key);
        cursorEnd = !cursorEnd || endA > cursorEnd ? endA : cursorEnd;
      }
    }
  }

  function injectParallelUI({ formId, prefix, devSelId, startInpId, endInpId, plannedInpId, executedInpId }) {
    const form = document.getElementById(formId);
    if (!form || document.getElementById(`${prefix}-parallel-wrap`)) return null;

    const wrap = document.createElement('div');
    wrap.id = `${prefix}-parallel-wrap`;
    wrap.className = 'form-group';
    wrap.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;background:rgba(15,23,42,0.55);border:1px solid rgba(34,211,238,0.22);';
    wrap.innerHTML = `
      <label class="checkbox-inline" style="margin-top:0;display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" id="${prefix}-parallel-flag" />
        <span><strong>Executar em paralelo</strong> com outra atividade deste dev (Ágil ou Cascata)</span>
      </label>
      <div id="${prefix}-parallel-select-box" class="hidden" style="margin-top:8px;">
        <label style="font-size:11px;color:var(--text-muted);display:block;margin-bottom:4px;">Selecione a atividade paralela (as datas de ambas serão recalculadas dividindo a capacidade diária):</label>
        <select id="${prefix}-parallel-with" class="select-dark" style="width:100%;">
          <option value="">Selecione...</option>
        </select>
      </div>
    `;

    const footer = form.querySelector('.modal-footer');
    if (footer) form.insertBefore(wrap, footer);
    else form.appendChild(wrap);

    const cb = document.getElementById(`${prefix}-parallel-flag`);
    const selBox = document.getElementById(`${prefix}-parallel-select-box`);
    const sel = document.getElementById(`${prefix}-parallel-with`);

    function refreshOptions(currentKey = null) {
      const devId = document.getElementById(devSelId)?.value || 'UNASSIGNED';
      const opts = getUnifiedDevActivities(devId, currentKey);
      const prevVal = sel.value;
      sel.innerHTML = `<option value="">Selecione uma atividade...</option>` +
        opts.map(o => `<option value="${o.key}">${o.label} (${formatDateBr(o.startDate)} → ${formatDateBr(o.endDate)})</option>`).join('');
      if (prevVal && opts.some(o => o.key === prevVal)) sel.value = prevVal;
    }

    function previewDates() {
      const devId = document.getElementById(devSelId)?.value || 'UNASSIGNED';
      const startInp = document.getElementById(startInpId);
      const endInp = document.getElementById(endInpId);
      const planned = parseFloat(document.getElementById(plannedInpId)?.value) || 0;
      const executed = parseFloat(document.getElementById(executedInpId)?.value) || 0;
      if (!startInp || !endInp) return;

      const isPar = cb.checked && !!sel.value;
      if (isPar) {
        const partner = findActivityByKey(sel.value);
        if (partner && partner.ref.startDate) {
          startInp.value = partner.ref.startDate;
        }
        endInp.value = calcEndWithDailyRate(startInp.value || getTodayIsoLocal(), planned, executed, PRODUCTIVE_HOURS_PER_DAY / 2);
      } else {
        const currentKey = form.dataset.currentActivityKey || null;
        const lastEnd = getLastEndDateForDev(devId, currentKey);
        if (lastEnd) {
          startInp.value = nextBusinessDayIso(lastEnd);
        } else if (!startInp.value) {
          startInp.value = ensureBusinessDayIso(getSprint()?.startDate || getTodayIsoLocal());
        }
        endInp.value = calcEndWithDailyRate(startInp.value, planned, executed, PRODUCTIVE_HOURS_PER_DAY);
      }
    }

    cb.addEventListener('change', () => {
      selBox.classList.toggle('hidden', !cb.checked);
      if (cb.checked) refreshOptions(form.dataset.currentActivityKey || null);
      else sel.value = '';
      previewDates();
    });

    sel.addEventListener('change', previewDates);
    document.getElementById(devSelId)?.addEventListener('change', () => {
      refreshOptions(form.dataset.currentActivityKey || null);
      previewDates();
    });
    document.getElementById(plannedInpId)?.addEventListener('input', previewDates);
    document.getElementById(executedInpId)?.addEventListener('input', previewDates);

    return { refreshOptions, previewDates, cb, selBox, sel };
  }

  function setupUnifiedSchedulingHooks() {
    const cardUI = injectParallelUI({
      formId: 'form-card',
      prefix: 'card',
      devSelId: 'card-assignee',
      startInpId: 'card-start-date',
      endInpId: 'card-end-date',
      plannedInpId: 'card-planned',
      executedInpId: 'card-executed'
    });

    const casUI = injectParallelUI({
      formId: 'form-cascade',
      prefix: 'cas',
      devSelId: 'cas-assignee',
      startInpId: 'cas-start',
      endInpId: 'cas-end',
      plannedInpId: 'cas-planned',
      executedInpId: 'cas-executed'
    });

    const _origOpenCardModal = openCardModal;
    openCardModal = function (cardId = null, forcedStatus = null) {
      _origOpenCardModal(cardId, forcedStatus);
      const form = document.getElementById('form-card');
      const card = cardId ? state.cards.find(c => c.id === cardId) : null;
      const currentKey = card ? makeActivityKey('agile', card.id) : null;
      if (form) form.dataset.currentActivityKey = currentKey || '';
      if (cardUI) {
        cardUI.refreshOptions(currentKey);
        const hasPar = !!(card && card.parallelWithKey);
        cardUI.cb.checked = hasPar;
        cardUI.selBox.classList.toggle('hidden', !hasPar);
        cardUI.sel.value = hasPar ? card.parallelWithKey : '';
        if (!card) cardUI.previewDates();
      }
    };

    const _origHandleCardSubmit = handleCardSubmit;
    handleCardSubmit = function (e) {
      const beforeIds = new Set(state.cards.map(c => c.id));
      const editId = $('#card-edit-id')?.value || '';
      const chosenParallel = cardUI?.cb.checked ? (cardUI.sel.value || '') : '';
      const prevDev = editId ? (state.cards.find(c => c.id === editId)?.assigneeId || '') : '';

      _origHandleCardSubmit(e);

      const targetCard = editId
        ? state.cards.find(c => c.id === editId)
        : state.cards.find(c => !beforeIds.has(c.id));

      if (targetCard) {
        const key = makeActivityKey('agile', targetCard.id);
        syncBidirectionalParallel(key, chosenParallel);
        if (prevDev && prevDev !== targetCard.assigneeId) {
          recalculateUnifiedDevSchedule(prevDev);
        }
        recalculateUnifiedDevSchedule(targetCard.assigneeId);
        saveState();
        renderAll();
      }
    };

    const _origOpenCascadeModal = openCascadeModal;
    openCascadeModal = function (itemId = null) {
      _origOpenCascadeModal(itemId);
      const form = document.getElementById('form-cascade');
      const item = itemId ? getCascadeItems().find(x => x.id === itemId) : null;
      const currentKey = item ? makeActivityKey('cascade', item.id) : null;
      if (form) form.dataset.currentActivityKey = currentKey || '';
      if (casUI) {
        casUI.refreshOptions(currentKey);
        const hasPar = !!(item && item.parallelWithKey);
        casUI.cb.checked = hasPar;
        casUI.selBox.classList.toggle('hidden', !hasPar);
        casUI.sel.value = hasPar ? item.parallelWithKey : '';
        if (!item) casUI.previewDates();
      }
    };

    const _origHandleCascadeSubmit = handleCascadeSubmit;
    handleCascadeSubmit = function (e) {
      const beforeIds = new Set(getCascadeItems().map(x => x.id));
      const editId = editingCascadeId || '';
      const chosenParallel = casUI?.cb.checked ? (casUI.sel.value || '') : '';
      const prevDev = editId ? (getCascadeItems().find(x => x.id === editId)?.assigneeId || '') : '';

      _origHandleCascadeSubmit(e);

      const targetItem = editId
        ? getCascadeItems().find(x => x.id === editId)
        : getCascadeItems().find(x => !beforeIds.has(x.id));

      if (targetItem) {
        const key = makeActivityKey('cascade', targetItem.id);
        syncBidirectionalParallel(key, chosenParallel);
        if (prevDev && prevDev !== targetItem.assigneeId) {
          recalculateUnifiedDevSchedule(prevDev);
        }
        recalculateUnifiedDevSchedule(targetItem.assigneeId);
        saveState();
        renderAll();
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupUnifiedSchedulingHooks);
  } else {
    setupUnifiedSchedulingHooks();
  }
  // =========================================================================
  // GANTT ESTILO MS PROJECT (WBS, RESUMO, CAMINHO CRÍTICO E SETAS SVG)
  // =========================================================================

  function calcDurationBusinessDays(startIso, endIso) {
    if (!startIso || !endIso) return 1;
    const [sy, sm, sd] = startIso.split('-').map(Number);
    const [ey, em, ed] = endIso.split('-').map(Number);
    const cur = new Date(sy, sm - 1, sd);
    const end = new Date(ey, em - 1, ed);
    let count = 0;
    while (cur <= end) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) count++;
      cur.setDate(cur.getDate() + 1);
    }
    return Math.max(1, count);
  }

  function formatShortBr(iso) {
    if (!iso || !iso.includes('-')) return '—';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y.slice(-2)}`;
  }

  function getGroupCollapsedSet() {
    window.__casCollapsedGroups = window.__casCollapsedGroups || new Set();
    return window.__casCollapsedGroups;
  }

  function buildWbsRows(items) {
    const groupsMap = new Map();
    items.forEach(it => {
      const gName = (it.groupName || it.dmd || 'Projeto Principal').trim();
      if (!groupsMap.has(gName)) groupsMap.set(gName, []);
      groupsMap.get(gName).push(it);
    });

    const rows = [];
    const collapsed = getGroupCollapsedSet();
    let gIndex = 1;

    for (const [gName, children] of groupsMap.entries()) {
      const validStarts = children.map(c => c.startDate).filter(Boolean).sort();
      const validEnds = children.map(c => c.endDate).filter(Boolean).sort();
      const sumStart = validStarts[0] || '';
      const sumEnd = validEnds[validEnds.length - 1] || '';

      rows.push({
        isSummary: true,
        id: `grp_${gIndex}`,
        wbs: String(gIndex),
        groupKey: gName,
        title: gName,
        startDate: sumStart,
        endDate: sumEnd,
        duration: sumStart && sumEnd ? calcDurationBusinessDays(sumStart, sumEnd) : 0,
        dependsOn: '',
        collapsed: collapsed.has(gName)
      });

      if (!collapsed.has(gName)) {
        children.forEach((child, cIdx) => {
          rows.push({
            isSummary: false,
            id: child.id,
            wbs: `${gIndex}.${cIdx + 1}`,
            groupKey: gName,
            title: child.title,
            code: child.code || child.dmd || '',
            startDate: child.startDate || '',
            endDate: child.endDate || '',
            duration: child.startDate && child.endDate
              ? calcDurationBusinessDays(child.startDate, child.endDate)
              : Math.max(1, Math.ceil((parseFloat(child.planned) || 0) / PRODUCTIVE_HOURS_PER_DAY)),
            dependsOn: child.dependsOn || '',
            executed: parseFloat(child.executed) || 0,
            planned: parseFloat(child.planned) || 0,
            assigneeId: child.assigneeId || 'UNASSIGNED',
            status: child.status || 'afazer',
            raw: child
          });
        });
      }
      gIndex++;
    }
    return rows;
  }

  function computeCriticalTaskIds(rows) {
    const tasks = rows.filter(r => !r.isSummary && r.endDate);
    if (!tasks.length) return new Set();
    const maxEnd = tasks.reduce((m, t) => (t.endDate > m ? t.endDate : m), tasks[0].endDate);
    const critical = new Set();
    const byId = new Map(tasks.map(t => [t.id, t]));

    const markChain = (id) => {
      if (!id || critical.has(id)) return;
      critical.add(id);
      const t = byId.get(id);
      if (t && t.dependsOn) markChain(t.dependsOn);
    };

    tasks.filter(t => t.endDate === maxEnd).forEach(t => markChain(t.id));
    return critical;
  }

  const _origRenderCascadeGantt = renderCascadeGantt;
  renderCascadeGantt = function (items) {
    const container = $('#cascade-gantt-chart');
    if (!container) return;

    const dated = (items || []).filter(it => it.startDate && it.endDate);
    if (!dated.length) {
      _origRenderCascadeGantt(items);
      return;
    }

    const dayMs = 86400000;
    const parseDay = (iso) => new Date(`${iso}T12:00:00`).getTime();
    const minTs = Math.min(...dated.map(it => parseDay(it.startDate)));
    const maxTs = Math.max(...dated.map(it => parseDay(it.endDate)));
    const totalDays = Math.max(1, Math.round((maxTs - minTs) / dayMs) + 1);
    const dayColW = 28;
    const rowH = 30;
    const timelineW = totalDays * dayColW;

    const rows = buildWbsRows(dated);
    const criticalIds = computeCriticalTaskIds(rows);
    const rowIndexById = new Map();
    rows.forEach((r, idx) => { if (!r.isSummary) rowIndexById.set(r.id, idx); });

    const dayHeaders = [];
    const dowLetters = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
    for (let i = 0; i < totalDays; i++) {
      const d = new Date(minTs + i * dayMs);
      const isWe = d.getDay() === 0 || d.getDay() === 6;
      dayHeaders.push(
        `<div class="msp-day-head ${isWe ? 'is-weekend' : ''}" title="${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}">
           <span>${dowLetters[d.getDay()]}</span>
           <small>${String(d.getDate()).padStart(2, '0')}</small>
         </div>`
      );
    }

    const leftRowsHtml = rows.map(r => {
      const depRow = r.dependsOn ? rows.find(x => x.id === r.dependsOn) : null;
      if (r.isSummary) {
        return `
          <div class="msp-grid-row is-summary" data-group="${r.groupKey}">
            <div class="msp-c-wbs">${r.wbs}</div>
            <div class="msp-c-name">
              <button type="button" class="msp-toggle-btn" data-toggle-group="${r.groupKey}">${r.collapsed ? '+' : '−'}</button>
              <strong>${r.title}</strong>
            </div>
            <div class="msp-c-dur"><strong>${r.duration}d</strong></div>
            <div class="msp-c-dt">${formatShortBr(r.startDate)}</div>
            <div class="msp-c-dt">${formatShortBr(r.endDate)}</div>
            <div class="msp-c-pred">—</div>
          </div>`;
      }
      return `
        <div class="msp-grid-row is-task" data-task-id="${r.id}">
          <div class="msp-c-wbs">${r.wbs}</div>
          <div class="msp-c-name" style="padding-left:22px;" title="${r.title}">${r.title}</div>
          <div class="msp-c-dur">${r.duration}d</div>
          <div class="msp-c-dt">${formatShortBr(r.startDate)}</div>
          <div class="msp-c-dt">${formatShortBr(r.endDate)}</div>
          <div class="msp-c-pred">${depRow ? depRow.wbs : ''}</div>
        </div>`;
    }).join('');

    const rightRowsHtml = rows.map(r => {
      if (!r.startDate || !r.endDate) return `<div class="msp-tl-row"></div>`;
      const startIdx = Math.max(0, Math.round((parseDay(r.startDate) - minTs) / dayMs));
      const spanDays = Math.max(1, Math.round((parseDay(r.endDate) - parseDay(r.startDate)) / dayMs) + 1);
      const leftPx = startIdx * dayColW;
      const widthPx = spanDays * dayColW;

      if (r.isSummary) {
        return `
          <div class="msp-tl-row is-summary">
            <div class="msp-summary-bar" style="left:${leftPx}px;width:${widthPx}px;"></div>
          </div>`;
      }
      const isCrit = criticalIds.has(r.id);
      const pct = r.planned > 0 ? Math.min(100, Math.round((r.executed / r.planned) * 100)) : 0;
      return `
        <div class="msp-tl-row">
          <div class="msp-task-bar ${isCrit ? 'is-critical' : 'is-normal'}"
               style="left:${leftPx}px;width:${Math.max(10, widthPx)}px;"
               data-task-id="${r.id}"
               title="${r.title} (${formatShortBr(r.startDate)} → ${formatShortBr(r.endDate)} | ${pct}%)">
            <div class="msp-task-fill" style="width:${pct}%;"></div>
          </div>
        </div>`;
    }).join('');

    const arrowsSvg = [];
    rows.forEach((r, toIdx) => {
      if (r.isSummary || !r.dependsOn) return;
      const fromIdx = rowIndexById.get(r.dependsOn);
      if (fromIdx === undefined) return;
      const fromRow = rows[fromIdx];
      if (!fromRow.endDate || !r.startDate) return;

      const x1 = (Math.round((parseDay(fromRow.endDate) - minTs) / dayMs) + 1) * dayColW;
      const y1 = fromIdx * rowH + rowH / 2;
      const x2 = Math.round((parseDay(r.startDate) - minTs) / dayMs) * dayColW;
      const y2 = toIdx * rowH + rowH / 2;
      const midX = x1 + 6;
      const path = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2 > y1 ? y2 - 6 : y2 + 6} L ${x2} ${y2 > y1 ? y2 - 6 : y2 + 6} L ${x2} ${y2}`;
      arrowsSvg.push(`<path d="${path}" fill="none" stroke="#94a3b8" stroke-width="1.3" marker-end="url(#msp-arrow)" />`);
    });

    container.innerHTML = `
      <div class="msp-container">
        <div class="msp-left-grid">
          <div class="msp-grid-head">
            <div class="msp-c-wbs">ID</div>
            <div class="msp-c-name">Nome da Tarefa</div>
            <div class="msp-c-dur">Dur.</div>
            <div class="msp-c-dt">Início</div>
            <div class="msp-c-dt">Fim</div>
            <div class="msp-c-pred">Pred.</div>
          </div>
          ${leftRowsHtml}
        </div>
        <div class="msp-right-tl">
          <div class="msp-tl-head" style="width:${timelineW}px;grid-template-columns:repeat(${totalDays}, ${dayColW}px);">
            ${dayHeaders.join('')}
          </div>
          <div class="msp-tl-body" style="width:${timelineW}px;height:${rows.length * rowH}px;">
            ${rightRowsHtml}
            <svg class="msp-arrows-svg" width="${timelineW}" height="${rows.length * rowH}">
              <defs>
                <marker id="msp-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" fill="#94a3b8" />
                </marker>
              </defs>
              ${arrowsSvg.join('')}
            </svg>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-toggle-group]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const g = btn.dataset.toggleGroup;
        const set = getGroupCollapsedSet();
        if (set.has(g)) set.delete(g);
        else set.add(g);
        renderCascadeGantt(items);
      });
    });

    container.querySelectorAll('[data-task-id]').forEach(el => {
      el.addEventListener('click', () => openCascadeModal(el.dataset.taskId));
    });
  };

  // =========================================================================
  // OCP — IDENTIDADE COMERCIAL (Operations & Projects Center)
  // =========================================================================
  (function applyOcpBranding() {
    document.title = 'OCP — Operations & Projects Center';
    const apply = () => {
      const strong = document.querySelector('.brand-box strong');
      const small = document.querySelector('.brand-box small');
      const logo = document.querySelector('.brand-box .brand-logo');
      if (strong) strong.textContent = 'OCP';
      if (small) small.textContent = 'Operations & Projects Center';
      if (logo) {
        logo.textContent = 'OCP';
        logo.classList.add('ocp-logo');
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', apply);
    } else {
      apply();
    }
  })();

  // =========================================================================
  // DASHBOARD EXECUTIVO — PREVISÃO DE DISPONIBILIDADE POR DEV (OPERACIONES)
  // =========================================================================
  const capState = { mode: 'chart' };
  const CAP_DAY_MS = 86400000;
  const CAP_WORK_HOURS = typeof PRODUCTIVE_HOURS_PER_DAY === 'number' ? PRODUCTIVE_HOURS_PER_DAY : 6;

  function capToIso(dt) {
    return dt.toISOString().slice(0, 10);
  }

  function capBuildHorizon(startIso, granularity = 'daily') {
    const base = new Date(`${startIso || '2026-12-21'}T12:00:00`);
    const count = granularity === 'weekly' ? 6 : 10;
    const buckets = [];
    for (let i = 0; i < count; i++) {
      const d = new Date(base.getTime() + i * CAP_DAY_MS * (granularity === 'weekly' ? 7 : 1));
      const isWeekend = granularity === 'daily' && (d.getDay() === 0 || d.getDay() === 6);
      buckets.push({
        iso: capToIso(d),
        label: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
        isWeekend,
        capacity: isWeekend ? 0 : (granularity === 'weekly' ? CAP_WORK_HOURS * 5 : CAP_WORK_HOURS),
        load: 0
      });
    }
    return buckets;
  }

  function capGetEffortHours(item, mode) {
    const planned = Math.max(0, Number(item.planned) || 0);
    const executed = Math.max(0, Number(item.executed) || 0);
    if (mode === 'executed') return executed;
    if (mode === 'planned') return planned;
    return item.status === 'concluido' ? 0 : Math.max(0, planned - executed);
  }

function capComputeForecast(startIso, granularity, userFilter, effortMode) {
    const sp = getSprint();
    const devs = (state.users || []).filter(u => u.role === 'DEV' && u.active !== false);
    const filteredDevs = userFilter && userFilter !== 'ALL' ? devs.filter(d => d.id === userFilter) : devs;
    const activeItems = [
      ...(state.cards || []).filter(c => c.status !== 'cancelado'),
      ...(state.cascadeItems || []).filter(t => t.status !== 'cancelado')
    ];

    return filteredDevs.map(dev => {
      const av = getUnifiedResourceAvailability(dev.id, sp?.id);
      const devDailyCap = +(av.capNet / Math.max(1, sp?.workDays || 10)).toFixed(1);
      const buckets = capBuildHorizon(startIso, granularity);

      buckets.forEach(b => {
        const dt = new Date(`${b.iso}T12:00:00`);
        if (granularity === 'daily' && isNonWorkingDay(dt)) {
          b.isWeekend = true;
          b.capacity = 0;
        } else {
          b.capacity = granularity === 'weekly' ? +(devDailyCap * 5).toFixed(1) : devDailyCap;
        }
      });

      const devItems = activeItems
        .filter(it => it.assigneeId === dev.id)
        .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || '') || (a.createdAt || 0) - (b.createdAt || 0));

      let totalHours = 0;
      let latestEndIso = null;

      devItems.forEach(it => {
        const rawEffort = capGetEffortHours(it, effortMode);
        const overflowCut = (effortMode === 'calculated' && it.overflowToNextSprint)
          ? Math.max(0, Number(it.overflowHours) || 0)
          : 0;
        const hours = Math.max(0, +(rawEffort - overflowCut).toFixed(1));
        if (hours <= 0) return;

        totalHours = +(totalHours + hours).toFixed(1);

        if (it.endDate && (!latestEndIso || it.endDate > latestEndIso)) {
          latestEndIso = it.endDate;
        }

        const factor = it.parallelWithKey ? 0.5 : 1;
        const matching = buckets.filter(b => {
          if (b.capacity <= 0) return false;
          if (it.startDate && b.iso < it.startDate) return false;
          if (it.endDate && b.iso > it.endDate) return false;
          return true;
        });

        const targetBuckets = matching.length ? matching : buckets.filter(b => b.capacity > 0);
        if (targetBuckets.length) {
          const perBucket = (hours * factor) / targetBuckets.length;
          targetBuckets.forEach(b => { b.load = +(b.load + perBucket).toFixed(1); });
        }
      });

      let freeFromIso = null;
      if (latestEndIso) {
        const next = new Date(`${latestEndIso}T12:00:00`);
        next.setDate(next.getDate() + 1);
        while (isNonWorkingDay(next)) next.setDate(next.getDate() + 1);
        freeFromIso = capToIso(next);
      }

      const overloadBuckets = buckets.filter(b => b.capacity > 0 && b.load > b.capacity).length;
      const freeLabel = totalHours <= 0
        ? 'Livre agora'
        : freeFromIso
          ? `Livre a partir de ${formatDateBr(freeFromIso)} (${totalHours.toFixed(1)}h • cap: ${av.capNet}h)`
          : overloadBuckets > 0
            ? `Sobrecarga (${totalHours.toFixed(1)}h / ${av.capNet}h)`
            : `Carga: ${totalHours.toFixed(1)}h / ${av.capNet}h`;

      return { dev, buckets, totalHours, freeLabel };
    });
  }

  window.renderCapForecast = function renderCapForecast() {
    const body = document.getElementById('capForecastBody');
    if (!body) return;

    const startIso = document.getElementById('capStartDate')?.value || '2026-12-21';
    const granularity = document.getElementById('capGranularity')?.value || 'daily';
    const userFilter = document.getElementById('capUserFilter')?.value || 'ALL';
    const effortMode = document.getElementById('capEffortMode')?.value || 'calculated';

    const rows = capComputeForecast(startIso, granularity, userFilter, effortMode);

    if (capState.mode === 'list') {
      body.innerHTML = `
        <table class="ocp-cap-table">
          <thead>
            <tr><th>DEV</th><th>Itens Ativos</th><th>Horas no Escopo</th><th>Previsão</th></tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td><strong>${r.dev.name}</strong></td>
                <td>${([...(state.cards || []), ...(state.cascadeItems || [])].filter(i => i.assigneeId === r.dev.id && i.status !== 'cancelado').length)}</td>
                <td>${r.totalHours.toFixed(1)}h</td>
                <td>${r.freeLabel}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>`;
      return;
    }

    const isLight = document.body.classList.contains('light-mode');
    const axisColor = isLight ? '#64748b' : '#93b4d4';
    const lineColor = '#fb923c';

    body.innerHTML = rows.map(r => {
      const w = 760, h = 132, padL = 36, padB = 24, padT = 14;
      const maxVal = Math.max(10, ...r.buckets.map(b => Math.max(b.capacity, b.load)));
      const stepX = (w - padL - 12) / Math.max(1, r.buckets.length);

      const bars = r.buckets.map((b, i) => {
        const ratio = b.capacity > 0 ? b.load / b.capacity : (b.load > 0 ? 2 : 0);
        const color = ratio > 1 ? '#dc2626' : ratio >= 0.75 ? '#d97706' : '#16a34a';
        const bh = Math.min(h - padT - padB, (b.load / maxVal) * (h - padT - padB));
        const x = padL + i * stepX + stepX * 0.22;
        const bw = Math.max(10, stepX * 0.56);
        const y = h - padB - bh;
        const loadLabel = b.load > 0 ? `${Number(b.load.toFixed(1))}h` : '';
        const labelY = Math.max(10, y - 4);
        return `
          ${b.load > 0 ? `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="3" fill="${color}"><title>${b.label}: ${Number(b.load.toFixed(1))}h / ${Number(b.capacity.toFixed(1))}h</title></rect>` : ''}
          ${loadLabel ? `<text x="${x + bw / 2}" y="${labelY}" font-size="9.5" font-weight="700" text-anchor="middle" fill="${axisColor}">${loadLabel}</text>` : ''}
          <text x="${x + bw / 2}" y="${h - 7}" font-size="10" text-anchor="middle" fill="${axisColor}">${b.label}</text>
        `;
      }).join('');
      const pts = r.buckets.map((b, i) => {
        const x = padL + i * stepX + stepX / 2;
        const y = h - padB - (b.capacity / maxVal) * (h - padT - padB);
        return `${x},${y}`;
      }).join(' ');

      return `
        <div class="ocp-cap-row">
          <div class="ocp-cap-user-meta">
            <strong>${r.dev.name}</strong>
            <span class="ocp-cap-free-tag">${r.freeLabel}</span>
          </div>
          <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:132px;display:block;">
            <line x1="${padL}" y1="${h - padB}" x2="${w - 8}" y2="${h - padB}" stroke="${axisColor}" stroke-opacity="0.35"/>
            ${bars}
            <polyline fill="none" stroke="${lineColor}" stroke-width="2.5" points="${pts}"/>
          </svg>
        </div>`;
    }).join('');
  };

  window.initExecutiveDevForecast = function initExecutiveDevForecast() {
    const sel = document.getElementById('capUserFilter');
    if (sel) {
      const prev = sel.value || 'ALL';
      sel.innerHTML = '<option value="ALL">Todos os DEVs</option>';
      (state.users || [])
        .filter(u => u.role === 'DEV' && u.active !== false)
        .forEach(u => sel.add(new Option(u.name, u.id)));
      if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
    }

    const listBtn = document.getElementById('capViewListBtn');
    const chartBtn = document.getElementById('capViewChartBtn');
    if (listBtn && !listBtn.dataset.bound) {
      listBtn.dataset.bound = '1';
      listBtn.addEventListener('click', () => {
        capState.mode = 'list';
        listBtn.classList.add('is-active');
        chartBtn?.classList.remove('is-active');
        window.renderCapForecast();
      });
    }
    if (chartBtn && !chartBtn.dataset.bound) {
      chartBtn.dataset.bound = '1';
      chartBtn.addEventListener('click', () => {
        capState.mode = 'chart';
        chartBtn.classList.add('is-active');
        listBtn?.classList.remove('is-active');
        window.renderCapForecast();
      });
    }
    const applyBtn = document.getElementById('capApplyBtn');
    if (applyBtn && !applyBtn.dataset.bound) {
      applyBtn.dataset.bound = '1';
      applyBtn.addEventListener('click', () => window.renderCapForecast());
    }
    window.renderCapForecast();
  };
})();