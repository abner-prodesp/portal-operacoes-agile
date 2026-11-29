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
