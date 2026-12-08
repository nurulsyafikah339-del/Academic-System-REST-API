(function (window) {
  function initCrudPage(config) {
    let state = {
      page: 1,
      limit: 10,
      q: '',
      prodi: '',
      items: [],
      editingId: null,
      deletingItem: null,
    };

    const searchInput = document.getElementById('search-input');
    const prodiFilter = document.getElementById('prodi-filter');
    const addBtn = document.getElementById('add-btn');
    const tbody = document.getElementById('table-body');
    const paginationInfo = document.getElementById('pagination-info');
    const prevBtn = document.getElementById('prev-page-btn');
    const nextBtn = document.getElementById('next-page-btn');
    const pageIndicator = document.getElementById('page-indicator');

    const formModal = document.getElementById('form-modal');
    const modalTitle = document.getElementById('modal-title');
    const crudForm = document.getElementById('crud-form');
    const modalError = document.getElementById('modal-error');
    const saveBtn = document.getElementById('save-btn');

    const deleteModal = document.getElementById('delete-modal');
    const deleteMessage = document.getElementById('delete-message');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

    let searchTimer = null;

    async function loadData() {
      tbody.innerHTML = `<tr><td colspan="${config.colCount}" style="text-align:center;color:#64748b;">Memuat data...</td></tr>`;
      try {
        const params = new URLSearchParams({
          page: String(state.page),
          limit: String(state.limit),
        });
        if (state.q) params.set('q', state.q);
        if (state.prodi) params.set('prodi', state.prodi);

        const res = await AcademicAPI.request(
          `${config.endpoint}?${params.toString()}`,
        );
        state.items = res.data || [];
        renderTable(res.data || [], res.meta || {});
      } catch (err) {
        DashboardShell.showAlert('page-alert', err.message, 'error');
        tbody.innerHTML = `<tr><td colspan="${config.colCount}" style="text-align:center;color:#b91c1c;">Gagal memuat data.</td></tr>`;
      }
    }

    function renderTable(items, meta) {
      const total = meta.total ?? items.length;
      const page = meta.page ?? 1;
      const limit = meta.limit ?? 10;
      const totalPages = meta.totalPages ?? 1;

      if (!items.length) {
        tbody.innerHTML = `<tr><td colspan="${config.colCount}" style="text-align:center;color:#64748b;">Tidak ada data ditemukan.</td></tr>`;
      } else {
        tbody.innerHTML = items
          .map((item, idx) => {
            const rowNum = (page - 1) * limit + idx + 1;
            return config.renderRow(item, rowNum);
          })
          .join('');
      }

      const start = total === 0 ? 0 : (page - 1) * limit + 1;
      const end = Math.min(page * limit, total);
      paginationInfo.textContent = `Menampilkan ${start}-${end} dari ${total} data`;
      pageIndicator.textContent = `Halaman ${page} / ${totalPages}`;
      prevBtn.disabled = page <= 1;
      nextBtn.disabled = page >= totalPages;
    }

    function openFormModal(item) {
      state.editingId = item ? item.id : null;
      modalTitle.textContent = item ? config.editTitle : config.addTitle;
      modalError.classList.add('hidden');
      modalError.textContent = '';
      crudForm.reset();
      if (item && config.fillForm) {
        config.fillForm(item);
      }
      formModal.classList.remove('hidden');
    }

    function closeFormModal() {
      formModal.classList.add('hidden');
      state.editingId = null;
    }

    function openDeleteModal(item) {
      state.deletingItem = item;
      deleteMessage.textContent = `Hapus data ${config.entityLabel} "${item.nama}"? Data akan dihapus menggunakan soft delete.`;
      deleteModal.classList.remove('hidden');
    }

    function closeDeleteModal() {
      deleteModal.classList.add('hidden');
      state.deletingItem = null;
    }

    tbody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-action="edit"]');
      const delBtn = e.target.closest('[data-action="delete"]');

      if (editBtn) {
        const id = Number(editBtn.dataset.id);
        const item = state.items.find((row) => row.id === id);
        if (item) openFormModal(item);
      } else if (delBtn) {
        const id = Number(delBtn.dataset.id);
        const item = state.items.find((row) => row.id === id);
        if (item) openDeleteModal(item);
      }
    });

    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.q = searchInput.value.trim();
        state.page = 1;
        loadData();
      }, 280);
    });

    prodiFilter.addEventListener('change', () => {
      state.prodi = prodiFilter.value;
      state.page = 1;
      loadData();
    });

    prevBtn.addEventListener('click', () => {
      if (state.page > 1) {
        state.page -= 1;
        loadData();
      }
    });

    nextBtn.addEventListener('click', () => {
      state.page += 1;
      loadData();
    });

    addBtn.addEventListener('click', () => openFormModal(null));

    document
      .querySelectorAll('[data-close-modal="form"]')
      .forEach((btn) => btn.addEventListener('click', closeFormModal));
    document
      .querySelectorAll('[data-close-modal="delete"]')
      .forEach((btn) => btn.addEventListener('click', closeDeleteModal));

    crudForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      modalError.classList.add('hidden');
      saveBtn.disabled = true;
      saveBtn.textContent = 'Menyimpan...';

      try {
        const payload = config.readForm();
        const isEdit = state.editingId !== null;
        const url = isEdit
          ? `${config.endpoint}/${state.editingId}`
          : config.endpoint;
        const method = isEdit ? 'PUT' : 'POST';

        const res = await AcademicAPI.request(url, {
          method,
          body: payload,
        });
        closeFormModal();
        DashboardShell.showAlert(
          'page-alert',
          res.message || 'Data berhasil disimpan',
          'success',
        );
        await loadData();
      } catch (err) {
        modalError.textContent = err.message;
        modalError.classList.remove('hidden');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Simpan';
      }
    });

    confirmDeleteBtn.addEventListener('click', async () => {
      if (!state.deletingItem) return;
      confirmDeleteBtn.disabled = true;
      confirmDeleteBtn.textContent = 'Menghapus...';

      try {
        const res = await AcademicAPI.request(
          `${config.endpoint}/${state.deletingItem.id}`,
          { method: 'DELETE' },
        );
        closeDeleteModal();
        DashboardShell.showAlert(
          'page-alert',
          res.message || 'Data berhasil dihapus',
          'success',
        );
        await loadData();
      } catch (err) {
        closeDeleteModal();
        DashboardShell.showAlert('page-alert', err.message, 'error');
      } finally {
        confirmDeleteBtn.disabled = false;
        confirmDeleteBtn.textContent = 'Ya, Hapus';
      }
    });

    loadData();
  }

  window.CrudPage = { init: initCrudPage };
})(window);
