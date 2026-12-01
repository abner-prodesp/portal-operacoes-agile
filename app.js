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

  const DEFAULT_USERS = [
    { id: 'pm_abner',      name: 'Abner Maciel',        menuLabel: 'Facilitador / GP (Abner)',     role: 'PM',     perms: ['PM', 'LT', 'REQ', 'DEV', 'QA'], modules: ['board', 'backlog', 'apontamento', 'capacity', 'dashboard', 'faturamento', 'integrations'], pass: 'A4dmti7894@', email: 'abner@prodesp.sp.gov.br', mustChangePassword: false, active: true },
    { id: 'lt_susana',     name: 'Susana Maria',        menuLabel: 'Líder Técnica — Susana Maria', role: 'LT',     perms: ['LT'],                           modules: ['board', 'backlog', 'apontamento', 'capacity', 'dashboard', 'faturamento'], pass: 'A4dmti7894@', email: 'susana@prodesp.sp.gov.br', mustChangePassword: false, active: true },
    { id: 'req_qa',        name: 'Analista Req / QA',   menuLabel: 'Analista de Requisitos / QA',  role: 'REQ/QA', perms: ['REQ', 'QA'],                    modules: ['board', 'backlog', 'apontamento'], pass: 'Reqqa2026@',  email: 'diego@prodesp.sp.gov.br', mustChangePassword: false, active: true },
    { id: 'dev_gabriel',   name: 'Gabriel Ramos',       menuLabel: 'Dev — Gabriel Ramos',          role: 'DEV',    perms: ['DEV'],                          modules: ['board', 'apontamento'], pass: 'GAb17894',    email: 'gabriel@prodesp.sp.gov.br', mustChangePassword: false, active: true },
    { id: 'dev_guilherme', name: 'Guilherme Eubank',    menuLabel: 'Dev — Guilherme Eubank',       role: 'DEV',    perms: ['DEV'],                          modules: ['board', 'apontamento'], pass: 'GUi27894',    email: 'guilherme@prodesp.sp.gov.br', mustChangePassword: false, active: true },
    { id: 'dev_paulo',     name: 'Paulo Bernardino',    menuLabel: 'Dev — Paulo Bernardino',       role: 'DEV',    perms: ['DEV'],                          modules: ['board', 'apontamento'], pass: 'PAu37894',    email: 'paulo@prodesp.sp.gov.br', mustChangePassword: false, active: true },
    { id: 'dev_alan',      name: 'Alan Raposo',         menuLabel: 'Dev — Alan Raposo',            role: 'DEV',    perms: ['DEV'],                          modules: ['board', 'apontamento'], pass: 'ALa47894',    email: 'alan@prodesp.sp.gov.br', mustChangePassword: false, active: true }
  ];

  function mergeDemandIdAndStory(dmdVal, storyVal) {
    const d = (dmdVal || '').trim();
    const s = (storyVal || '').trim();
    if (!d && !s) return '';
    if (!d) return s;
    if (!s || d.includes(s)) return d;
    return `${d} • ${s}`;
  }

  const INITIAL_BILLING_SHEET_ROWS = [
    {
      "id": "bm_csv_1",
      "title": "RF17 - Verificação de Veículo para Agendamento do Exame Prático 2ª Fase",
      "dmd": mergeDemandIdAndStory("DMND0001987", "STRY0035329"),
      "storyId": "",
      "sei": "140.00102262/2026-60",
      "devName": "Alan",
      "estimatedHours": 86.0,
      "completedHours": 120.0,
      "progressPct": 60.0,
      "dueDate": "10/28/2026",
      "health": "Amarelo",
      "statusText": "Entregue em homologação",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_2",
      "title": "#250774 [PUC] Alterações no Portal do Detran-SP sobre a Renúncia no Processo Único",
      "dmd": mergeDemandIdAndStory("DMND0001811", "STRY0030049"),
      "storyId": "",
      "sei": "140.00206613/2026-19",
      "devName": "Alan",
      "estimatedHours": 112.0,
      "completedHours": 70.0,
      "progressPct": 40.0,
      "dueDate": "A partir de 30/10/26",
      "health": "Amarelo",
      "statusText": "Aguardando a finalização da DMND0001987",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_3",
      "title": "#259188 - Exame Teórico - Resultado do Exame de cursos especializados no Portal Detran",
      "dmd": mergeDemandIdAndStory("DMND0001467", "STRY0039295"),
      "storyId": "",
      "sei": "",
      "devName": "Guilherme",
      "estimatedHours": 80.0,
      "completedHours": 0.0,
      "progressPct": 30.0,
      "dueDate": "5/12/2026",
      "health": "Verde",
      "statusText": "Em Desenvolvimento",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_4",
      "title": "Certidão de propriedade de veículo na categoria aluguel (táxi)",
      "dmd": mergeDemandIdAndStory("DMND0002466", "STRY0037688"),
      "storyId": "",
      "sei": "",
      "devName": "Alan",
      "estimatedHours": 56.0,
      "completedHours": 56.0,
      "progressPct": 100.0,
      "dueDate": "10/21/2026",
      "health": "Verde",
      "statusText": "Entregue em produção, aguardando PH",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_5",
      "title": "Inclusão do Pix no Transferência de Propriedade de Veículo",
      "dmd": mergeDemandIdAndStory("DMND0002908", "STRY0035069"),
      "storyId": "",
      "sei": "140.00290227/2026-99",
      "devName": "Guilherme",
      "estimatedHours": 74.0,
      "completedHours": 120.0,
      "progressPct": 100.0,
      "dueDate": "Concluído",
      "health": "Verde",
      "statusText": "Entregue em produção",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_6",
      "title": "Consultar Código de Segurança",
      "dmd": mergeDemandIdAndStory("DMND0001894", "STRY0024588"),
      "storyId": "",
      "sei": "140.00089162/2026-31",
      "devName": "Alan",
      "estimatedHours": 40.0,
      "completedHours": 40.0,
      "progressPct": 100.0,
      "dueDate": "Concluído",
      "health": "Verde",
      "statusText": "Entregue em produção",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_7",
      "title": "Adequação do serviço de Indicação de Condutor PJ para o aceite de condutores não habilitados",
      "dmd": "DMND0002847",
      "storyId": "",
      "sei": "140.00271082/2026-27",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "Pendente",
      "health": "Cinza",
      "statusText": "A Iniciar",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_8",
      "title": "Adequação do serviço Emitir Autorização para Transferência de Veículo (ATPV-e)",
      "dmd": mergeDemandIdAndStory("DMND0003175", "F1: STRY0034192"),
      "storyId": "",
      "sei": "140.00338608/2026-66",
      "devName": "Guilherme",
      "estimatedHours": 40.0,
      "completedHours": 40.0,
      "progressPct": 100.0,
      "dueDate": "Concluído",
      "health": "Verde",
      "statusText": "Fase 1 (100%): Entregue (21/08)",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_9",
      "title": "Adequação do serviço Emitir Autorização para Transferência de Veículo (ATPV-e)",
      "dmd": mergeDemandIdAndStory("DMND0003175", "F2: STRY0032554"),
      "storyId": "",
      "sei": "140.00338608/2026-66",
      "devName": "Guilherme",
      "estimatedHours": 56.0,
      "completedHours": 56.0,
      "progressPct": 100.0,
      "dueDate": "10/23/2026",
      "health": "Verde",
      "statusText": "Entregue em Produção",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_10",
      "title": "Ajuste de serviços de Habilitação com dados de cadastro",
      "dmd": "DMND0002954",
      "storyId": "",
      "sei": "140.00297847/2026-59",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "Pendente",
      "health": "Cinza",
      "statusText": "A Iniciar",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_11",
      "title": "Ajuste operação - Serviços com emissão de CNH",
      "dmd": mergeDemandIdAndStory("DMND0001473", "STRY0024592, STRY0021717, STRY0020086, STRY0017950, STRY0017961, STRY0017974, STRY0024593"),
      "storyId": "",
      "sei": "140.00021861/2026-83",
      "devName": "Guilherme",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 100.0,
      "dueDate": "Concluído",
      "health": "Verde",
      "statusText": "Entregue em produção",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_12",
      "title": "Alteração de endereço de cadastro da CNH",
      "dmd": "DMND0003132",
      "storyId": "",
      "sei": "140.00330953/2026-51",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "Pendente",
      "health": "Cinza",
      "statusText": "A Iniciar",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_13",
      "title": "Ampliação e automação do serviço de emissão do cartão de estacionamento para idoso",
      "dmd": "DMND0002784",
      "storyId": "",
      "sei": "140.00237356/2026-59",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "Pendente",
      "health": "Cinza",
      "statusText": "A Iniciar",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_14",
      "title": "Aprimoramento da pesquisa pública de peças de desmontes",
      "dmd": "DMND0003217",
      "storyId": "",
      "sei": "140.00346697/2026-14",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "Pendente",
      "health": "Cinza",
      "statusText": "A Iniciar",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_15",
      "title": "Fast - Track Adequação para o uso de CIN e RG",
      "dmd": mergeDemandIdAndStory("DMND0002660", "STRY0028504"),
      "storyId": "",
      "sei": "140.00223183/2026-91",
      "devName": "Guilherme",
      "estimatedHours": 24.0,
      "completedHours": 24.0,
      "progressPct": 100.0,
      "dueDate": "Concluído",
      "health": "Verde",
      "statusText": "Entregue em produção",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_16",
      "title": "Fast Track - Ajuste para aceitação do novo formato do CNPJ",
      "dmd": mergeDemandIdAndStory("DMND0002835", "STRY0031529, STRY0029533"),
      "storyId": "",
      "sei": "140.00255802/2026-15",
      "devName": "Alan",
      "estimatedHours": 48.0,
      "completedHours": 48.0,
      "progressPct": 60.0,
      "dueDate": "11/1/2026",
      "health": "Amarelo",
      "statusText": "Em Desenvolvimento",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_17",
      "title": "Imprimir CNH Física",
      "dmd": "DMND0001866",
      "storyId": "",
      "sei": "140.00083008/2026-55",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "Cancelado",
      "health": "Cinza",
      "statusText": "Cancelada (Atual 1473)",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_18",
      "title": "Incluir foto do veículo na consulta de peças",
      "dmd": mergeDemandIdAndStory("DMND0001810", "STRY0013575"),
      "storyId": "",
      "sei": "140.01343910/2025-45",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 100.0,
      "dueDate": "Concluido",
      "health": "Verde",
      "statusText": "Entregue em produção",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_19",
      "title": "Melhoria do serviço de acompanhar emissão da CNH/PID e rastreio pelos Correios",
      "dmd": mergeDemandIdAndStory("DMND0002975", "STRY0028418"),
      "storyId": "",
      "sei": "140.00299210/2026-05",
      "devName": "Alan",
      "estimatedHours": 112.0,
      "completedHours": 112.0,
      "progressPct": 100.0,
      "dueDate": "Concluído",
      "health": "Verde",
      "statusText": "Entregue em produção",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_20",
      "title": "Serviço de agendamento de cursos teóricos",
      "dmd": mergeDemandIdAndStory("DMND0001857", "STRY0013131"),
      "storyId": "",
      "sei": "140.00080988/2026-34",
      "devName": "Gabriel",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 100.0,
      "dueDate": "Concluido",
      "health": "Verde",
      "statusText": "Entregue em produção",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_21",
      "title": "PIX no Registro de 0KM - 1ª Etapa",
      "dmd": mergeDemandIdAndStory("DMND0002908", "STRY0041021"),
      "storyId": "",
      "sei": "",
      "devName": "Gabriel",
      "estimatedHours": 70.0,
      "completedHours": 70.0,
      "progressPct": 100.0,
      "dueDate": "10/23/2026",
      "health": "Verde",
      "statusText": "Entregue em produção",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_22",
      "title": "PIX no Registro de 0KM - 2ª Etapa",
      "dmd": mergeDemandIdAndStory("DMND0002908", "STRY0043252"),
      "storyId": "",
      "sei": "",
      "devName": "Gabriel",
      "estimatedHours": 56.0,
      "completedHours": 70.0,
      "progressPct": 100.0,
      "dueDate": "3/11/2026",
      "health": "Verde",
      "statusText": "Entregue em homologação",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_24",
      "title": "5.1 - 2908_Transferir Localidade de Veículo - Sem Mudança do Proprietário",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Doc em elaboração v1 - Alinhamento sendo realizado com o DEV (Previsão 26/11)",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_25",
      "title": "5.2 -2908_Imprimir Licenciamento Digital (CRLV-e) - Pessoa Jurídica",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Doc v1 em elaboração v1,, finalizando demanda atual PIX Placa personalizada para realização de alinhamento com o DEV",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_26",
      "title": "5.3 - 2908_Liberar Veículo Recolhido",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Em Especificação",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_27",
      "title": "5.4 - 2908_Serviços de Infrações",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Na fila",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_28",
      "title": "5.5 - 2908_Transferir Propriedade de Veículo Registrado em São Paulo (Demanda entregue, falta documentação)",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Na fila",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_29",
      "title": "6.1 -3779 _Inclusão do Campo Valor no Serviço de Consulta de Peças no Portal DETRAN-SP e Aplicativos",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Na fila",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_30",
      "title": "7.1 - RITM0012147 - DMND0002784 - Ampliação e automação do serviço de emissão do Cartão de Estacionamento para Idoso no Portal Detran",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Acompanhamento",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_31",
      "title": "7.2 - DMND0002847 - RITM0012157 - \"adequação do serviço de Indicação de Condutor PJ",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Acompanhamento",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_32",
      "title": "7.3 - DMND0002954 - Ajuste serviços de Habilitação com dados de cadastro",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Acompanhamento",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_33",
      "title": "7.4 - DMND0003147 - Página Consulta ao Cronograma de exames Práticos de Direção",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Acompanhamento",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_34",
      "title": "7.5 - DMND0003217 - Aprimoramento da Pesquisa Pública de Peças de Desmontes no Portal DETRAN-SP",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Acompanhamento",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    },
    {
      "id": "bm_csv_35",
      "title": "7.6 - RITM0012403 - Disponibilização dos Dados de Execução dos Serviços no Sistema Operações",
      "dmd": "",
      "storyId": "",
      "sei": "",
      "devName": "A definir",
      "estimatedHours": 0.0,
      "completedHours": 0.0,
      "progressPct": 0.0,
      "dueDate": "",
      "health": "Cinza",
      "statusText": "Acompanhamento",
      "billingStatus": "Não Faturado",
      "evidenceUrl": "",
      "approved": false,
      "approvedBy": "",
      "approvedAt": "",
      "lastUpdatedBy": "Importação Planilha Base (PM)",
      "lastUpdatedAt": "01/12/2026 15:00",
      "lastActionSummary": "Linha carregada da planilha de acompanhamento"
    }
  ];

  const DEFAULT_STATE = {
    activeSprintId: 'sp15',
    users: structuredClone(DEFAULT_USERS),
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
    billingPermissions: {
      operators: ['lt_susana'],
      manualCreators: []
    },
    billingByCard: {},
    billingManualRows: structuredClone(INITIAL_BILLING_SHEET_ROWS),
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
        id: 'bk_1', sprintId: 'BACKLOG', storyId: 'STRY0042100', dmd: mergeDemandIdAndStory('DMND0003401', 'STRY0042100'),
        title: 'Integração PIX — Taxa de Transferência Veicular', assigneeId: 'UNASSIGNED',
        sp: 20, originalPlanned: 40, planned: 40, executed: 0, rolloverPlanned: 0, status: 'backlog', sei: '',
        gmud: '', homolEvidence: null, source: 'Planning Poker',
        reqDoc: { title: 'Requisitos_STRY0042100_PIX', repo: 'SharePoint / OneDrive (Prodesp)', uploadedBy: 'Importado do Planning Poker', uploadedAt: '18/10/2026', url: 'https://prodesp.sharepoint.com/sites/portal-operacoes/Documentos/Requisitos_STRY0042100_PIX.pdf' },
        createdAt: Date.now() - 86400000, startedAt: null, completedAt: null,
        workLogs: [], statusHistory: [{ date: '18/10/2026 14:20', from: 'Planning Poker', to: 'Backlog', by: 'Sistema (Poker)' }],
        alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'bk_2', sprintId: 'BACKLOG', storyId: 'STRY0042155', dmd: mergeDemandIdAndStory('DMND0003418', 'STRY0042155'),
        title: 'Validação Biométrica — Renovação Simplificada CNH', assigneeId: 'UNASSIGNED',
        sp: 5, originalPlanned: 10, planned: 10, executed: 0, rolloverPlanned: 0, status: 'backlog', sei: '140.00491022/2026-11',
        gmud: '', homolEvidence: null, source: 'Planning Poker',
        reqDoc: { title: 'Requisitos_STRY0042155_Biometria', repo: 'SharePoint / OneDrive (Prodesp)', uploadedBy: 'Importado do Planning Poker', uploadedAt: '18/10/2026', url: 'https://prodesp.sharepoint.com/sites/portal-operacoes/Documentos/Requisitos_STRY0042155_Biometria.pdf' },
        createdAt: Date.now() - 86400000, startedAt: null, completedAt: null,
        workLogs: [], statusHistory: [{ date: '18/10/2026 15:05', from: 'Planning Poker', to: 'Backlog', by: 'Sistema (Poker)' }],
        alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c0', sprintId: 'sp15', storyId: 'STRY0042199', dmd: mergeDemandIdAndStory('DMND0003499', 'STRY0042199'),
        title: 'Novo Fluxo de Transferência Digital (Sem Link SharePoint/OneDrive)', assigneeId: 'UNASSIGNED',
        sp: 20, originalPlanned: 40, planned: 40, executed: 0, rolloverPlanned: 0, status: 'afazer', sei: '140.00492000/2026-55',
        gmud: '', homolEvidence: null, source: 'Manual',
        reqDoc: null,
        createdAt: Date.now() - 86400000, startedAt: null, completedAt: null,
        workLogs: [], statusHistory: [{ date: '19/10/2026 09:00', from: 'Backlog', to: 'A Fazer', by: 'Abner Maciel (PM)' }],
        alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c1', sprintId: 'sp15', storyId: 'STRY0029533', dmd: mergeDemandIdAndStory('PRJ0032398', 'STRY0029533'),
        title: 'FAST TRACK - Ajuste novo formato CNPJ-A', assigneeId: 'dev_alan',
        sp: 20, originalPlanned: 40, planned: 40, executed: 34, rolloverPlanned: 0, status: 'em_dev', sei: '140.00290227/2026-99',
        gmud: '', homolEvidence: null, source: 'Planning Poker',
        reqDoc: { title: 'Requisitos_CNPJA_v2', repo: 'SharePoint / OneDrive (Prodesp)', uploadedBy: 'Importado do Planning Poker', uploadedAt: '15/10/2026', url: 'https://prodesp.sharepoint.com/sites/portal-operacoes/Documentos/Requisitos_CNPJA_v2.pdf' },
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
  let selectedAdminUserId = null;

  function getUsers() {
    return Array.isArray(state.users) && state.users.length ? state.users : DEFAULT_USERS;
  }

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

  function getCardDoc(card) {
    return card?.reqDoc || card?.reqPdf || null;
  }

  function isValidProdespLink(rawUrl) {
    const val = (rawUrl || '').trim();
    if (!val) return false;
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (e) {
      return false;
    }
  }

  function buildDocObject(rawUrl, customTitle = '') {
    const cleanUrl = (rawUrl || '').trim();
    if (!isValidProdespLink(cleanUrl)) return null;
    let derivedName = customTitle.trim();
    if (!derivedName) {
      try {
        const u = new URL(cleanUrl);
        const lastSeg = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || '');
        derivedName = lastSeg && !lastSeg.toLowerCase().endsWith('.aspx')
          ? lastSeg
          : 'Documento SharePoint / OneDrive';
      } catch (e) {
        derivedName = 'Documento SharePoint / OneDrive';
      }
    }
    return {
      title: derivedName,
      name: derivedName,
      repo: 'SharePoint / OneDrive (Prodesp)',
      source: 'SharePoint / OneDrive',
      uploadedBy: `${getUser().name} (${getUser().role})`,
      uploadedAt: formatNowBr(),
      url: cleanUrl
    };
  }

  function normalizeState(raw) {
    const base = structuredClone(DEFAULT_STATE);
    if (!raw || typeof raw !== 'object') return base;

    const rawUsers = Array.isArray(raw.users) && raw.users.length ? raw.users : base.users;
    const normalizedUsers = rawUsers.map(u => {
      const fallback = DEFAULT_USERS.find(du => du.id === u.id);
      const mods = Array.isArray(u.modules)
        ? u.modules
        : (u.role === 'PM'
            ? ['board', 'backlog', 'apontamento', 'capacity', 'dashboard', 'faturamento', 'integrations']
            : (fallback?.modules || ['board', 'apontamento']));
      return {
        ...u,
        email: u.email || fallback?.email || '',
        perms: Array.isArray(u.perms) && u.perms.length ? u.perms : (fallback?.perms || ['DEV']),
        modules: mods,
        mustChangePassword: !!u.mustChangePassword,
        active: u.active !== false
      };
    });

    const hasExplicitManualRows = Array.isArray(raw.billingManualRows) && raw.billingManualRows.length > 0;
    const normalizedManualRows = (hasExplicitManualRows ? raw.billingManualRows : structuredClone(INITIAL_BILLING_SHEET_ROWS))
      .map(m => ({
        ...m,
        dmd: mergeDemandIdAndStory(m.dmd, m.storyId),
        storyId: ''
      }));

    const merged = {
      ...base,
      ...raw,
      users: normalizedUsers,
      config: { ...base.config, ...(raw.config || {}) },
      billingPermissions: {
        operators: Array.isArray(raw.billingPermissions?.operators) ? raw.billingPermissions.operators : ['lt_susana'],
        manualCreators: Array.isArray(raw.billingPermissions?.manualCreators) ? raw.billingPermissions.manualCreators : []
      },
      billingByCard: raw.billingByCard && typeof raw.billingByCard === 'object' ? raw.billingByCard : {},
      billingManualRows: normalizedManualRows,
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
        ? raw.cards.map(c => {
            const doc = c.reqDoc || c.reqPdf || null;
            return {
              ...c,
              dmd: mergeDemandIdAndStory(c.dmd, c.storyId),
              reqDoc: doc,
              workLogs: Array.isArray(c.workLogs) ? c.workLogs : [],
              statusHistory: Array.isArray(c.statusHistory) ? c.statusHistory : [],
              alertedLevels: Array.isArray(c.alertedLevels) ? c.alertedLevels : [],
              homolEvidence: c.homolEvidence
                ? (typeof c.homolEvidence === 'string'
                    ? { note: c.homolEvidence, link: '', by: '', date: '' }
                    : {
                        note: c.homolEvidence.note || '',
                        link: c.homolEvidence.link || c.homolEvidence.url || '',
                        by: c.homolEvidence.by || '',
                        date: c.homolEvidence.date || ''
                      })
                : null
            };
          })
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
          const incomingUrl = item.docUrl || item.pdfUrl || item.reqDoc?.url || item.reqPdf?.url || '';
          const mergedId = mergeDemandIdAndStory(item.dmd, item.storyId || 'STRY-POKER');
          const newCard = {
            id: 'bk_pk_' + Date.now(),
            pokerInboxId: key,
            sprintId: 'BACKLOG',
            storyId: item.storyId || 'STRY-POKER',
            dmd: mergedId,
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
            reqDoc: isValidProdespLink(incomingUrl)
              ? buildDocObject(incomingUrl, item.pdfName || `Requisitos_${item.storyId || 'Poker'}`)
              : null,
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
          toast(`🃏 Nova demanda recebida do Planning Poker no Backlog: ${newCard.dmd}!`, 'success');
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
      'Deseja limpar todos os cards, lançamentos de faturamento, apontamentos detalhados e avisos de demonstração para iniciar a Sprint real do zero?\n\nUsuários, Workflow, datas/carga da Sprint e configurações serão mantidos.'
    );
    if (!ok) return;

    const spAtual = getSprint();
    state.cards = [];
    state.billingByCard = {};
    state.billingManualRows = [];
    state.detailedLogs = {};
    state.notifications = [];
    state.sprintClosingAlerts = {};
    spAtual.status = 'rascunho';
    spAtual.bh = {};

    saveState();
    SoundFX.chime();
    toast('Base limpa e pronta para a Sprint real! Usuários, Workflow e configurações mantidos.', 'success');
    renderAll();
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

  // ==================== MÓDULO DE GESTÃO DE USUÁRIOS & PRIMEIRO ACESSO ====================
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

  // ==================== MÓDULO DE FATURAMENTO ====================
  function ensureBillingDom() {
    const navMenu = $('.nav-menu');
    if (navMenu && !$('.nav-item[data-tab="faturamento"]')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-item';
      btn.dataset.tab = 'faturamento';
      btn.innerHTML = `<span>💰</span><span>Faturamento</span><span id="nav-billing-count" class="nav-pill">0</span>`;
      const wfBtn = $('.nav-item[data-tab="workflow"]');
      if (wfBtn && wfBtn.parentNode === navMenu) {
        navMenu.insertBefore(btn, wfBtn);
      } else {
        navMenu.appendChild(btn);
      }
      btn.addEventListener('click', () => switchToTab('faturamento'));
    }

    const mainContent = $('.main-content');
    if (mainContent && !$('#tab-faturamento')) {
      const sec = document.createElement('section');
      sec.id = 'tab-faturamento';
      sec.className = 'tab-panel';
      sec.innerHTML = `
        <div class="section-header">
          <div>
            <h2>💰 Controle de Faturamento & Aceite</h2>
            <p>Estimativas editáveis manualmente; horas concluídas e % de conclusão sincronizados automaticamente com o Board do SPM; evidências via SharePoint / OneDrive.</p>
          </div>
          <div class="action-buttons" id="billing-header-actions"></div>
        </div>
        <div id="billing-content"></div>
      `;
      mainContent.appendChild(sec);
    }

    if (!$('#modal-billing-manual')) {
      const modal = document.createElement('div');
      modal.id = 'modal-billing-manual';
      modal.className = 'modal-backdrop hidden';
      modal.style.zIndex = '2200';
      modal.innerHTML = `
        <div class="modal-box modal-lg glass" style="max-height:92vh;overflow-y:auto;">
          <div class="modal-header">
            <h3 id="billing-manual-title">➕ Incluir Linha Manual de Faturamento</h3>
            <button type="button" id="billing-manual-close" class="modal-close">✕</button>
          </div>
          <form id="form-billing-manual" class="form-stack">
            <input type="hidden" id="bm-edit-id" />
            <div class="form-group">
              <label>Demanda (Título) *</label>
              <input type="text" id="bm-title" class="input-dark" required placeholder="Ex: Ajuste de faturamento / Entrega faseada / Demanda legada" />
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label>ID Demanda (inclua DMD e Story juntos, ex: DMND0003175 • STRY0032554)</label>
                <input type="text" id="bm-dmd" class="input-dark" placeholder="Ex: DMND0003175 • STRY0032554" />
              </div>
              <div class="form-group">
                <label>Processo SEI</label>
                <input type="text" id="bm-sei" class="input-dark" placeholder="Ex: 140.00338608/2026-66" />
              </div>
            </div>
            <div class="grid-3">
              <div class="form-group">
                <label>DEV Responsável</label>
                <input type="text" id="bm-dev" class="input-dark" placeholder="Ex: Alan, Guilherme, Gabriel..." />
              </div>
              <div class="form-group">
                <label>Horas Estimadas (h) — Manual</label>
                <input type="number" step="0.5" min="0" id="bm-est" class="input-dark" value="0" />
              </div>
              <div class="form-group">
                <label>Horas Conclusão (h) — Fallback se fora do Board</label>
                <input type="number" step="0.5" min="0" id="bm-exec" class="input-dark" value="0" />
              </div>
            </div>
            <div class="grid-3">
              <div class="form-group">
                <label>Concluído (%) — Fallback se fora do Board</label>
                <input type="number" step="1" min="0" max="100" id="bm-pct" class="input-dark" value="0" />
              </div>
              <div class="form-group">
                <label>Prazo</label>
                <input type="text" id="bm-due" class="input-dark" placeholder="Ex: 30/11/2026 ou Concluído" />
              </div>
              <div class="form-group">
                <label>Saúde</label>
                <select id="bm-health" class="input-dark">
                  ${HEALTH_OPTIONS.map(h => `<option value="${h}">${h}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>Status / Impedimento</label>
              <input type="text" id="bm-status-note" class="input-dark" placeholder="Ex: Entregue em produção / Aguardando validação" />
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label>Status de Faturamento</label>
                <select id="bm-billing-status" class="input-dark">
                  ${BILLING_STATUS_OPTIONS.map(s => `<option value="${s}">${s}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>Link de Evidência — SharePoint / OneDrive (Padrão Prodesp)</label>
                <input type="url" id="bm-evidence-link" class="input-dark" placeholder="https://prodesp.sharepoint.com/..." />
              </div>
            </div>
            <div class="grid-2">
              <label class="checkbox-inline">
                <input type="checkbox" id="bm-ok-check" />
                <span>OK no Faturamento (Aprovado)</span>
              </label>
              <div class="form-group">
                <label>Quem deu o OK no Faturamento (ex: Roseli, Júlio César)</label>
                <input type="text" id="bm-approved-by" list="billing-approvers-list" class="input-dark" placeholder="Ex: Roseli ou Júlio César" />
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" id="billing-manual-cancel" class="btn-secondary">Cancelar</button>
              <button type="submit" class="btn-primary">Salvar Linha Manual</button>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#billing-manual-close').addEventListener('click', () => modal.classList.add('hidden'));
      modal.querySelector('#billing-manual-cancel').addEventListener('click', () => modal.classList.add('hidden'));
      modal.querySelector('#form-billing-manual').addEventListener('submit', handleManualBillingSubmit);
    }

    if (!$('#billing-approvers-list')) {
      const dl = document.createElement('datalist');
      dl.id = 'billing-approvers-list';
      dl.innerHTML = BILLING_APPROVERS_PRESET.map(n => `<option value="${n}"></option>`).join('');
      document.body.appendChild(dl);
    }
  }

  function getCardBillingMeta(cardId) {
    const saved = state.billingByCard?.[cardId] || {};
    return {
      estimatedOverride: saved.estimatedOverride !== undefined ? saved.estimatedOverride : null,
      billingStatus: saved.billingStatus || (saved.approved ? 'Faturado' : 'Não Faturado'),
      evidenceUrl: saved.evidenceUrl || '',
      approved: !!saved.approved,
      approvedBy: saved.approvedBy || '',
      approvedAt: saved.approvedAt || '',
      lastUpdatedBy: saved.lastUpdatedBy || '',
      lastUpdatedAt: saved.lastUpdatedAt || '',
      lastActionSummary: saved.lastActionSummary || ''
    };
  }

  function stampAudit(targetObj, actionSummary) {
    const u = getUser();
    targetObj.lastUpdatedBy = `${u.name} (${u.role})`;
    targetObj.lastUpdatedAt = formatNowBr();
    targetObj.lastActionSummary = actionSummary;
  }

  function findMatchingSpmCard(idStr, titleStr) {
    const cleanId = (idStr || '').replace(/—/g, '').trim().toLowerCase();
    if (!cleanId) return null;
    const tokens = cleanId.split(/[•,;/|]+/).map(t => t.trim()).filter(t => t.length >= 4);

    for (const c of state.cards) {
      const cId = mergeDemandIdAndStory(c.dmd, c.storyId).toLowerCase();
      if (cId && (cId === cleanId || cId.includes(cleanId) || cleanId.includes(cId))) {
        return c;
      }
      for (const tk of tokens) {
        if (cId.includes(tk)) return c;
      }
    }
    if (titleStr) {
      const tLower = titleStr.trim().toLowerCase();
      const byTitle = state.cards.find(c => (c.title || '').trim().toLowerCase() === tLower);
      if (byTitle) return byTitle;
    }
    return null;
  }

  function computeBoardCompletion(card, estHoursFallback = 0) {
    if (!card) return null;
    const execH = +(parseFloat(card.executed || 0)).toFixed(1);
    const denom = Math.max(0.5, parseFloat(estHoursFallback || card.originalPlanned || card.planned || 1));
    const pct = card.status === 'concluido'
      ? 100
      : Math.min(100, Math.round((execH / denom) * 100));
    return {
      completedHours: execH,
      progressPct: pct,
      boardStatusLabel: getCol(card.status)?.label || card.status,
      isConcluido: card.status === 'concluido'
    };
  }

  function buildCombinedBillingRows() {
    const users = getUsers();
    const autoRows = state.cards.map(c => {
      const spObj = getSprint(c.sprintId);
      const owner = users.find(u => u.id === c.assigneeId);
      const meta = getCardBillingMeta(c.id);
      const baseEst = parseFloat(c.originalPlanned || c.planned || 0);
      const estH = meta.estimatedOverride !== null && meta.estimatedOverride !== undefined && meta.estimatedOverride !== ''
        ? (parseFloat(meta.estimatedOverride) || 0)
        : baseEst;

      const boardComp = computeBoardCompletion(c, estH);
      const execH = boardComp ? boardComp.completedHours : parseFloat(c.executed || 0);
      const calcPct = boardComp ? boardComp.progressPct : 0;

      const docUrl = meta.evidenceUrl || c.homolEvidence?.link || getCardDoc(c)?.url || '';
      const statusText = c.status === 'bloqueado'
        ? `Bloqueado (${c.blockType || '—'}): ${c.blockReason || ''}`
        : (getCol(c.status)?.label || c.status);

      let health = 'Verde';
      if (c.status === 'bloqueado' || (calcPct >= 100 && c.status !== 'concluido')) health = 'Vermelho';
      else if (calcPct >= 75 && c.status !== 'concluido') health = 'Amarelo';
      else if (c.status === 'backlog') health = 'Cinza';

      return {
        rowId: c.id,
        sourceType: 'AUTO',
        cardId: c.id,
        syncedFromBoard: true,
        boardStatusLabel: boardComp?.boardStatusLabel || '',
        title: c.title,
        dmd: mergeDemandIdAndStory(c.dmd, c.storyId) || '—',
        sei: c.sei || 'Pendente',
        devName: owner ? owner.name : 'A definir',
        estimatedHours: estH,
        completedHours: execH,
        progressPct: calcPct,
        statusText,
        dueDate: spObj?.endDate ? formatDateBr(spObj.endDate) : (c.sprintId === 'BACKLOG' ? 'Backlog' : '—'),
        health,
        billingStatus: meta.billingStatus,
        evidenceUrl: docUrl,
        approved: meta.approved,
        approvedBy: meta.approvedBy,
        approvedAt: meta.approvedAt,
        lastUpdatedBy: meta.lastUpdatedBy,
        lastUpdatedAt: meta.lastUpdatedAt,
        lastActionSummary: meta.lastActionSummary
      };
    });

    const manualRows = (state.billingManualRows || []).map(m => {
      const mergedId = mergeDemandIdAndStory(m.dmd, m.storyId) || '—';
      const estH = parseFloat(m.estimatedHours) || 0;
      const matchedCard = findMatchingSpmCard(mergedId, m.title);
      const boardComp = computeBoardCompletion(matchedCard, estH);

      const execH = boardComp ? boardComp.completedHours : (parseFloat(m.completedHours) || 0);
      const calcPct = boardComp ? boardComp.progressPct : Math.min(100, Math.max(0, parseFloat(m.progressPct) || 0));

      return {
        rowId: m.id,
        sourceType: 'MANUAL',
        cardId: matchedCard ? matchedCard.id : null,
        syncedFromBoard: !!boardComp,
        boardStatusLabel: boardComp ? boardComp.boardStatusLabel : '',
        title: m.title,
        dmd: mergedId,
        sei: m.sei || '—',
        devName: m.devName || (matchedCard ? (users.find(u => u.id === matchedCard.assigneeId)?.name || 'A definir') : 'A definir'),
        estimatedHours: estH,
        completedHours: execH,
        progressPct: calcPct,
        statusText: boardComp && m.statusText === 'Acompanhamento'
          ? boardComp.boardStatusLabel
          : (m.statusText || 'Acompanhamento'),
        dueDate: m.dueDate || '—',
        health: m.health || 'Cinza',
        billingStatus: m.billingStatus || (m.approved ? 'Faturado' : 'Não Faturado'),
        evidenceUrl: m.evidenceUrl || '',
        approved: !!m.approved,
        approvedBy: m.approvedBy || '',
        approvedAt: m.approvedAt || '',
        lastUpdatedBy: m.lastUpdatedBy || '',
        lastUpdatedAt: m.lastUpdatedAt || '',
        lastActionSummary: m.lastActionSummary || ''
      };
    });

    return [...autoRows, ...manualRows];
  }

  function csvEscape(val) {
    const str = String(val ?? '').replace(/\r?\n/g, ' ').trim();
    return `"${str.replace(/"/g, '""')}"`;
  }

  function exportBillingCSV(rowsToExport = null) {
    const rows = Array.isArray(rowsToExport) ? rowsToExport : buildCombinedBillingRows();
    const headers = [
      'Origem',
      'Demanda (Título)',
      'ID Demanda',
      'Processo SEI',
      'DEV',
      'Horas Estimativas (h)',
      'Horas Conclusão (h)',
      'Concluído (%)',
      'Status / Impedimento',
      'Prazo',
      'Saúde',
      'Status Faturamento',
      'OK Faturamento',
      'Quem deu OK',
      'Data/Hora OK',
      'Link Evidência SharePoint/OneDrive',
      'Última Atualização (Usuário)',
      'Última Atualização (Data/Hora)',
      'Resumo Última Ação'
    ];

    const lines = [headers.map(csvEscape).join(';')];
    rows.forEach(r => {
      lines.push([
        r.sourceType === 'MANUAL' ? 'Planilha / Manual' : 'Board',
        r.title,
        r.dmd,
        r.sei,
        r.devName,
        r.estimatedHours,
        r.completedHours,
        r.progressPct,
        r.statusText,
        r.dueDate,
        r.health,
        r.billingStatus,
        r.approved ? 'SIM' : 'NÃO',
        r.approvedBy || '',
        r.approvedAt || '',
        r.evidenceUrl || '',
        r.lastUpdatedBy || '',
        r.lastUpdatedAt || '',
        r.lastActionSummary || ''
      ].map(csvEscape).join(';'));
    });

    const stamp = new Date().toISOString().slice(0, 10);
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `faturamento_atualizado_${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    SoundFX.chime();
    toast(`CSV do faturamento exportado (${rows.length} linha(s))!`, 'success');
  }

  function openManualBillingModal(existingId = null) {
    if (!canCreateManualBilling()) {
      SoundFX.denied();
      return toast('Apenas o PM (Gestão) ou usuários autorizados por ele podem incluir/editar linhas manuais de faturamento.', 'error');
    }

    const row = existingId ? (state.billingManualRows || []).find(r => r.id === existingId) : null;
    $('#billing-manual-title').textContent = row
      ? `✏️ Editar Linha — ${row.dmd || row.title}`
      : '➕ Incluir Linha Manual de Faturamento';

    $('#bm-edit-id').value = row ? row.id : '';
    $('#bm-title').value = row ? row.title : '';
    $('#bm-dmd').value = row && row.dmd !== '—' ? row.dmd : '';
    $('#bm-sei').value = row && row.sei !== '—' && row.sei !== 'Pendente' ? row.sei : '';
    $('#bm-dev').value = row && row.devName !== 'A definir' ? row.devName : '';
    $('#bm-est').value = row ? row.estimatedHours : 0;
    $('#bm-exec').value = row ? row.completedHours : 0;
    $('#bm-pct').value = row ? row.progressPct : 0;
    $('#bm-due').value = row && row.dueDate !== '—' ? row.dueDate : '';
    $('#bm-health').value = row ? row.health : 'Verde';
    $('#bm-status-note').value = row ? row.statusText : 'Entregue em produção';
    $('#bm-billing-status').value = row ? row.billingStatus : 'Não Faturado';
    $('#bm-evidence-link').value = row ? row.evidenceUrl : '';
    $('#bm-ok-check').checked = row ? !!row.approved : false;
    $('#bm-approved-by').value = row ? row.approvedBy : '';

    $('#modal-billing-manual').classList.remove('hidden');
  }

  function handleManualBillingSubmit(e) {
    e.preventDefault();
    if (!canCreateManualBilling()) {
      SoundFX.denied();
      return toast('Permissão negada para salvar linha manual de faturamento.', 'error');
    }

    const editId = $('#bm-edit-id').value;
    const title = $('#bm-title').value.trim();
    if (!title) return toast('Informe o título da demanda.', 'warn');

    const linkVal = $('#bm-evidence-link').value.trim();
    if (linkVal && !isValidProdespLink(linkVal)) {
      SoundFX.denied();
      return toast('Informe um link válido (https://...) do SharePoint ou OneDrive.', 'error');
    }

    const approved = $('#bm-ok-check').checked;
    const approvedBy = $('#bm-approved-by').value.trim() || (approved ? getUser().name : '');
    let billingStatus = $('#bm-billing-status').value;
    if (approved && billingStatus === 'Não Faturado') billingStatus = 'Faturado';

    const existing = editId ? (state.billingManualRows || []).find(r => r.id === editId) : null;
    const record = {
      id: existing ? existing.id : ('bm_' + Date.now()),
      title,
      dmd: mergeDemandIdAndStory($('#bm-dmd').value.trim(), ''),
      storyId: '',
      sei: $('#bm-sei').value.trim(),
      devName: $('#bm-dev').value.trim(),
      estimatedHours: parseFloat($('#bm-est').value) || 0,
      completedHours: parseFloat($('#bm-exec').value) || 0,
      progressPct: Math.min(100, Math.max(0, parseFloat($('#bm-pct').value) || 0)),
      dueDate: $('#bm-due').value.trim(),
      health: $('#bm-health').value,
      statusText: $('#bm-status-note').value.trim() || 'Acompanhamento',
      billingStatus,
      evidenceUrl: linkVal,
      approved,
      approvedBy: approved ? approvedBy : '',
      approvedAt: approved ? (existing?.approved && existing?.approvedBy === approvedBy && existing?.approvedAt ? existing.approvedAt : formatNowBr()) : ''
    };

    stampAudit(record, existing ? 'Linha atualizada' : 'Linha manual incluída');

    if (!Array.isArray(state.billingManualRows)) state.billingManualRows = [];
    if (existing) {
      const idx = state.billingManualRows.findIndex(r => r.id === editId);
      state.billingManualRows[idx] = record;
    } else {
      state.billingManualRows.unshift(record);
    }

    saveState();
    SoundFX.chime();
    $('#modal-billing-manual').classList.add('hidden');
    notify(
      existing ? 'Faturamento Atualizado' : 'Nova Linha Manual de Faturamento',
      `${record.dmd || record.title} — Estimativa: ${record.estimatedHours}h | Status: ${record.billingStatus}${record.approved ? ` | OK: ${record.approvedBy}` : ''} | Por: ${record.lastUpdatedBy} em ${record.lastUpdatedAt}`
    );
    toast(existing ? 'Linha atualizada!' : 'Linha manual incluída no Faturamento!', 'success');
    renderBilling();
  }

  function updateAutoBillingRow(cardId, patch, summaryLabel) {
    if (!canOperateBilling()) {
      SoundFX.denied();
      return toast('Apenas o PM ou usuários autorizados pela Gestão podem alterar o faturamento.', 'error');
    }

    if (!state.billingByCard || typeof state.billingByCard !== 'object') state.billingByCard = {};
    const prev = getCardBillingMeta(cardId);
    const next = { ...prev, ...patch };

    if (next.approved && !next.approvedAt) {
      next.approvedAt = formatNowBr();
    }
    if (!next.approved) {
      next.approvedAt = '';
    }
    if (next.approved && next.billingStatus === 'Não Faturado') {
      next.billingStatus = 'Faturado';
    }

    stampAudit(next, summaryLabel || 'Atualização de faturamento');
    state.billingByCard[cardId] = next;

    const card = state.cards.find(c => c.id === cardId);
    if (next.estimatedOverride !== null && next.estimatedOverride !== undefined && card) {
      const estNum = Math.max(0, parseFloat(next.estimatedOverride) || 0);
      card.originalPlanned = estNum;
      card.planned = estNum;
    }
    if (next.evidenceUrl && isValidProdespLink(next.evidenceUrl) && card && !getCardDoc(card)?.url) {
      card.reqDoc = buildDocObject(next.evidenceUrl, `Evidência_${card.dmd || card.id}`);
    }

    saveState();
    SoundFX.chime();
    const labelRef = card ? `${card.dmd || card.title}` : cardId;
    notify(
      `Faturamento — ${labelRef}`,
      `Status: ${next.billingStatus}${next.approved ? ` | OK: ${next.approvedBy || getUser().name} (${next.approvedAt})` : ''}\nAtualizado por: ${next.lastUpdatedBy} em ${next.lastUpdatedAt}`
    );
    renderBilling();
  }

  function renderBilling() {
    ensureBillingDom();
    const container = $('#billing-content');
    const actionsEl = $('#billing-header-actions');
    if (!container) return;

    const allRows = buildCombinedBillingRows();
    if ($('#nav-billing-count')) $('#nav-billing-count').textContent = allRows.length;

    const canOp = canOperateBilling();
    const canManual = canCreateManualBilling();

    const prevStatusFilter = $('#bill-filter-status')?.value || 'ALL';
    const prevOriginFilter = $('#bill-filter-origin')?.value || 'ALL';
    const prevSearch = ($('#bill-search-input')?.value || '').trim().toLowerCase();

    const filtered = allRows.filter(r => {
      if (prevStatusFilter === 'BILLED' && !r.approved && r.billingStatus !== 'Faturado') return false;
      if (prevStatusFilter === 'PENDING' && (r.approved || r.billingStatus === 'Faturado')) return false;
      if (prevStatusFilter === 'NO_LINK' && isValidProdespLink(r.evidenceUrl)) return false;
      if (prevOriginFilter !== 'ALL' && r.sourceType !== prevOriginFilter) return false;
      if (prevSearch) {
        const hay = `${r.title} ${r.dmd} ${r.sei} ${r.devName} ${r.approvedBy} ${r.lastUpdatedBy}`.toLowerCase();
        if (!hay.includes(prevSearch)) return false;
      }
      return true;
    });

    if (actionsEl) {
      actionsEl.innerHTML = `
        <button type="button" id="btn-export-billing-csv" class="btn-secondary">📥 Exportar CSV Faturamento</button>
        ${canManual
          ? `<button type="button" id="btn-add-billing-manual" class="btn-primary">+ Incluir Linha Manual</button>`
          : `<span class="hint">🔒 Inclusão manual restrita à Gestão (PM) ou delegados</span>`}
      `;
      actionsEl.querySelector('#btn-export-billing-csv')?.addEventListener('click', () => exportBillingCSV(filtered));
      actionsEl.querySelector('#btn-add-billing-manual')?.addEventListener('click', () => openManualBillingModal(null));
    }

    const billedCount = allRows.filter(r => r.approved || r.billingStatus === 'Faturado').length;
    const billedHours = +allRows
      .filter(r => r.approved || r.billingStatus === 'Faturado')
      .reduce((acc, r) => acc + (r.completedHours || r.estimatedHours || 0), 0)
      .toFixed(1);
    const pendingBillingCount = allRows.length - billedCount;
    const manualCount = allRows.filter(r => r.sourceType === 'MANUAL').length;

    let permsPanelHtml = '';
    if (isPM()) {
      const nonPmUsers = getUsers().filter(u => u.role !== 'PM');
      permsPanelHtml = `
        <div class="panel-box glass" style="margin-bottom:16px;">
          <h3 style="margin-bottom:6px;">🛡️ Governança de Permissões do Faturamento (Gestão / PM)</h3>
          <div class="hint" style="margin-bottom:12px;">
            O <strong>PM</strong> sempre possui acesso total. Marque abaixo quais usuários têm permissão delegada para <strong>operar/dar OK no faturamento</strong> e/ou <strong>incluir linha manual</strong>.
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
            ${nonPmUsers.map(u => {
              const isOp = (state.billingPermissions?.operators || []).includes(u.id);
              const isMan = (state.billingPermissions?.manualCreators || []).includes(u.id);
              return `
                <div style="padding:10px 12px;border-radius:8px;background:var(--bg-surface-soft);border:1px solid var(--border-glass);">
                  <div style="font-weight:700;font-size:13px;margin-bottom:6px;">${u.name} <span class="hint">(${u.role})</span></div>
                  <label class="checkbox-inline" style="margin-top:2px;">
                    <input type="checkbox" class="bill-perm-op" data-uid="${u.id}" ${isOp ? 'checked' : ''} />
                    <span>Pode operar / dar OK no faturamento</span>
                  </label>
                  <label class="checkbox-inline" style="margin-top:4px;">
                    <input type="checkbox" class="bill-perm-man" data-uid="${u.id}" ${isMan ? 'checked' : ''} />
                    <span>Pode incluir / editar linha manual</span>
                  </label>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:16px;">
        <div class="kpi-card glass">
          <span>ITENS NO FATURAMENTO</span>
          <strong class="neon-cyan">${allRows.length}</strong>
          <small>${manualCount} da planilha/manual • ${allRows.length - manualCount} do board</small>
        </div>
        <div class="kpi-card glass">
          <span>FATURADOS (OK)</span>
          <strong class="neon-emerald">${billedCount}</strong>
          <small>${billedHours}h contempladas</small>
        </div>
        <div class="kpi-card glass">
          <span>PENDENTES DE OK</span>
          <strong class="neon-amber">${pendingBillingCount}</strong>
          <small>Aguardando conferência ou evidência</small>
        </div>
        <div class="kpi-card glass">
          <span>PADRÃO EVIDÊNCIA</span>
          <strong class="neon-purple">SP / OneDrive</strong>
          <small>Sem upload local de arquivos</small>
        </div>
      </div>

      ${permsPanelHtml}

      <div class="panel-box glass">
        <div class="table-header-row" style="margin-bottom:14px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input type="text" id="bill-search-input" class="input-dark" value="${prevSearch}" placeholder="Buscar por ID Demanda, SEI, Título, DEV ou Aprovador..." style="min-width:260px;" />
            <select id="bill-filter-status" class="input-dark">
              <option value="ALL" ${prevStatusFilter === 'ALL' ? 'selected' : ''}>Todos os Status</option>
              <option value="BILLED" ${prevStatusFilter === 'BILLED' ? 'selected' : ''}>Faturados (OK)</option>
              <option value="PENDING" ${prevStatusFilter === 'PENDING' ? 'selected' : ''}>Não Faturados / Pendentes</option>
              <option value="NO_LINK" ${prevStatusFilter === 'NO_LINK' ? 'selected' : ''}>Sem Link SP / OneDrive</option>
            </select>
            <select id="bill-filter-origin" class="input-dark">
              <option value="ALL" ${prevOriginFilter === 'ALL' ? 'selected' : ''}>Board + Planilha/Manual</option>
              <option value="AUTO" ${prevOriginFilter === 'AUTO' ? 'selected' : ''}>Apenas Board</option>
              <option value="MANUAL" ${prevOriginFilter === 'MANUAL' ? 'selected' : ''}>Apenas Planilha / Manual</option>
            </select>
          </div>
          <div class="hint">Exibindo <strong>${filtered.length}</strong> de <strong>${allRows.length}</strong> itens</div>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Demanda (Título)</th>
                <th>ID Demanda</th>
                <th>Processo SEI</th>
                <th>DEV</th>
                <th>Horas Estimadas (h) <span style="font-size:10px;opacity:0.8;">(Manual)</span></th>
                <th>Horas Conclusão (h) <span style="font-size:10px;opacity:0.8;">(Board SPM)</span></th>
                <th>Concluído (%) <span style="font-size:10px;opacity:0.8;">(Board SPM)</span></th>
                <th>Status / Impedimento</th>
                <th>Prazo</th>
                <th>Saúde</th>
                <th>Evidência (SharePoint / OneDrive)</th>
                <th>Check & Quem deu OK</th>
                <th>Última Atualização (Usuário + Data/Hora)</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length ? filtered.map(r => {
                const healthColor = r.health === 'Vermelho' ? 'neon-pink' : r.health === 'Amarelo' ? 'neon-amber' : r.health === 'Cinza' ? 'hint' : 'neon-emerald';
                const hasLink = isValidProdespLink(r.evidenceUrl);
                const pctColor = r.progressPct >= 100 ? 'neon-emerald' : r.progressPct >= 75 ? 'neon-cyan' : 'neon-amber';
                return `
                  <tr data-row-id="${r.rowId}" data-source="${r.sourceType}">
                    <td style="min-width:210px;">
                      <span class="badge ${r.sourceType === 'MANUAL' ? 'badge-ext-block' : 'badge-gmud'}" style="margin-bottom:4px;display:inline-block;">${r.sourceType === 'MANUAL' ? '📋 Planilha/Manual' : '⚙️ Board'}</span>
                      <div><strong>${r.title}</strong></div>
                    </td>
                    <td><strong>${r.dmd}</strong></td>
                    <td>${r.sei}</td>
                    <td>${r.devName}</td>
                    <td style="min-width:125px;">
                      <div style="display:flex;align-items:center;gap:4px;">
                        <input type="number" step="0.5" min="0" class="input-dark bill-est-inp" value="${r.estimatedHours}" ${!canOp ? 'disabled' : ''} style="width:74px;padding:5px 6px;font-size:12px;" />
                        ${canOp ? `<button type="button" class="btn-secondary bill-save-est" title="Salvar estimativa manual" style="padding:4px 7px;font-size:11px;">✓</button>` : ''}
                      </div>
                    </td>
                    <td style="min-width:110px;">
                      <strong class="neon-cyan">${r.completedHours}h</strong>
                      <div class="hint" style="font-size:10px;">${r.syncedFromBoard ? `Board: ${r.boardStatusLabel}` : 'Base/Manual'}</div>
                    </td>
                    <td style="min-width:95px;">
                      <strong class="${pctColor}" style="font-size:14px;">${r.progressPct}%</strong>
                    </td>
                    <td style="min-width:150px;">${r.statusText}</td>
                    <td>${r.dueDate}</td>
                    <td><strong class="${healthColor}">${r.health}</strong></td>
                    <td style="min-width:210px;">
                      <div style="display:flex;flex-direction:column;gap:5px;">
                        <input type="url" class="input-dark bill-link-inp" value="${r.evidenceUrl || ''}" placeholder="https://...sharepoint.com/..." ${!canOp ? 'disabled' : ''} style="font-size:11px;padding:6px 8px;" />
                        <div style="display:flex;gap:6px;align-items:center;">
                          ${hasLink ? `<a href="${r.evidenceUrl}" target="_blank" rel="noopener" class="neon-cyan" style="font-size:11px;">↗ Abrir Link</a>` : '<span class="neon-amber" style="font-size:11px;">⚠️ Sem link</span>'}
                          ${canOp ? `<button type="button" class="btn-secondary bill-save-link" style="padding:3px 8px;font-size:11px;">Salvar Link</button>` : ''}
                        </div>
                      </div>
                    </td>
                    <td style="min-width:200px;">
                      <div style="display:flex;flex-direction:column;gap:6px;">
                        <label class="checkbox-inline" style="margin-top:0;">
                          <input type="checkbox" class="bill-ok-cb" ${r.approved ? 'checked' : ''} ${!canOp ? 'disabled' : ''} />
                          <strong class="${r.approved ? 'neon-emerald' : ''}">${r.approved ? 'OK no Faturamento' : 'Marcar OK'}</strong>
                        </label>
                        <input type="text" list="billing-approvers-list" class="input-dark bill-approver-inp" value="${r.approvedBy || ''}" placeholder="Quem deu o OK (ex: Roseli, Júlio César)" ${!canOp ? 'disabled' : ''} style="font-size:11px;padding:6px 8px;" />
                        ${r.approvedAt ? `<div class="hint">OK em: ${r.approvedAt}</div>` : ''}
                      </div>
                    </td>
                    <td style="min-width:175px;">
                      ${r.lastUpdatedBy || r.lastUpdatedAt
                        ? `<div><strong class="neon-cyan">${r.lastUpdatedBy || '—'}</strong></div>
                           <div class="hint">${r.lastUpdatedAt || '—'}</div>
                           ${r.lastActionSummary ? `<div class="hint" style="font-size:10px;">${r.lastActionSummary}</div>` : ''}`
                        : '<span class="hint">Sem alteração registrada</span>'}
                    </td>
                    <td>
                      <div style="display:flex;flex-direction:column;gap:5px;">
                        ${r.sourceType === 'AUTO'
                          ? `<button type="button" class="btn-secondary bill-open-dossier" style="padding:5px 8px;font-size:11px;">🔍 Dossiê</button>`
                          : (canManual ? `
                              <button type="button" class="btn-secondary bill-edit-manual" style="padding:5px 8px;font-size:11px;">✏️ Editar</button>
                              <button type="button" class="btn-danger bill-del-manual" style="padding:5px 8px;font-size:11px;">🗑 Excluir</button>
                            ` : '<span class="hint">Somente leitura</span>')}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('') : `<tr><td colspan="14" class="hint">Nenhum item encontrado para os filtros aplicados.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#bill-search-input')?.addEventListener('input', renderBilling);
    container.querySelector('#bill-filter-status')?.addEventListener('change', renderBilling);
    container.querySelector('#bill-filter-origin')?.addEventListener('change', renderBilling);

    container.querySelectorAll('.bill-perm-op').forEach(cb => {
      cb.addEventListener('change', () => {
        if (!isPM()) return;
        const uid = cb.dataset.uid;
        const list = new Set(state.billingPermissions.operators || []);
        if (cb.checked) list.add(uid); else list.delete(uid);
        state.billingPermissions.operators = Array.from(list);
        saveState();
        SoundFX.chime();
        toast('Permissão de operação do faturamento atualizada!', 'success');
      });
    });

    container.querySelectorAll('.bill-perm-man').forEach(cb => {
      cb.addEventListener('change', () => {
        if (!isPM()) return;
        const uid = cb.dataset.uid;
        const list = new Set(state.billingPermissions.manualCreators || []);
        if (cb.checked) list.add(uid); else list.delete(uid);
        state.billingPermissions.manualCreators = Array.from(list);
        saveState();
        SoundFX.chime();
        toast('Permissão de linha manual atualizada!', 'success');
      });
    });

    container.querySelectorAll('tbody tr[data-row-id]').forEach(tr => {
      const rowId = tr.dataset.rowId;
      const sourceType = tr.dataset.source;

      const estInp = tr.querySelector('.bill-est-inp');
      const saveEstBtn = tr.querySelector('.bill-save-est');
      const commitEstimatedHours = () => {
        if (!canOp || !estInp) return;
        const nextEst = Math.max(0, parseFloat(estInp.value) || 0);
        if (sourceType === 'AUTO') {
          const prevEst = getCardBillingMeta(rowId).estimatedOverride;
          const card = state.cards.find(c => c.id === rowId);
          const curCardEst = parseFloat(card?.originalPlanned || card?.planned || 0);
          if ((prevEst === null && nextEst === curCardEst) || (prevEst !== null && nextEst === parseFloat(prevEst))) return;
          updateAutoBillingRow(rowId, { estimatedOverride: nextEst }, `Estimativa ajustada p/ ${nextEst}h`);
        } else {
          const m = (state.billingManualRows || []).find(x => x.id === rowId);
          if (!m || parseFloat(m.estimatedHours || 0) === nextEst) return;
          m.estimatedHours = nextEst;
          stampAudit(m, `Estimativa ajustada p/ ${nextEst}h`);
          saveState();
          SoundFX.chime();
          renderBilling();
        }
        toast(`Horas estimadas atualizadas para ${nextEst}h!`, 'success');
      };

      if (saveEstBtn) saveEstBtn.addEventListener('click', commitEstimatedHours);
      if (estInp) {
        estInp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commitEstimatedHours();
          }
        });
      }

      const saveLinkBtn = tr.querySelector('.bill-save-link');
      if (saveLinkBtn) {
        saveLinkBtn.addEventListener('click', () => {
          const url = (tr.querySelector('.bill-link-inp')?.value || '').trim();
          if (url && !isValidProdespLink(url)) {
            SoundFX.denied();
            return toast('Informe um link válido (https://...) do SharePoint ou OneDrive.', 'error');
          }
          if (sourceType === 'AUTO') {
            updateAutoBillingRow(rowId, { evidenceUrl: url }, url ? 'Link SharePoint/OneDrive atualizado' : 'Link de evidência removido');
          } else {
            const m = (state.billingManualRows || []).find(x => x
