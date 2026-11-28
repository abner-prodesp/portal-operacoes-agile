(() => {
  const STORAGE_KEY = 'portal_operacoes_agile_v1';

  const COLUMNS = [
    { id: 'afazer', label: 'A Fazer', owner: 'PM', roles: ['PM'] },
    { id: 'pronto_dev', label: 'Pronto p/ Dev', owner: 'PM / Req', roles: ['PM', 'QA'] },
    { id: 'em_dev', label: 'Em Desenvolvimento', owner: 'DEV', roles: ['DEV', 'PM'] },
    { id: 'pronto_teste', label: 'Pronto p/ Testes', owner: 'DEV', roles: ['DEV', 'PM'] },
    { id: 'em_teste', label: 'Em Teste', owner: 'DEV / QA', roles: ['DEV', 'QA', 'PM'] },
    { id: 'pronto_homol', label: 'Pronto p/ Homol.', owner: 'LT', roles: ['LT', 'PM'] },
    { id: 'em_homol', label: 'Em Homologação', owner: 'LT', roles: ['LT', 'PM'] },
    { id: 'em_implantacao', label: 'Em Implantação', owner: 'LT (GMUD)', roles: ['LT', 'PM'] },
    { id: 'concluido', label: 'Concluído', owner: 'PM', roles: ['PM'] },
    { id: 'bloqueado', label: 'Bloqueado', owner: 'PM / LT', roles: ['PM', 'LT'] },
    { id: 'cancelado', label: 'Cancelado', owner: 'PM', roles: ['PM'] }
  ];

  const DEFAULT_STATE = {
    activeUserId: 'pm_abner',
    activeSprintId: 'sp15',
    config: {
      teamsUrl: '',
      teamsEnabled: false,
      emailService: '',
      emailTemplate: '',
      emailKey: '',
      emailEnabled: false,
      firebaseJson: '',
      wipLimit: 2
    },
    users: [
      { id: 'pm_abner', name: 'Abner Maciel', role: 'PM', email: 'abner@prodesp.sp.gov.br' },
      { id: 'lt_susana', name: 'Susana Maria', role: 'LT', email: 'susana@prodesp.sp.gov.br' },
      { id: 'dev_alan', name: 'Alan Raposo', role: 'DEV', email: 'alan@prodesp.sp.gov.br' },
      { id: 'dev_guilherme', name: 'Guilherme Camargo', role: 'DEV', email: 'guilherme@prodesp.sp.gov.br' },
      { id: 'dev_gabriel', name: 'Gabriel Ramos', role: 'DEV', email: 'gabriel@prodesp.sp.gov.br' },
      { id: 'dev_paulo', name: 'Paulo Bernardino', role: 'DEV', email: 'paulo@prodesp.sp.gov.br' },
      { id: 'qa_diego', name: 'Diego Fernandes', role: 'QA', email: 'diego@prodesp.sp.gov.br' }
    ],
    sprints: [
      {
        id: 'sp15',
        name: 'Sprint 15',
        startDate: '2026-10-19',
        endDate: '2026-10-30',
        workDays: 10,
        status: 'liberada',
        bh: { dev_alan: 1, dev_guilherme: 0, dev_gabriel: 0.5, dev_paulo: 0, qa_diego: 0 }
      }
    ],
    backlog: [
      {
        id: 'bk_1',
        storyId: 'STRY0042100',
        dmd: 'DMND0003401',
        title: 'Integração PIX — Taxa de Transferência Veicular',
        sp: 8,
        planned: 16,
        sei: '',
        source: 'Planning Poker'
      },
      {
        id: 'bk_2',
        storyId: 'STRY0042155',
        dmd: 'DMND0003418',
        title: 'Validação Biométrica — Renovação Simplificada CNH',
        sp: 5,
        planned: 10,
        sei: '140.00491022/2026-11',
        source: 'Planning Poker'
      }
    ],
    cards: [
      {
        id: 'c1', sprintId: 'sp15', storyId: 'STRY0029533', dmd: 'PRJ0032398',
        title: 'FAST TRACK - Ajuste novo formato CNPJ-A', assigneeId: 'dev_alan',
        sp: 20, planned: 40, executed: 34, status: 'em_dev', sei: '140.00290227/2026-99',
        gmud: '', createdAt: Date.now() - 4 * 86400000, alertedLevels: [75], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c2', sprintId: 'sp15', storyId: 'STRY0032554', dmd: 'DMND0003175',
        title: 'V2 ATPV-e — Adequação Seguradoras', assigneeId: 'dev_guilherme',
        sp: 13, planned: 26, executed: 12, status: 'em_dev', sei: '140.00338608/2026-66',
        gmud: '', createdAt: Date.now() - 2 * 86400000, alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c3', sprintId: 'sp15', storyId: 'STRY0041021', dmd: 'DMND0001467',
        title: 'Exame Teórico — Cursos Especializados', assigneeId: 'dev_gabriel',
        sp: 8, planned: 16, executed: 10, status: 'pronto_homol', sei: '',
        gmud: '', createdAt: Date.now() - 3 * 86400000, alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c4', sprintId: 'sp15', storyId: 'RITM0011403', dmd: 'SUSTENTAÇÃO',
        title: 'Correção Certidão de Pontos CNH + CETRAN', assigneeId: 'dev_paulo',
        sp: 5, planned: 10, executed: 8, status: 'em_homol', sei: '140.00454155/2026-14',
        gmud: 'CRQ000000755608', createdAt: Date.now() - 2 * 86400000, alertedLevels: [], blockType: '', blockReason: '', prevStatus: ''
      },
      {
        id: 'c5', sprintId: 'sp15', storyId: 'STRY0036049', dmd: 'DMND0001811',
        title: 'PUC Renúncia — Integração API SIM', assigneeId: 'qa_diego',
        sp: 5, planned: 10, executed: 4, status: 'bloqueado', sei: '140.00206613/2026-19',
        gmud: '', createdAt: Date.now() - 5 * 86400000, alertedLevels: [], blockType: 'EXTERNO', blockReason: 'Aguardando entrega API SIM #252389', prevStatus: 'em_teste'
      }
    ],
    timesheets: {},
    notifications: []
  };

  let state = loadState();
  let pendingTransition = null;

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.backlog) parsed.backlog = structuredClone(DEFAULT_STATE.backlog);
        return parsed;
      }
    } catch (e) {}
    return structuredClone(DEFAULT_STATE);
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  const $ = (sel) => document.querySelector(sel); const $$ = (sel) => document.querySelectorAll(sel);
  const getUser = (id) => state.users.find(u => u.id === (id || state.activeUserId));
  const getSprint = (id) => state.sprints.find(s => s.id === (id || state.activeSprintId));
  const getSprintCards = (sid) => state.cards.filter(c => c.sprintId === (sid || state.activeSprintId));

  function toast(msg, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    $('#toast-container').appendChild(el);
    setTimeout(() => el.remove(), 4200);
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
  }

  function init() {
    $('#timesheet-date').value = new Date().toISOString().slice(0, 10); bindEvents(); renderAll(); }    function bindEvents() { $$('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.nav-item').forEach(b => b.classList.remove('active'));$$
('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        $(`#tab-${btn.dataset.tab}`).classList.add('active');
      });
    });

    $('#active-user-select').addEventListener('change', (e) => {
      state.activeUserId = e.target.value;
      saveState();
      renderAll();
      toast(`Perfil alterado para ${getUser().name} (${getUser().role})`);
    });

    $('#sprint-selector').addEventListener('change', (e) => {
      state.activeSprintId = e.target.value;
      saveState();
      renderAll();
    });

    $('#btn-sound-toggle').addEventListener('click', (e) => {
      const on = SoundFX.toggle();
      e.target.textContent = on ? '🔊' : '🔇';
      toast(on ? 'Sons ativados' : 'Sons silenciados');
    });

    $('#filter-assignee').addEventListener('change', renderBoard);
    $('#filter-risk').addEventListener('change', renderBoard);
    $('#timesheet-date').addEventListener('change', renderTimesheet);      $$('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => $(`#${btn.dataset.close}`).classList.add('hidden'));
    });

    $('#btn-new-card-top').addEventListener('click', () => openCardModal());
    $('#card-sp').addEventListener('change', (e) => {
      const sp = parseFloat(e.target.value);
      if (sp > 0) $('#card-planned').value = sp * 2;
    });

    $('#form-card').addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = $('#card-edit-id').value;
      const data = {
        storyId: $('#card-story-id').value.trim(),
        dmd: $('#card-dmd').value.trim(),
        title: $('#card-title').value.trim(),
        assigneeId: $('#card-assignee').value,
        sp: parseFloat($('#card-sp').value) || 0,
        planned: parseFloat($('#card-planned').value) || 1,
        sei: $('#card-sei').value.trim(),
        gmud: $('#card-gmud').value.trim()
      };

      if (editId) {
        const card = state.cards.find(c => c.id === editId);
        Object.assign(card, data);
        toast('Demanda atualizada!', 'success');
      } else {
        const newCard = {
          id: 'c_' + Date.now(),
          sprintId: state.activeSprintId,
          ...data,
          executed: 0,
          status: 'afazer',
          createdAt: Date.now(),
          alertedLevels: [],
          blockType: '',
          blockReason: '',
          prevStatus: ''
        };
        state.cards.push(newCard);
        const owner = getUser(data.assigneeId);
        notify('Nova Demanda Atribuída', `${newCard.storyId} — ${newCard.title} atribuída para ${owner.name} (${newCard.planned}h).`);
        toast('Demanda criada no Capacity e no Board!', 'success');
      }
      SoundFX.chime();
      saveState();
      $('#modal-card').classList.add('hidden');
      renderAll();
    });

    $('#form-gate').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!pendingTransition) return;
      const { card, targetCol } = pendingTransition;
      if (targetCol === 'em_implantacao') {
        card.gmud = $('#gate-gmud-input').value.trim();
      } else if (targetCol === 'bloqueado') {
        card.prevStatus = card.status;
        card.blockType = $('#gate-block-type').value;
        card.blockReason = $('#gate-block-reason').value.trim();
      } else if (targetCol === 'cancelado') {
        card.blockReason = $('#gate-cancel-reason').value.trim();
      }
      completeMove(card, targetCol);
      $('#modal-gate').classList.add('hidden');
      pendingTransition = null;
    });

    $('#btn-create-sprint').addEventListener('click', () => {
      const num = state.sprints.length + 15;
      const name = prompt('Nome da nova Sprint:', `Sprint ${num}`);
      if (!name) return;
      const id = 'sp_' + Date.now();
      state.sprints.push({
        id, name, startDate: '2026-11-02', endDate: '2026-11-13',
        workDays: 10, status: 'rascunho', bh: {}
      });
      state.activeSprintId = id;
      saveState();
      SoundFX.chime();
      renderAll();
      toast(`${name} criada em modo Rascunho!`, 'success');
    });

    $('#btn-toggle-sprint-lock').addEventListener('click', () => {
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
