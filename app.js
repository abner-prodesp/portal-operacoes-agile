(() => {
  const STORAGE_KEY = 'portal_operacoes_agile_v9';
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

  const HEALTH_OPTIONS = ['Verde', 'Amarelo', 'Vermelho', 'Cinza'];
  const BILLING_STATUS_OPTIONS = ['Não Faturado', 'Aguardando Evidência', 'Faturado'];
  const BILLING_APPROVERS_PRESET = ['Roseli', 'Júlio César'];

  const MODULE_PERMISSIONS_CATALOG = [
    { key: 'board',        label: 'Board SPM' },
    { key: 'backlog',      label: 'Backlog Poker' },
    { key: 'apontamento',  label: 'Apontamento' },
    { key: 'capacity',     label: 'Gestão de Capacity' },
    { key: 'dashboard',    label: 'Dashboard Executivo' },
    { key: 'faturamento',  label: 'Faturamento' },
    { key: 'integrations', label: 'Avisos & Config' }
  ];

  const GATE_OPTIONS = [
    { id: 'none',   label: 'Sem trava extra' },
    { id: 'assign', label: 'Link SharePoint/OneDrive + Alocação Inteligente' },
    { id: 'homol',  label: 'Exigir Link Evidência SharePoint/OneDrive' },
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

  
