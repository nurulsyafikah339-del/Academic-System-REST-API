(function (window) {
  const TOKEN_KEY = 'academic_jwt_token';
  const USER_KEY = 'academic_user';

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function getUser() {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function setSession(accessToken, user) {
    if (accessToken) {
      localStorage.setItem(TOKEN_KEY, accessToken);
    }
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  async function request(path, options = {}) {
    const headers = Object.assign(
      { Accept: 'application/json' },
      options.headers || {},
    );

    if (options.body !== undefined && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const token = getToken();
    if (token && options.auth !== false) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(path, {
      method: options.method || 'GET',
      headers,
      body:
        options.body !== undefined && typeof options.body !== 'string'
          ? JSON.stringify(options.body)
          : options.body,
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 401 && options.redirectOn401 !== false) {
      clearSession();
      window.location.href = '/login';
      throw new Error(data.message || 'Sesi berakhir. Silakan login kembali.');
    }

    if (!res.ok) {
      const msg = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message || `Request gagal (${res.status})`;
      throw new Error(msg);
    }

    return data;
  }

  async function logout() {
    try {
      if (getToken()) {
        await request('/api/logout', {
          method: 'POST',
          redirectOn401: false,
        });
      }
    } catch {
    } finally {
      clearSession();
      window.location.href = '/login';
    }
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '-';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.AcademicAPI = {
    getToken,
    getUser,
    setSession,
    clearSession,
    request,
    logout,
    escapeHtml,
  };
})(window);
