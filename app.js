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
    { "id": "bm_csv_1", "title": "RF17 - Verificação de Veículo para Agendamento do Exame Prático 2ª Fase", "dmd": mergeDemandIdAndStory("DMND0001987", "STRY0035329"), "storyId": "", "sei": "140.00102262/2026-60", "devName": "Alan", "estimatedHours": 86.0, "completedHours": 120.0, "progressPct": 60.0, "dueDate": "10/28/2026", "health": "Amarelo", "statusText": "Entregue em homologação", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_2", "title": "#250774 [PUC] Alterações no Portal do Detran-SP sobre a Renúncia no Processo Único", "dmd": mergeDemandIdAndStory("DMND0001811", "STRY0030049"), "storyId": "", "sei": "140.00206613/2026-19", "devName": "Alan", "estimatedHours": 112.0, "completedHours": 70.0, "progressPct": 40.0, "dueDate": "A partir de 30/10/26", "health": "Amarelo", "statusText": "Aguardando a finalização da DMND0001987", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_3", "title": "#259188 - Exame Teórico - Resultado do Exame de cursos especializados no Portal Detran", "dmd": mergeDemandIdAndStory("DMND0001467", "STRY0039295"), "storyId": "", "sei": "", "devName": "Guilherme", "estimatedHours": 80.0, "completedHours": 0.0, "progressPct": 30.0, "dueDate": "5/12/2026", "health": "Verde", "statusText": "Em Desenvolvimento", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_4", "title": "Certidão de propriedade de veículo na categoria aluguel (táxi)", "dmd": mergeDemandIdAndStory("DMND0002466", "STRY0037688"), "storyId": "", "sei": "", "devName": "Alan", "estimatedHours": 56.0, "completedHours": 56.0, "progressPct": 100.0, "dueDate": "10/21/2026", "health": "Verde", "statusText": "Entregue em produção, aguardando PH", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_5", "title": "Inclusão do Pix no Transferência de Propriedade de Veículo", "dmd": mergeDemandIdAndStory("DMND0002908", "STRY0035069"), "storyId": "", "sei": "140.00290227/2026-99", "devName": "Guilherme", "estimatedHours": 74.0, "completedHours": 120.0, "progressPct": 100.0, "dueDate": "Concluído", "health": "Verde", "statusText": "Entregue em produção", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_6", "title": "Consultar Código de Segurança", "dmd": mergeDemandIdAndStory("DMND0001894", "STRY0024588"), "storyId": "", "sei": "140.00089162/2026-31", "devName": "Alan", "estimatedHours": 40.0, "completedHours": 40.0, "progressPct": 100.0, "dueDate": "Concluído", "health": "Verde", "statusText": "Entregue em produção", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_7", "title": "Adequação do serviço de Indicação de Condutor PJ para o aceite de condutores não habilitados", "dmd": "DMND0002847", "storyId": "", "sei": "140.00271082/2026-27", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "Pendente", "health": "Cinza", "statusText": "A Iniciar", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_8", "title": "Adequação do serviço Emitir Autorização para Transferência de Veículo (ATPV-e)", "dmd": mergeDemandIdAndStory("DMND0003175", "F1: STRY0034192"), "storyId": "", "sei": "140.00338608/2026-66", "devName": "Guilherme", "estimatedHours": 40.0, "completedHours": 40.0, "progressPct": 100.0, "dueDate": "Concluído", "health": "Verde", "statusText": "Fase 1 (100%): Entregue (21/08)", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_9", "title": "Adequação do serviço Emitir Autorização para Transferência de Veículo (ATPV-e)", "dmd": mergeDemandIdAndStory("DMND0003175", "F2: STRY0032554"), "storyId": "", "sei": "140.00338608/2026-66", "devName": "Guilherme", "estimatedHours": 56.0, "completedHours": 56.0, "progressPct": 100.0, "dueDate": "10/23/2026", "health": "Verde", "statusText": "Entregue em Produção", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_10", "title": "Ajuste de serviços de Habilitação com dados de cadastro", "dmd": "DMND0002954", "storyId": "", "sei": "140.00297847/2026-59", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "Pendente", "health": "Cinza", "statusText": "A Iniciar", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_11", "title": "Ajuste operação - Serviços com emissão de CNH", "dmd": mergeDemandIdAndStory("DMND0001473", "STRY0024592, STRY0021717, STRY0020086, STRY0017950, STRY0017961, STRY0017974, STRY0024593"), "storyId": "", "sei": "140.00021861/2026-83", "devName": "Guilherme", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 100.0, "dueDate": "Concluído", "health": "Verde", "statusText": "Entregue em produção", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_12", "title": "Alteração de endereço de cadastro da CNH", "dmd": "DMND0003132", "storyId": "", "sei": "140.00330953/2026-51", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "Pendente", "health": "Cinza", "statusText": "A Iniciar", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_13", "title": "Ampliação e automação do serviço de emissão do cartão de estacionamento para idoso", "dmd": "DMND0002784", "storyId": "", "sei": "140.00237356/2026-59", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "Pendente", "health": "Cinza", "statusText": "A Iniciar", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_14", "title": "Aprimoramento da pesquisa pública de peças de desmontes", "dmd": "DMND0003217", "storyId": "", "sei": "140.00346697/2026-14", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "Pendente", "health": "Cinza", "statusText": "A Iniciar", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_15", "title": "Fast - Track Adequação para o uso de CIN e RG", "dmd": mergeDemandIdAndStory("DMND0002660", "STRY0028504"), "storyId": "", "sei": "140.00223183/2026-91", "devName": "Guilherme", "estimatedHours": 24.0, "completedHours": 24.0, "progressPct": 100.0, "dueDate": "Concluído", "health": "Verde", "statusText": "Entregue em produção", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_16", "title": "Fast Track - Ajuste para aceitação do novo formato do CNPJ", "dmd": mergeDemandIdAndStory("DMND0002835", "STRY0031529, STRY0029533"), "storyId": "", "sei": "140.00255802/2026-15", "devName": "Alan", "estimatedHours": 48.0, "completedHours": 48.0, "progressPct": 60.0, "dueDate": "11/1/2026", "health": "Amarelo", "statusText": "Em Desenvolvimento", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_17", "title": "Imprimir CNH Física", "dmd": "DMND0001866", "storyId": "", "sei": "140.00083008/2026-55", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "Cancelado", "health": "Cinza", "statusText": "Cancelada (Atual 1473)", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
{ "id": "bm_csv_18", "title": "Incluir foto do veículo na consulta de peças", "dmd": mergeDemandIdAndStory("DMND0001810", "STRY0013575"), "storyId": "", "sei": "140.01343910/2025-45", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 100.0, "dueDate": "Concluido", "health": "Verde", "statusText": "Entregue em produção", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_19", "title": "Melhoria do serviço de acompanhar emissão da CNH/PID e rastreio pelos Correios", "dmd": mergeDemandIdAndStory("DMND0002975", "STRY0028418"), "storyId": "", "sei": "140.00299210/2026-05", "devName": "Alan", "estimatedHours": 112.0, "completedHours": 112.0, "progressPct": 100.0, "dueDate": "Concluído", "health": "Verde", "statusText": "Entregue em produção", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_20", "title": "Serviço de agendamento de cursos teóricos", "dmd": mergeDemandIdAndStory("DMND0001857", "STRY0013131"), "storyId": "", "sei": "140.00080988/2026-34", "devName": "Gabriel", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 100.0, "dueDate": "Concluido", "health": "Verde", "statusText": "Entregue em produção", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_21", "title": "PIX no Registro de 0KM - 1ª Etapa", "dmd": mergeDemandIdAndStory("DMND0002908", "STRY0041021"), "storyId": "", "sei": "", "devName": "Gabriel", "estimatedHours": 70.0, "completedHours": 70.0, "progressPct": 100.0, "dueDate": "10/23/2026", "health": "Verde", "statusText": "Entregue em produção", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_22", "title": "PIX no Registro de 0KM - 2ª Etapa", "dmd": mergeDemandIdAndStory("DMND0002908", "STRY0043252"), "storyId": "", "sei": "", "devName": "Gabriel", "estimatedHours": 56.0, "completedHours": 70.0, "progressPct": 100.0, "dueDate": "3/11/2026", "health": "Verde", "statusText": "Entregue em homologação", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_24", "title": "5.1 - 2908_Transferir Localidade de Veículo - Sem Mudança do Proprietário", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Doc em elaboração v1 - Alinhamento sendo realizado com o DEV (Previsão 26/11)", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_25", "title": "5.2 -2908_Imprimir Licenciamento Digital (CRLV-e) - Pessoa Jurídica", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Doc v1 em elaboração v1,, finalizando demanda atual PIX Placa personalizada para realização de alinhamento com o DEV", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_26", "title": "5.3 - 2908_Liberar Veículo Recolhido", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Em Especificação", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_27", "title": "5.4 - 2908_Serviços de Infrações", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Na fila", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_28", "title": "5.5 - 2908_Transferir Propriedade de Veículo Registrado em São Paulo (Demanda entregue, falta documentação)", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Na fila", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_29", "title": "6.1 -3779 _Inclusão do Campo Valor no Serviço de Consulta de Peças no Portal DETRAN-SP e Aplicativos", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Na fila", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_30", "title": "7.1 - RITM0012147 - DMND0002784 - Ampliação e automação do serviço de emissão do Cartão de Estacionamento para Idoso no Portal Detran", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Acompanhamento", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_31", "title": "7.2 - DMND0002847 - RITM0012157 - \"adequação do serviço de Indicação de Condutor PJ", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Acompanhamento", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_32", "title": "7.3 - DMND0002954 - Ajuste serviços de Habilitação com dados de cadastro", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Acompanhamento", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_33", "title": "7.4 - DMND0003147 - Página Consulta ao Cronograma de exames Práticos de Direção", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Acompanhamento", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_34", "title": "7.5 - DMND0003217 - Aprimoramento da Pesquisa Pública de Peças de Desmontes no Portal DETRAN-SP", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Acompanhamento", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" },
    { "id": "bm_csv_35", "title": "7.6 - RITM0012403 - Disponibilização dos Dados de Execução dos Serviços no Sistema Operações", "dmd": "", "storyId": "", "sei": "", "devName": "A definir", "estimatedHours": 0.0, "completedHours": 0.0, "progressPct": 0.0, "dueDate": "", "health": "Cinza", "statusText": "Acompanhamento", "billingStatus": "Não Faturado", "evidenceUrl": "", "approved": false, "approvedBy": "", "approvedAt": "", "lastUpdatedBy": "Importação Planilha Base (PM)", "lastUpdatedAt": "01/12/2026 15:00", "lastActionSummary": "Linha carregada da planilha de acompanhamento" }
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
      'Origem', 'Demanda (Título)', 'ID Demanda', 'Processo SEI', 'DEV',
      'Horas Estimativas (h)', 'Horas Conclusão (h)', 'Concluído (%)',
      'Status / Impedimento', 'Prazo', 'Saúde', 'Status Faturamento',
      'OK Faturamento', 'Quem deu OK', 'Data/Hora OK',
      'Link Evidência SharePoint/OneDrive', 'Última Atualização (Usuário)',
      'Última Atualização (Data/Hora)', 'Resumo Última Ação'
    ];

    const lines = [headers.map(csvEscape).join(';')];
    rows.forEach(r => {
      lines.push([
        r.sourceType === 'MANUAL' ? 'Planilha / Manual' : 'Board',
        r.title, r.dmd, r.sei, r.devName, r.estimatedHours, r.completedHours,
        r.progressPct, r.statusText, r.dueDate, r.health, r.billingStatus,
        r.approved ? 'SIM' : 'NÃO', r.approvedBy || '', r.approvedAt || '',
        r.evidenceUrl || '', r.lastUpdatedBy || '', r.lastUpdatedAt || '',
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
            const m = (state.billingManualRows || []).find(x => x.id === rowId);
            if (!m) return;
            m.evidenceUrl = url;
            stampAudit(m, 'Link SharePoint/OneDrive atualizado');
            saveState();
            SoundFX.chime();
            renderBilling();
          }
          toast('Link de evidência salvo!', 'success');
        });
      }

      const okCb = tr.querySelector('.bill-ok-cb');
      const approverInp = tr.querySelector('.bill-approver-inp');

      const syncApprovalState = () => {
        if (!canOp) return;
        const isChecked = !!okCb?.checked;
        const approverName = (approverInp?.value || '').trim() || (isChecked ? getUser().name : '');

        if (sourceType === 'AUTO') {
          updateAutoBillingRow(
            rowId,
            {
              approved: isChecked,
              approvedBy: isChecked ? approverName : '',
              approvedAt: isChecked ? (getCardBillingMeta(rowId).approvedAt || formatNowBr()) : '',
              billingStatus: isChecked ? 'Faturado' : 'Não Faturado'
            },
            isChecked ? `OK faturamento (${approverName})` : 'OK faturamento removido'
          );
        } else {
          const m = (state.billingManualRows || []).find(x => x.id === rowId);
          if (!m) return;
          m.approved = isChecked;
          m.approvedBy = isChecked ? approverName : '';
          m.approvedAt = isChecked ? (m.approvedAt || formatNowBr()) : '';
          m.billingStatus = isChecked ? 'Faturado' : 'Não Faturado';
          stampAudit(m, isChecked ? `OK faturamento (${approverName})` : 'OK faturamento removido');
          saveState();
          SoundFX.chime();
          renderBilling();
        }
        toast(isChecked ? `OK registrado (${approverName})!` : 'OK de faturamento removido.', 'success');
      };

      if (okCb) okCb.addEventListener('change', syncApprovalState);
      if (approverInp) {
        approverInp.addEventListener('change', () => {
          if (okCb?.checked || (approverInp.value || '').trim()) {
            if (!okCb.checked && (approverInp.value || '').trim()) okCb.checked = true;
            syncApprovalState();
          }
        });
      }

      tr.querySelector('.bill-open-dossier')?.addEventListener('click', () => openDossierModal(rowId));
      tr.querySelector('.bill-edit-manual')?.addEventListener('click', () => openManualBillingModal(rowId));
      tr.querySelector('.bill-del-manual')?.addEventListener('click', () => {
        if (!canManual) {
          SoundFX.denied();
          return toast('Sem permissão para excluir linha manual.', 'error');
        }
        const m = (state.billingManualRows || []).find(x => x.id === rowId);
        if (!m) return;
        if (!confirm(`Excluir a linha "${m.title}"?`)) return;
        state.billingManualRows = state.billingManualRows.filter(x => x.id !== rowId);
        saveState();
        SoundFX.drop();
        notify('Linha Removida do Faturamento', `"${m.title}" removida por ${getUser().name} (${getUser().role}) em ${formatNowBr()}.`, 'warn');
        toast('Linha removida.', 'success');
        renderBilling();
      });
    });
  }

  function setupLoginUI() {
    const sel = $('#login-user-select');
    const activeUsers = getUsers().filter(u => u.active !== false);
    sel.innerHTML = activeUsers.map(u => `<option value="${u.id}">${u.menuLabel}</option>`).join('');

    if (currentUserId && activeUsers.some(u => u.id === currentUserId)) {
      $('#login-overlay').classList.add('hidden');
      openForcePasswordIfNeeded();
    } else {
      $('#login-overlay').classList.remove('hidden');
    }

    $('#login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const uid = $('#login-user-select').value;
      const pass = $('#login-password').value;
      const user = getUsers().find(u => u.id === uid && u.active !== false);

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
      openForcePasswordIfNeeded();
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
    if (!canAccessModule(tabName)) {
      SoundFX.denied();
      return toast('Seu perfil não possui permissão para acessar este módulo.', 'error');
    }
    $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
    if (tabName === 'faturamento') renderBilling();
    if (tabName === 'integrations') renderUserManagementSection();
  }

  function init() {
    applySavedTheme();
    ensureBillingDom();
    $('#timesheet-date').value = new Date().toISOString().slice(0, 10);
    setupLoginUI();
    bindEvents();
    renderAll();
    if (currentUserId) {
      checkSprintClosingAlert(false);
      openForcePasswordIfNeeded();
    }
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

    const pdfFileEl = $('#card-pdf-file');
    if (pdfFileEl && pdfFileEl.parentElement) {
      pdfFileEl.parentElement.style.display = 'none';
    }
    const fallbackLinkEl = $('#card-pdf-link');
    if (fallbackLinkEl && fallbackLinkEl.parentElement) {
      fallbackLinkEl.parentElement.style.display = 'none';
    }

    $('#form-card').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!hasAnyRole(['PM', 'LT', 'REQ'])) {
        return toast('Acesso restrito para criar/editar demandas.', 'error');
      }
      const editId = $('#card-edit-id').value;
      const directLinkInp = $('#card-doc-url-direct');
      const fallbackLinkInp = $('#card-pdf-link');
      const rawDocLink = (directLinkInp ? directLinkInp.value : (fallbackLinkInp ? fallbackLinkInp.value : '')).trim();

      if (rawDocLink && !isValidProdespLink(rawDocLink)) {
        SoundFX.denied();
        return toast('Informe um link válido (https://...) do SharePoint ou OneDrive.', 'error');
      }
      const newDoc = rawDocLink ? buildDocObject(rawDocLink) : null;
      const plannedVal = parseFloat($('#card-planned').value) || 1;
      const mergedId = mergeDemandIdAndStory($('#card-dmd').value.trim(), '');
      const data = {
        storyId: '',
        dmd: mergedId,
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
        if (newDoc) card.reqDoc = newDoc;
        else if (!rawDocLink) card.reqDoc = null;

        if (data.assigneeId && data.assigneeId !== 'UNASSIGNED' && data.assigneeId !== prevAssignee) {
          const devUser = getUser(data.assigneeId);
          const spName = getSprint(card.sprintId)?.name || getSprint().name;
          const rollInfo = card.rolloverPlanned > 0 ? ` (+${card.rolloverPlanned}h transbordo)` : '';
          notify(
            `👨‍💻 DEV Definido — ${card.dmd || card.title}`,
            `Resumo: ${card.title}\nDEV: ${devUser.name} | Sprint: ${spName}\nHoras na Sprint: ${card.planned}h${rollInfo}\nID Demanda: ${card.dmd || '—'} | SEI: ${card.sei || 'Pendente'}`,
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
          reqDoc: newDoc,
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
        const owner = hasDev ? getUsers().find(u => u.id === data.assigneeId) : null;
        notify(
          isBacklog ? 'Nova Demanda no Backlog' : 'Nova Demanda na Sprint',
          `Resumo: ${newCard.dmd || '—'} — ${newCard.title} (${newCard.planned}h)${owner ? `\nDEV: ${owner.name}` : ''}\nSEI: ${newCard.sei || 'Pendente'}`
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
      const cardRefLabel = card.dmd || card.title;

      if (gateType === 'req_doc') {
        const docUrl = ($('#gate-doc-link')?.value || '').trim();
        const docTitle = ($('#gate-doc-title')?.value || '').trim();
        if (!isValidProdespLink(docUrl)) {
          SoundFX.denied();
          return toast('É obrigatório informar um link válido (https://...) do SharePoint ou OneDrive.', 'error');
        }
        const linked = buildDocObject(docUrl, docTitle);
        card.reqDoc = linked;
        saveState();
        SoundFX.chime();
        $('#modal-gate').classList.add('hidden');
        toast(`Link SharePoint/OneDrive vinculado ("${linked.title}")! Agora selecione o recurso.`, 'success');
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
          `👨‍💻 DEV Alocado — ${cardRefLabel}`,
          `Resumo: ${card.title}\nDEV: ${devUser.name} | Sprint: ${getSprint().name}\nHoras na Sprint: ${card.planned}h${rollInfo}\nID Demanda: ${card.dmd || '—'} | SEI: ${card.sei || 'Pendente'}`,
          card.rolloverPlanned > 0 ? 'warn' : 'info'
        );
      } else if (gateType === 'homol') {
        const link = ($('#gate-homol-link')?.value || '').trim();
        const note = ($('#gate-homol-note')?.value || '').trim();

        if (!isValidProdespLink(link)) {
          SoundFX.denied();
          return toast('Padrão Prodesp: Informe o link das evidências de homologação no SharePoint ou OneDrive.', 'error');
        }
        card.homolEvidence = {
          link,
          note,
          repo: 'SharePoint / OneDrive (Prodesp)',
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
      toast('Workflow restaurado para o Padrão Oficial SPM (SharePoint/OneDrive)!', 'success');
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
    ensureBillingDom();
    renderHeaderAndUser();
    renderBoard();
    renderBacklogTab();
    renderTimesheet();
    renderCapacity();
    renderDashboard();
    renderBilling();
    renderConfig();
    renderUserManagementSection();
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

    $$('.nav-item').forEach(btn => {
      const tabKey = btn.dataset.tab;
      const roleOk = !btn.dataset.roles || hasAnyRole(btn.dataset.roles.split(','));
      const modOk = !tabKey || canAccessModule(tabKey);
      btn.classList.toggle('hidden', !(roleOk && modOk));
    });

    $$('[data-roles]').forEach(el => {
      if (el.classList.contains('nav-item')) return;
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

    const users = getUsers();
    const owner = users.find(u => u.id === card.assigneeId);
    const estOriginal = card.originalPlanned || (card.planned + (card.rolloverPlanned || 0));
    const diff = +(estOriginal - card.executed).toFixed(1);
    const logs = (card.workLogs || []).slice().sort((a, b) => a.date.localeCompare(b.date));
    const history = card.statusHistory || [];
    const doc = getCardDoc(card);
    const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || card.storyId;

    $('#dossier-title').textContent = `🔍 Dossiê — ${idLabel} (${getCol(card.status)?.label || card.status})`;

    const docBlock = doc && doc.url
      ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
           <div>
             <strong class="neon-emerald">☁️ ${doc.title || doc.name}</strong>
             <div class="hint">Repositório: ${doc.repo || 'SharePoint / OneDrive (Prodesp)'} • Por: ${doc.uploadedBy} em ${doc.uploadedAt}</div>
             <div class="hint" style="word-break:break-all;margin-top:2px;">Link: <a href="${doc.url}" target="_blank" rel="noopener" class="neon-cyan">${doc.url}</a></div>
           </div>
           <div>
             <a href="${doc.url}" target="_blank" rel="noopener" class="btn-primary" style="display:inline-block;text-decoration:none;padding:7px 12px;">↗ Abrir no SharePoint / OneDrive</a>
           </div>
         </div>`
      : `<div style="padding:10px 12px;border-radius:8px;background:rgba(255,184,0,0.08);border:1px solid rgba(255,184,0,0.35);">
           <strong class="neon-amber">⚠️ Link SharePoint / OneDrive Obrigatório Pendente</strong>
           <div class="hint" style="margin-top:3px;">Padrão Prodesp: anexos locais não são aceitos. Vincule o link do documento no SharePoint ou OneDrive antes de avançar para "Pronto p/ Dev".</div>
         </div>`;

    const attachDocBlock = canEditDoc()
      ? `<div style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);">
           <div class="hint" style="margin-bottom:6px;"><strong class="neon-cyan">☁️ Padrão Prodesp — Vincular / Atualizar Link SharePoint ou OneDrive (${getUser().role}):</strong></div>
           <div style="display:grid;grid-template-columns:1fr 1.6fr auto;gap:8px;">
             <input type="text" id="dossier-doc-title" class="input-dark" placeholder="Nome/rótulo do documento (opcional)" value="${doc?.title || ''}" />
             <input type="url" id="dossier-doc-link" class="input-dark" placeholder="https://...sharepoint.com/... ou OneDrive" value="${doc?.url || ''}" required />
             <button type="button" id="dossier-save-doc" class="btn-primary">Salvar Link</button>
           </div>
         </div>`
      : '';

    let homolHtml = '<div class="hint">☁️ Padrão Prodesp: nenhuma evidência no SharePoint / OneDrive vinculada ainda.</div>';
    if (card.homolEvidence) {
      const ev = typeof card.homolEvidence === 'string'
        ? { link: '', note: card.homolEvidence, by: '', date: '' }
        : card.homolEvidence;
      homolHtml = `
        <div>
          <span class="badge badge-gmud">☁️ Padrão SharePoint / OneDrive (Prodesp)</span>
          ${ev.link ? `<div style="margin-top:8px;"><strong>Link das Evidências:</strong> <a href="${ev.link}" target="_blank" rel="noopener" class="neon-cyan" style="word-break:break-all;">🔗 ${ev.link}</a></div>` : ''}
          ${ev.note ? `<div style="margin-top:6px;"><strong>Observações / Validação:</strong> ${ev.note}</div>` : ''}
          <div class="hint" style="margin-top:6px;">Registrado por ${ev.by || '—'} em ${ev.date || '—'}</div>
        </div>
      `;
    }

    $('#dossier-body').innerHTML = `
      <div style="margin-bottom:14px;">
        <strong style="font-size:16px;">${card.title}</strong>
        <div class="hint">ID Demanda: ${idLabel || '—'} | SEI: ${card.sei || 'Pendente'} | GMUD: ${card.gmud || '—'} | Recurso: ${owner ? owner.name : 'A definir'}</div>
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
        <h3 style="margin-bottom:8px;">☁️ Documento de Requisitos — SharePoint / OneDrive (Padrão Prodesp)</h3>
        ${docBlock}
        ${attachDocBlock}
      </div>

      <div class="panel-box glass" style="margin-bottom:14px;padding:14px;">
        <h3 style="margin-bottom:8px;">🔗 Evidências de Homologação — SharePoint / OneDrive (Padrão Prodesp)</h3>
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

    const saveDocBtn = $('#dossier-save-doc');
    if (saveDocBtn) {
      saveDocBtn.addEventListener('click', () => {
        const rawUrl = ($('#dossier-doc-link')?.value || '').trim();
        const rawTitle = ($('#dossier-doc-title')?.value || '').trim();
        if (!isValidProdespLink(rawUrl)) {
          SoundFX.denied();
          return toast('Informe um link válido (https://...) do SharePoint ou OneDrive.', 'error');
        }
        card.reqDoc = buildDocObject(rawUrl, rawTitle);
        saveState();
        SoundFX.chime();
        toast(`Link SharePoint/OneDrive salvo em ${idLabel}!`, 'success');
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
      const doc = getCardDoc(item);
      const idLabel = mergeDemandIdAndStory(item.dmd, item.storyId) || 'Sem ID';
      const row = document.createElement('div');
      row.className = 'ts-row glass';
      row.innerHTML = `
        <div>
          <strong class="neon-cyan">${idLabel}</strong> — ${item.title}
          <div class="hint">Origem: ${item.source || 'Manual'} | ${item.sp} SP (${item.planned}h)</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="badge ${doc?.url ? 'badge-gmud' : 'badge-crit'}">${doc?.url ? '☁️ SharePoint/OneDrive OK' : '⚠️ Sem Link SP/OneDrive'}</span>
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
          const ok = confirm(`Excluir a demanda ${idLabel} ("${item.title}") do Backlog?`);
          if (!ok) return;

          state.cards = state.cards.filter(c => c.id !== item.id);
          saveState();
          SoundFX.drop();
          notify('Demanda Removida do Backlog', `${idLabel} — ${item.title} removida do Backlog por ${getUser().name} (GP).`, 'warn');
          toast(`${idLabel} excluída do Backlog.`, 'success');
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
    const users = getUsers();

    const backlogCards = getBacklogCards();
    const sprintCards = getSprintCards();
    let allVisible = [...backlogCards, ...sprintCards];

    $('#nav-board-count').textContent = sprintCards.length;

    if (assigneeFilter !== 'ALL') {
      allVisible = allVisible.filter(c => c.status === 'backlog' || c.assigneeId === assigneeFilter);
    }
    if (riskFilter === 'CRITICAL') allVisible = allVisible.filter(c => (c.executed / c.planned) >= 0.75 && !['concluido', 'backlog'].includes(c.status));
    if (riskFilter === 'PENDING_PDF') allVisible = allVisible.filter(c => !getCardDoc(c)?.url);
    if (riskFilter === 'PENDING_SEI') allVisible = allVisible.filter(c => !c.sei);
    if (riskFilter === 'EXT_BLOCK') allVisible = allVisible.filter(c => c.status === 'bloqueado' && c.blockType === 'EXTERNO');

    board.innerHTML = '';
    getWorkflow().forEach(col => {
      const colCards = allVisible.filter(c => c.status === col.id);
      const colEl = document.createElement('div');
      colEl.className = 'kanban-col';
      colEl.dataset.col = col.id;
      const showAddBacklog = col.id === 'backlog' && canEditDoc();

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
        const owner = users.find(u => u.id === card.assigneeId);
        const isCrit = pct >= 90 && ['afazer', 'pronto_dev', 'em_dev'].includes(card.status);
        const fillClass = pct >= 90 ? 'danger' : pct >= 75 ? 'warn' : '';
        const prevColLabel = card.prevStatus ? getCol(card.prevStatus)?.label : '';
        const doc = getCardDoc(card);
        const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || 'Demanda';

        const cardEl = document.createElement('div');
        cardEl.className = `kanban-card ${isCrit ? 'pulse-critical' : ''}`;
        cardEl.draggable = true;
        cardEl.dataset.id = card.id;
        cardEl.innerHTML = `
          <div class="card-top">
            <span class="card-id">${idLabel}</span>
            <div style="display:flex;gap:4px;align-items:center;">
              <button class="btn-dossier-card" title="Abrir Dossiê, Links SharePoint/OneDrive e Horas" style="background:rgba(0,243,255,0.12);border:1px solid rgba(0,243,255,0.3);color:var(--cyan);border-radius:4px;padding:1px 6px;font-size:10px;cursor:pointer;">🔍 Dossiê</button>
              <span class="card-age">${ageDays}d</span>
            </div>
          </div>
          <div class="card-title">${card.title}</div>
          <div class="card-badges">
            ${card.source === 'Planning Poker' ? '<span class="badge badge-ext-block">🃏 Poker</span>' : ''}
            ${doc?.url ? '<span class="badge badge-gmud">☁️ SP/OneDrive OK</span>' : '<span class="badge badge-crit">⚠️ Link SP/OneDrive Obrig.</span>'}
            ${card.homolEvidence?.link ? '<span class="badge badge-gmud">🔗 Evidência SP/OneDrive</span>' : ''}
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

  function openReqDocGate(card, targetColId) {
    if (!canEditDoc()) {
      return denyMove(
        card.id,
        'Padrão Prodesp: Esta demanda ainda não tem link do SharePoint ou OneDrive. Peça ao Analista de Requisitos / QA ou PM para vincular o link.',
        'error'
      );
    }
    const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || card.title;
    pendingTransition = { card, targetCol: targetColId, gateType: 'req_doc' };
    $('#gate-title').textContent = `☁️ Link SharePoint / OneDrive Obrigatório — ${idLabel}`;
    $('#gate-desc').textContent = 'Padrão Prodesp: Anexos diretos não são utilizados. Cole o link do documento de requisitos no SharePoint ou OneDrive antes de mover para Pronto p/ Dev.';
    $('#gate-fields').innerHTML = `
      <div class="whatif-impact" style="margin-top:0;margin-bottom:12px;border-color:rgba(0,243,255,0.45);">
        <strong class="neon-cyan">☁️ Padrão Oficial Prodesp — SharePoint / OneDrive</strong><br/>
        <span class="hint">Armazene o documento na pasta corporativa do projeto e cole o link abaixo.</span>
      </div>
      <div class="form-group">
        <label>Título / Identificação do Documento (Opcional)</label>
        <input type="text" id="gate-doc-title" class="input-dark" placeholder="Ex: Especificação Funcional" />
      </div>
      <div class="form-group">
        <label>Link do SharePoint ou OneDrive *</label>
        <input type="url" id="gate-doc-link" class="input-dark" required placeholder="https://prodesp.sharepoint.com/..." />
      </div>
    `;
    $('#modal-gate').classList.remove('hidden');
  }

  function openSmartAllocationGate(card, targetColId) {
    pendingTransition = { card, targetCol: targetColId, gateType: 'assign' };
    const sp = getSprint();
    const techs = getTechUsers();
    const totalNeeded = +(parseFloat(card.planned) + (parseFloat(card.rolloverPlanned) || 0)).toFixed(1);
    const doc = getCardDoc(card);
    const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || card.title;

    $('#gate-title').textContent = `⚡ Alocação Inteligente — ${idLabel} (${totalNeeded}h)`;
    $('#gate-desc').textContent = `☁️ Link SharePoint/OneDrive OK (${doc?.title || doc?.url || 'Validado'}). Selecione o recurso para assumir esta demanda na ${sp.name}.`;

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
    const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || card.title;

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
      const doc = getCardDoc(card);
      if (!doc || !doc.url) {
        openReqDocGate(card, targetColId);
        return;
      }
      openSmartAllocationGate(card, targetColId);
      return;
    }

    if (card.status === 'backlog' && targetColId !== 'backlog') {
      card.sprintId = state.activeSprintId;
    }

    if (gate === 'homol' && !card.homolEvidence?.link) {
      pendingTransition = { card, targetCol: targetColId, gateType: 'homol' };
      $('#gate-title').textContent = `☁️ Evidência SharePoint / OneDrive — ${idLabel}`;
      $('#gate-desc').textContent = 'Padrão Prodesp: Anexos diretos não são utilizados. Cole o link das evidências de homologação no SharePoint ou OneDrive.';
      $('#gate-fields').innerHTML = `
        <div class="whatif-impact" style="margin-top:0;margin-bottom:12px;border-color:rgba(0,243,255,0.45);">
          <strong class="neon-cyan">☁️ Padrão Oficial Prodesp — SharePoint / OneDrive</strong><br/>
          <span class="hint">Salve os prints/vídeos/evidências na pasta do projeto no SharePoint ou OneDrive e informe o link abaixo.</span>
        </div>
        <div class="form-group">
          <label>Link das Evidências (SharePoint / OneDrive) *</label>
          <input type="url" id="gate-homol-link" class="input-dark" style="width:100%;" required placeholder="https://prodesp.sharepoint.com/..." />
        </div>
        <div class="form-group">
          <label>Observações / Resumo do Aceite Funcional (Opcional)</label>
          <textarea id="gate-homol-note" class="input-dark" rows="3" style="width:100%;" placeholder="Ex: Validado com a área de negócio em 28/11, cenários aprovados..."></textarea>
        </div>
      `;
      $('#modal-gate').classList.remove('hidden');
      return;
    }

    if (gate === 'gmud' && !card.gmud) {
      pendingTransition = { card, targetCol: targetColId, gateType: 'gmud' };
      $('#gate-title').textContent = 'Portão — Número da GMUD Obrigatório';
      $('#gate-desc').textContent = `Informe o número da GMUD para mover ${idLabel} para "${targetCol.label}".`;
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

    const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || card.title;
    notify('Movimentação no Board', `${idLabel} movido de "${oldLabel}" para "${newLabel}" por ${getUser().name} (${getUser().role}).`);
    renderAll();
  }

  function renderTimesheet() {
    const user = getUser();
    const sp = getSprint();
    const dateKey = $('#timesheet-date').value;
    const locked = sp.status !== 'liberada' && !isPM();
    const users = getUsers();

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
            ${users.filter(u => u.id !== user.id).map(u => `<option value="${u.id}" ${prevSel === u.id ? 'selected' : ''}>${u.menuLabel}</option>`).join('')}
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
      const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || card.title;
      const row = document.createElement('div');
      row.className = 'panel-box glass';
      row.innerHTML = `
        <div class="ts-row" style="padding:0;margin-bottom:8px;">
          <div>
            <strong class="neon-cyan">${idLabel}</strong> — ${card.title}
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
          return toast(`Informe o detalhamento do que foi feito em ${idLabel} no dia.`, 'error');
        }

        if (!state.detailedLogs[sp.id]) state.detailedLogs[sp.id] = [];
        state.detailedLogs[sp.id].unshift({
          id: 'dl_' + Date.now(),
          date: dateKey,
          userId: targetUser.id,
          userName: targetUser.name,
          type: 'DEMANDA',
          cardId: card.id,
          refId: idLabel,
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
        toast(`${hours}h lançadas em ${idLabel} e registradas na auditoria do GP!`, 'success');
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
    const owner = getUsers().find(u => u.id === card.assigneeId);
    const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || card.title;

    if (pct >= 100 && !card.alertedLevels.includes(100)) {
      card.alertedLevels.push(100);
      SoundFX.critical();
      notify('🚨 ESTOURO DE ESTIMATIVA (100%+)', `${idLabel} (${owner?.name || '—'}) atingiu ${card.executed}h de ${card.planned}h ainda em desenvolvimento.`, 'danger');
      toast(`Alerta Crítico: ${idLabel} estourou 100% do planejado!`, 'error');
    } else if (pct >= 90 && !card.alertedLevels.includes(90)) {
      card.alertedLevels.push(90);
      SoundFX.critical();
      notify('🔥 SEARA CRÍTICA (90%+)', `${idLabel} (${owner?.name || '—'}) consumiu ${Math.round(pct)}% das horas ainda em desenvolvimento. Alinhar com LT.`, 'warn');
      toast(`Seara Crítica: ${idLabel} passou de 90% das horas!`, 'warn');
    } else if (pct >= 75 && !card.alertedLevels.includes(75)) {
      card.alertedLevels.push(75);
      notify('⚠️ Atenção ao Prazo (75%+)', `${idLabel} (${owner?.name || '—'}) atingiu ${Math.round(pct)}% das horas planejadas.`, 'warn');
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
    const users = getUsers();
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
      const doc = getCardDoc(c);
      const idLabel = mergeDemandIdAndStory(c.dmd, c.storyId) || c.title;
      if (pct >= 75 && ['afazer', 'pronto_dev', 'em_dev'].includes(c.status)) {
        risks.push(`<div class="radar-item ${pct >= 90 ? 'danger' : 'warn'}"><strong>${idLabel}</strong> — Seara Crítica (${pct}% consumido em Dev).</div>`);
      }
      if (!doc?.url) risks.push(`<div class="radar-item danger"><strong>${idLabel}</strong> — Sem link SharePoint / OneDrive (Padrão Prodesp).</div>`);
      if (c.rolloverPlanned > 0) {
        risks.push(`<div class="radar-item warn"><strong>${idLabel}</strong> — Transbordo programado de ${c.rolloverPlanned}h para a próxima Sprint.</div>`);
      }
      if (!c.sei) risks.push(`<div class="radar-item warn"><strong>${idLabel}</strong> — Pendente número de Processo SEI.</div>`);
      if (c.status === 'bloqueado') risks.push(`<div class="radar-item"><strong>${idLabel}</strong> — Bloqueado (${c.blockType}): ${c.blockReason}</div>`);
    });
    $('#dash-risk-radar').innerHTML = risks.length ? risks.join('') : '<p class="hint">Nenhum risco crítico detectado.</p>';

    const tbody = $('#dash-trace-tbody');
    tbody.innerHTML = '';
    cards.forEach(c => {
      const doc = getCardDoc(c);
      const idLabel = mergeDemandIdAndStory(c.dmd, c.storyId) || '—';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${idLabel}</strong></td>
        <td>${doc?.url ? `<a href="${doc.url}" target="_blank" rel="noopener" class="neon-emerald">☁️ Link OK</a>` : '<span class="neon-pink">Pendente</span>'}</td>
        <td>${c.sei || '<span class="neon-amber">Pendente</span>'}</td>
        <td>${c.gmud || '—'}</td>
        <td>${users.find(u => u.id === c.assigneeId)?.name.split(' ')[0] || '—'}</td>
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
    const doc = card ? getCardDoc(card) : null;
    const idLabel = card ? mergeDemandIdAndStory(card.dmd, card.storyId) : '';
    $('#modal-card-title').textContent = card
      ? `Editar ${idLabel || card.title}`
      : (defaultStatus === 'backlog' ? 'Nova Demanda no Backlog' : 'Nova Demanda na Sprint');
    $('#card-edit-id').value = card ? card.id : '';
    if ($('#card-story-id')) {
      $('#card-story-id').value = '—';
      if ($('#card-story-id').parentElement) $('#card-story-id').parentElement.style.display = 'none';
    }
    $('#card-dmd').value = idLabel;
    $('#card-title').value = card ? card.title : '';
    $('#card-assignee').value = card ? (card.assigneeId || 'UNASSIGNED') : 'UNASSIGNED';
    $('#card-sp').value = card ? card.sp : '0';
    $('#card-planned').value = card ? card.planned : '';
    $('#card-sei').value = card ? card.sei : '';
    $('#card-gmud').value = card ? card.gmud : '';

    if ($('#card-pdf-file')) {
      $('#card-pdf-file').value = '';
      if ($('#card-pdf-file').parentElement) {
        $('#card-pdf-file').parentElement.style.display = 'none';
      }
    }
    if ($('#card-pdf-link')) {
      $('#card-pdf-link').value = doc?.url || '';
      if ($('#card-pdf-link').parentElement) {
        $('#card-pdf-link').parentElement.style.display = 'none';
      }
    }

    const curHtml = doc?.url
      ? `<div style="margin-bottom:8px;"><span class="neon-emerald">☁️ Atual: <a href="${doc.url}" target="_blank" rel="noopener" class="neon-cyan">${doc.title || doc.url}</a></span></div>`
      : '';

    $('#card-pdf-current').innerHTML = `
      ${curHtml}
      <div class="form-group" style="margin-top:6px;">
        <label style="color:var(--text-main);font-weight:600;">URL do Documento (SharePoint ou OneDrive)</label>
        <input type="url" id="card-doc-url-direct" class="input-dark" style="width:100%;" value="${doc?.url || ''}" placeholder="https://prodesp.sharepoint.com/..." />
      </div>
    `;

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
        const idLabel = mergeDemandIdAndStory(c.dmd, c.storyId) || c.title;
        return `
          <div class="ts-row glass">
            <div><strong>${idLabel}</strong> — ${c.title}<div class="hint">Exec: ${c.executed}h / Plan: ${c.planned}h ${plannedRoll > 0 ? `(+${plannedRoll}h transb. programado)` : ''}</div></div>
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
    const users = getUsers();
    $('#whatif-card-select').innerHTML = openCards.map(c => {
      const idLabel = mergeDemandIdAndStory(c.dmd, c.storyId) || c.title;
      return `<option value="${c.id}">${idLabel} (${users.find(u => u.id === c.assigneeId)?.name.split(' ')[0] || '—'} — ${Math.max(0, c.planned - c.executed)}h rest.)</option>`;
    }).join('');
    $('#whatif-target-select').innerHTML = devs.map(u => `<option value="${u.id}">${u.name}</option>`).join('');
    updateWhatIfPreview();
    $('#modal-whatif').classList.remove('hidden');
  }

  function updateWhatIfPreview() {
    const card = state.cards.find(c => c.id === $('#whatif-card-select').value);
    const target = getUser($('#whatif-target-select').value);
    if (!card || !target) return;
    const rem = Math.max(0, card.planned - card.executed);
    const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || card.title;
    $('#whatif-impact-box').innerHTML = `
      <strong>Simulação de Rebalanceamento:</strong><br/>
      Transferir <strong>${idLabel}</strong> (${rem}h restantes) de <strong>${getUsers().find(u => u.id === card.assigneeId)?.name || '—'}</strong> para <strong>${target.name}</strong>.<br/>
      Ao aplicar, o card muda de dono no Board e dispara aviso automático no Teams.
    `;
  }

  function applyWhatIf() {
    if (!isPM()) return;
    const card = state.cards.find(c => c.id === $('#whatif-card-select').value);
    const target = getUser($('#whatif-target-select').value);
    if (!card || !target) return;
    const oldName = getUsers().find(u => u.id === card.assigneeId)?.name || '—';
    const idLabel = mergeDemandIdAndStory(card.dmd, card.storyId) || card.title;
    card.assigneeId = target.id;
    saveState();
    SoundFX.chime();
    $('#modal-whatif').classList.add('hidden');
    notify('Rebalanceamento de Capacity', `${idLabel} transferido de ${oldName} para ${target.name}.`);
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
    const users = getUsers();
    const rows = [['ID_Demanda', 'Link_SharePoint_OneDrive', 'SEI', 'GMUD', 'Recurso', 'Inicio', 'Entrega', 'Estimado', 'Executado', 'Transbordo', 'Status']];
    getSprintCards().forEach(c => {
      const doc = getCardDoc(c);
      const idLabel = mergeDemandIdAndStory(c.dmd, c.storyId);
      rows.push([
        idLabel, doc?.url || 'Pendente', c.sei, c.gmud,
        users.find(u => u.id === c.assigneeId)?.name, c.startedAt || '', c.completedAt || '',
        c.originalPlanned || c.planned, c.executed, c.rolloverPlanned || 0, c.status
      ]);
    });
    const csv = rows.map(r => r.map(csvEscape).join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }));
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
(() => {
    if (window.__portalFloatingHScrollInit) return;
    window.__portalFloatingHScrollInit = true;

    let bar = null, spacer = null, currentTarget = null, fromBar = false, fromTarget = false;

    function ensureBar() {
      if (bar && spacer) return;
      bar = document.createElement('div');
      bar.id = 'floating-hscroll-bar';
      bar.classList.add('hidden');
      spacer = document.createElement('div');
      spacer.id = 'floating-hscroll-spacer';
      bar.appendChild(spacer);
      document.body.appendChild(bar);

      bar.addEventListener('scroll', () => {
        if (!currentTarget || fromTarget) return;
        fromBar = true;
        currentTarget.scrollLeft = bar.scrollLeft;
        requestAnimationFrame(() => { fromBar = false; });
      }, { passive: true });
    }

    function findScroller() {
      const list = Array.from(document.querySelectorAll('.kanban-board, .table-responsive, .wf-diagram')).filter(el => {
        const r = el.getBoundingClientRect();
        const st = getComputedStyle(el);
        return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && el.scrollWidth > el.clientWidth + 4;
      });
      if (!list.length) return null;
      list.sort((a, b) => {
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const ha = Math.max(0, Math.min(ra.bottom, window.innerHeight) - Math.max(ra.top, 0));
        const hb = Math.max(0, Math.min(rb.bottom, window.innerHeight) - Math.max(rb.top, 0));
        return (hb * rb.width) - (ha * ra.width);
      });
      return list[0];
    }

    function syncBar() {
      ensureBar();
      const target = findScroller();
      if (!target) { bar.classList.add('hidden'); return; }
      if (currentTarget !== target) {
        if (currentTarget && currentTarget._hsFn) currentTarget.removeEventListener('scroll', currentTarget._hsFn);
        currentTarget = target;
        currentTarget._hsFn = () => {
          if (fromBar) return;
          fromTarget = true;
          bar.scrollLeft = currentTarget.scrollLeft;
          requestAnimationFrame(() => { fromTarget = false; });
        };
        currentTarget.addEventListener('scroll', currentTarget._hsFn, { passive: true });
      }
      const r = target.getBoundingClientRect();
      const leftPx = window.innerWidth <= 1100 ? 20 : Math.max(20, r.left);
      const widthPx = Math.max(180, Math.min(window.innerWidth - leftPx - 20, r.width));
      bar.style.left = `${leftPx}px`;
      bar.style.width = `${widthPx}px`;
      bar.style.right = 'auto';
      spacer.style.width = `${Math.max(widthPx, Math.round(widthPx * (target.scrollWidth / Math.max(1, target.clientWidth))))}px`;
      const nearBottom = Math.abs(r.bottom - window.innerHeight) < 28 && r.top >= 0;
      bar.classList.toggle('hidden', nearBottom);
      fromTarget = true;
      bar.scrollLeft = target.scrollLeft;
      requestAnimationFrame(() => { fromTarget = false; });
    }

    window.addEventListener('scroll', syncBar, { passive: true });
    window.addEventListener('resize', syncBar, { passive: true });
    new MutationObserver(() => requestAnimationFrame(syncBar)).observe(document.body, { childList: true, subtree: true, attributes: true });
    setInterval(syncBar, 400);
    syncBar();
  })();
  init();
})();
