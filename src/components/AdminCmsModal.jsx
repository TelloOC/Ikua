import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  isAdminLoggedIn,
  loginAdmin,
  logoutAdmin,
  useCmsContent,
  useCmsMessages,
  saveCmsContent,
  resetCmsContent,
  markMessageReplied,
  deleteContactMessage
} from '../utils/cmsStore';
import { sounds } from '../utils/soundEngine';

const TAB_LABELS = {
  resumen: 'Resumen General',
  mensajes: 'Bandeja de Mensajes',
  cuentos: 'Gestión de Cuentos',
  vocabulario: 'Gestión de Vocabulario',
  cultura: 'Gestión de Cultura'
};

export default function AdminCmsModal({ isOpen, onClose }) {
  const [loggedIn, setLoggedIn] = useState(isAdminLoggedIn);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('mensajes'); // 'resumen' | 'mensajes' | 'cuentos' | 'vocabulario' | 'cultura'
  const [tableFilter, setTableFilter] = useState('');
  const content = useCmsContent();
  const messages = useCmsMessages();

  // Estado de respuesta a mensajes
  const [replyingMsg, setReplyingMsg] = useState(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  // Estado edición/creación de Cuentos
  const [storyForm, setStoryForm] = useState(null);
  const [editingStoryIdx, setEditingStoryIdx] = useState(null);

  // Estado edición/creación de Vocabulario
  const [vocabGroup, setVocabGroup] = useState('nature');
  const [vocabForm, setVocabForm] = useState(null);
  const [editingVocabIdx, setEditingVocabIdx] = useState(null);

  // Estado edición/creación de Cultura
  const [cultureForm, setCultureForm] = useState(null);
  const [editingCultureIdx, setEditingCultureIdx] = useState(null);

  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  if (!isOpen || typeof document === 'undefined') return null;

  const unreadCount = messages.filter((m) => m.status === 'nuevo').length;
  const totalVocabCount =
    content.numbers.length +
    content.alphabet.length +
    content.animals.length +
    content.nature.length;

  const q = tableFilter.trim().toLowerCase();

  const switchTab = (tab) => {
    setActiveTab(tab);
    setTableFilter('');
    setReplyingMsg(null);
    setStoryForm(null);
    setVocabForm(null);
    setCultureForm(null);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (loginAdmin(username, password)) {
      sounds.playSuccess();
      setLoggedIn(true);
      setLoginError('');
      setUsername('');
      setPassword('');
    } else {
      sounds.playGentleOops();
      setLoginError('Usuario o contraseña incorrectos.');
    }
  };

  const handleLogout = () => {
    sounds.playWoodClick();
    logoutAdmin();
    setLoggedIn(false);
  };

  // ── Mensajes: Responder por correo ──
  const openReplyBox = (msg) => {
    setReplyingMsg(msg);
    setReplySubject(`Re: Mensaje en Ikua — Respuesta para ${msg.name}`);
    setReplyBody(`Hola ${msg.name},\n\nGracias por escribirnos a Ikua:\n"${msg.message}"\n\nNuestra respuesta:\n`);
  };

  const handleSendEmailReply = (e) => {
    e.preventDefault();
    if (!replyingMsg || !replyBody.trim()) return;
    const mailtoUrl = `mailto:${encodeURIComponent(replyingMsg.email)}?subject=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(replyBody)}`;
    window.open(mailtoUrl, '_blank', 'noopener,noreferrer');
    markMessageReplied(replyingMsg.id, replyBody);
    sounds.playSuccess();
    showToast(`Respuesta preparada por correo para ${replyingMsg.email}`);
    setReplyingMsg(null);
    setReplyBody('');
  };

  const handleCopyEmail = async (msg) => {
    try {
      await navigator.clipboard.writeText(msg.email);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  // ── Cuentos CRUD ──
  const openNewStory = () => {
    setEditingStoryIdx(null);
    setStoryForm({
      id: `story-${Date.now()}`,
      title: '',
      kokamaTitle: '',
      badge: 'Relato Kokama',
      river: 'Loreto, Perú',
      image: '/images/stories/yacumama.jpg',
      summary: '',
      kokamaExcerpt: '',
      spanishExcerpt: '',
      fullStoryKokama: '',
      fullStorySpanish: '',
      moral: ''
    });
  };

  const openEditStory = (story, idx) => {
    setEditingStoryIdx(idx);
    setStoryForm({ ...story });
  };

  const saveStoryForm = (e) => {
    e.preventDefault();
    if (!storyForm.title.trim()) return;
    const nextStories = [...content.stories];
    if (editingStoryIdx !== null) {
      nextStories[editingStoryIdx] = storyForm;
    } else {
      nextStories.push(storyForm);
    }
    saveCmsContent({ ...content, stories: nextStories });
    sounds.playSuccess();
    setStoryForm(null);
    setEditingStoryIdx(null);
    showToast('Cuento guardado y publicado en la biblioteca.');
  };

  const deleteStory = (idx) => {
    const nextStories = content.stories.filter((_, i) => i !== idx);
    saveCmsContent({ ...content, stories: nextStories });
    sounds.playWoodClick();
    showToast('Cuento eliminado de la tabla.');
  };

  // ── Vocabulario CRUD ──
  const openNewVocab = () => {
    setEditingVocabIdx(null);
    if (vocabGroup === 'numbers') {
      setVocabForm({ number: content.numbers.length + 1, kokama: '', phonetic: '', spanish: '', usage: '', note: '' });
    } else if (vocabGroup === 'alphabet') {
      setVocabForm({ letter: 'Nuevo', kokama: '', meaning: '', phonetic: '', category: 'Vocabulario', example: '' });
    } else if (vocabGroup === 'animals') {
      setVocabForm({
        id: `animal-${Date.now()}`,
        kokama: '',
        phonetic: '',
        spanish: '',
        scientific: '',
        category: 'Fauna amazónica',
        image: '/images/animals/arara.jpg',
        description: '',
        lore: '',
        curiosity: ''
      });
    } else {
      setVocabForm({ kokama: '', phonetic: '', spanish: '', category: 'Naturaleza', desc: '' });
    }
  };

  const openEditVocab = (item, idx) => {
    setEditingVocabIdx(idx);
    setVocabForm({ ...item });
  };

  const saveVocabForm = (e) => {
    e.preventDefault();
    if (!vocabForm.kokama.trim()) return;
    const list = [...content[vocabGroup]];
    if (editingVocabIdx !== null) {
      list[editingVocabIdx] = vocabForm;
    } else {
      list.push(vocabForm);
    }
    saveCmsContent({ ...content, [vocabGroup]: list });
    sounds.playSuccess();
    setVocabForm(null);
    setEditingVocabIdx(null);
    showToast('Registro de vocabulario actualizado.');
  };

  const deleteVocab = (idx) => {
    const list = content[vocabGroup].filter((_, i) => i !== idx);
    saveCmsContent({ ...content, [vocabGroup]: list });
    sounds.playWoodClick();
    showToast('Registro eliminado.');
  };

  // ── Cultura CRUD ──
  const openNewCulture = () => {
    setEditingCultureIdx(null);
    setCultureForm({
      id: `culture-${Date.now()}`,
      title: '',
      tag: 'Identidad Kokama',
      icon: '🌿',
      image: '/images/culture/cosmovision.jpg',
      content: '',
      highlightsText: ''
    });
  };

  const openEditCulture = (item, idx) => {
    setEditingCultureIdx(idx);
    setCultureForm({
      ...item,
      highlightsText: (item.highlights || []).join('\n')
    });
  };

  const saveCultureForm = (e) => {
    e.preventDefault();
    if (!cultureForm.title.trim()) return;
    const formatted = {
      id: cultureForm.id,
      title: cultureForm.title,
      tag: cultureForm.tag,
      icon: cultureForm.icon || '🌿',
      image: cultureForm.image || '/images/culture/cosmovision.jpg',
      content: cultureForm.content,
      highlights: (cultureForm.highlightsText || '')
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
    };
    const nextCulture = [...content.culture];
    if (editingCultureIdx !== null) {
      nextCulture[editingCultureIdx] = formatted;
    } else {
      nextCulture.push(formatted);
    }
    saveCmsContent({ ...content, culture: nextCulture });
    sounds.playSuccess();
    setCultureForm(null);
    setEditingCultureIdx(null);
    showToast('Elemento cultural guardado.');
  };

  const deleteCulture = (idx) => {
    const nextCulture = content.culture.filter((_, i) => i !== idx);
    saveCmsContent({ ...content, culture: nextCulture });
    sounds.playWoodClick();
    showToast('Elemento cultural eliminado.');
  };

  const handleResetAll = () => {
    if (window.confirm('¿Restaurar cuentos, vocabulario y cultura a los valores originales?')) {
      resetCmsContent();
      sounds.playWoodClick();
      showToast('Base de contenidos restaurada.');
    }
  };

  const filteredMessages = messages.filter(
    (m) =>
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
  );

  const filteredStories = content.stories
    .map((story, idx) => ({ story, idx }))
    .filter(
      ({ story }) =>
        !q ||
        story.title.toLowerCase().includes(q) ||
        (story.kokamaTitle || '').toLowerCase().includes(q) ||
        (story.river || '').toLowerCase().includes(q)
    );

  const filteredVocab = content[vocabGroup]
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      if (!q) return true;
      const sp = item.spanish || item.meaning || '';
      const cat = item.category || item.note || '';
      return (
        item.kokama.toLowerCase().includes(q) ||
        sp.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });

  const filteredCulture = content.culture
    .map((item, idx) => ({ item, idx }))
    .filter(
      ({ item }) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.tag || '').toLowerCase().includes(q) ||
        (item.content || '').toLowerCase().includes(q)
    );

  return createPortal(
    <div className="cms-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="cms-intranet-shell" onClick={(e) => e.stopPropagation()}>
        {!loggedIn ? (
          /* ── LOGIN DE INTRANET ADMIN ── */
          <div className="cms-login-screen">
            <div className="cms-login-topbar">
              <span className="cms-intranet-pill">🔐 Ikua Intranet · Portal CMS</span>
              <button type="button" className="cms-close-x" onClick={onClose} aria-label="Cerrar">
                ✕
              </button>
            </div>
            <div className="cms-login-wrap">
              <form className="cms-login-card" onSubmit={handleLoginSubmit}>
                <div className="cms-login-icon">🛡️</div>
                <h4>Acceso Administrativo</h4>
                <p className="cms-login-hint">
                  Ingresa con tu cuenta de administrador para gestionar contenidos y mensajes.
                </p>

                <div className="cms-field">
                  <label>Usuario</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    required
                    autoFocus
                  />
                </div>

                <div className="cms-field">
                  <label>Contraseña</label>
                  <div className="cms-pass-row">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      className="cms-pass-toggle"
                      onClick={() => setShowPass((p) => !p)}
                    >
                      {showPass ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                {loginError && <div className="cms-login-error">{loginError}</div>}

                <button type="submit" className="cms-btn-primary">
                  Entrar a la Intranet
                </button>

                <div className="cms-demo-creds">
                  Credenciales: <code>admin</code> / <code>ikua2026</code>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* ── INTERFAZ INTRANET CON SIDEBAR + TABLAS ── */
          <div className="cms-intranet-layout">
            {/* Sidebar izquierdo de Intranet */}
            <aside className="cms-sidebar">
              <div className="cms-sidebar-brand">
                <span className="cms-sidebar-logo">🌿</span>
                <div>
                  <strong>IKUA INTRANET</strong>
                  <span>CMS Administrativo</span>
                </div>
              </div>

              <div className="cms-admin-profile">
                <span className="status-dot-online"></span>
                <div>
                  <strong>Administrador</strong>
                  <span>Sesión activa</span>
                </div>
              </div>

              <nav className="cms-sidebar-nav">
                <button
                  type="button"
                  className={`cms-nav-item ${activeTab === 'resumen' ? 'active' : ''}`}
                  onClick={() => switchTab('resumen')}
                >
                  <span>📊</span> Resumen
                </button>
                <button
                  type="button"
                  className={`cms-nav-item ${activeTab === 'mensajes' ? 'active' : ''}`}
                  onClick={() => switchTab('mensajes')}
                >
                  <span>📬</span> Mensajes
                  {unreadCount > 0 && <span className="cms-badge-count">{unreadCount}</span>}
                </button>
                <button
                  type="button"
                  className={`cms-nav-item ${activeTab === 'cuentos' ? 'active' : ''}`}
                  onClick={() => switchTab('cuentos')}
                >
                  <span>📚</span> Cuentos
                  <span className="cms-nav-count">{content.stories.length}</span>
                </button>
                <button
                  type="button"
                  className={`cms-nav-item ${activeTab === 'vocabulario' ? 'active' : ''}`}
                  onClick={() => switchTab('vocabulario')}
                >
                  <span>🌿</span> Vocabulario
                  <span className="cms-nav-count">{totalVocabCount}</span>
                </button>
                <button
                  type="button"
                  className={`cms-nav-item ${activeTab === 'cultura' ? 'active' : ''}`}
                  onClick={() => switchTab('cultura')}
                >
                  <span>🛶</span> Cultura
                  <span className="cms-nav-count">{content.culture.length}</span>
                </button>
              </nav>

              <div className="cms-sidebar-footer">
                <button type="button" className="cms-btn-ghost full" onClick={handleResetAll}>
                  ↺ Restaurar datos
                </button>
                <button type="button" className="cms-btn-ghost full danger" onClick={handleLogout}>
                  🚪 Cerrar sesión
                </button>
              </div>
            </aside>

            {/* Área principal de Intranet */}
            <div className="cms-main-pane">
              {/* Topbar Intranet */}
              <header className="cms-topbar">
                <div className="cms-breadcrumb">
                  <span>Intranet</span>
                  <span>/</span>
                  <strong>{TAB_LABELS[activeTab]}</strong>
                </div>

                <div className="cms-topbar-right">
                  {activeTab !== 'resumen' && (
                    <input
                      type="search"
                      className="cms-table-search"
                      placeholder="🔍 Filtrar tabla..."
                      value={tableFilter}
                      onChange={(e) => setTableFilter(e.target.value)}
                    />
                  )}
                  <button type="button" className="cms-close-x" onClick={onClose} title="Volver al sitio">
                    ✕
                  </button>
                </div>
              </header>

              {toast && <div className="cms-toast">{toast}</div>}

              <div className="cms-workspace">
                {/* ── RESUMEN INTRANET ── */}
                {activeTab === 'resumen' && (
                  <div className="cms-kpi-grid">
                    <div className="cms-kpi-card" onClick={() => switchTab('mensajes')}>
                      <span className="kpi-icon">📬</span>
                      <div>
                        <strong>{messages.length}</strong>
                        <span>Mensajes recibidos ({unreadCount} nuevos)</span>
                      </div>
                    </div>
                    <div className="cms-kpi-card" onClick={() => switchTab('cuentos')}>
                      <span className="kpi-icon">📚</span>
                      <div>
                        <strong>{content.stories.length}</strong>
                        <span>Cuentos Kokama publicados</span>
                      </div>
                    </div>
                    <div className="cms-kpi-card" onClick={() => switchTab('vocabulario')}>
                      <span className="kpi-icon">🌿</span>
                      <div>
                        <strong>{totalVocabCount}</strong>
                        <span>Términos en módulos didácticos</span>
                      </div>
                    </div>
                    <div className="cms-kpi-card" onClick={() => switchTab('cultura')}>
                      <span className="kpi-icon">🛶</span>
                      <div>
                        <strong>{content.culture.length}</strong>
                        <span>Tarjetas de Cultura e Historia</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── TABLA 1: MENSAJES DEL FORMULARIO ── */}
                {activeTab === 'mensajes' && (
                  <div className="cms-section">
                    <div className="cms-section-head">
                      <h4>Mensajes del Formulario de Contacto ({filteredMessages.length})</h4>
                    </div>

                    {replyingMsg && (
                      <form className="cms-reply-box" onSubmit={handleSendEmailReply}>
                        <div className="cms-reply-header">
                          <strong>✉️ Responder por correo a {replyingMsg.name} ({replyingMsg.email})</strong>
                          <button type="button" className="cms-btn-ghost" onClick={() => setReplyingMsg(null)}>
                            ✕
                          </button>
                        </div>
                        <input
                          type="text"
                          value={replySubject}
                          onChange={(e) => setReplySubject(e.target.value)}
                          placeholder="Asunto del correo"
                          required
                        />
                        <textarea
                          rows="4"
                          value={replyBody}
                          onChange={(e) => setReplyBody(e.target.value)}
                          placeholder="Escribe tu respuesta..."
                          required
                        />
                        <div className="cms-reply-actions">
                          <button type="submit" className="cms-btn-primary">
                            ✉️ Abrir Correo y Marcar Respondido
                          </button>
                          <button type="button" className="cms-btn-ghost" onClick={() => setReplyingMsg(null)}>
                            Cancelar
                          </button>
                        </div>
                      </form>
                    )}

                    {filteredMessages.length === 0 ? (
                      <div className="cms-empty-box">
                        <span>📭</span>
                        <p>No hay mensajes registrados en la bandeja.</p>
                      </div>
                    ) : (
                      <div className="cms-table-wrap">
                        <table className="cms-table">
                          <thead>
                            <tr>
                              <th>Estado</th>
                              <th>Remitente</th>
                              <th>Correo</th>
                              <th>Mensaje</th>
                              <th>Fecha</th>
                              <th>Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredMessages.map((msg) => (
                              <tr key={msg.id}>
                                <td>
                                  <span className={`cms-status-pill ${msg.status}`}>
                                    {msg.status === 'respondido' ? '✓ Respondido' : '● Nuevo'}
                                  </span>
                                </td>
                                <td><strong>{msg.name}</strong></td>
                                <td className="cms-td-email">{msg.email}</td>
                                <td className="cms-td-wrap">
                                  <div>{msg.message}</div>
                                  {msg.replyText && (
                                    <small className="cms-inline-reply">
                                      <strong>Respondido:</strong> {msg.replyText.slice(0, 70)}...
                                    </small>
                                  )}
                                </td>
                                <td className="cms-td-nowrap">
                                  {new Date(msg.createdAt).toLocaleDateString('es-PE')}
                                </td>
                                <td>
                                  <div className="cms-table-actions">
                                    <button
                                      type="button"
                                      className="cms-btn-sm primary"
                                      onClick={() => openReplyBox(msg)}
                                    >
                                      ✉️ Responder
                                    </button>
                                    <button
                                      type="button"
                                      className="cms-btn-sm"
                                      onClick={() => handleCopyEmail(msg)}
                                      title="Copiar correo"
                                    >
                                      {copiedId === msg.id ? '✓' : '📋'}
                                    </button>
                                    <button
                                      type="button"
                                      className="cms-btn-sm danger"
                                      onClick={() => deleteContactMessage(msg.id)}
                                      title="Eliminar"
                                    >
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* ── TABLA 2: CUENTOS KOKAMA ── */}
                {activeTab === 'cuentos' && (
                  <div className="cms-section">
                    <div className="cms-section-head">
                      <h4>Tabla de Cuentos Publicados ({filteredStories.length})</h4>
                      {!storyForm && (
                        <button type="button" className="cms-btn-primary sm" onClick={openNewStory}>
                          + Nuevo Cuento
                        </button>
                      )}
                    </div>

                    {storyForm ? (
                      <form className="cms-edit-form" onSubmit={saveStoryForm}>
                        <div className="cms-form-grid">
                          <div className="cms-field">
                            <label>Título en Español *</label>
                            <input
                              type="text"
                              value={storyForm.title}
                              onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
                              required
                            />
                          </div>
                          <div className="cms-field">
                            <label>Título en Kokama</label>
                            <input
                              type="text"
                              value={storyForm.kokamaTitle}
                              onChange={(e) => setStoryForm({ ...storyForm, kokamaTitle: e.target.value })}
                            />
                          </div>
                          <div className="cms-field">
                            <label>Etiqueta / Insignia</label>
                            <input
                              type="text"
                              value={storyForm.badge}
                              onChange={(e) => setStoryForm({ ...storyForm, badge: e.target.value })}
                            />
                          </div>
                          <div className="cms-field">
                            <label>Río / Región</label>
                            <input
                              type="text"
                              value={storyForm.river}
                              onChange={(e) => setStoryForm({ ...storyForm, river: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="cms-field">
                          <label>Resumen</label>
                          <textarea
                            rows="2"
                            value={storyForm.summary}
                            onChange={(e) => setStoryForm({ ...storyForm, summary: e.target.value })}
                          />
                        </div>
                        <div className="cms-field">
                          <label>Texto en Lengua Kokama</label>
                          <textarea
                            rows="4"
                            value={storyForm.fullStoryKokama}
                            onChange={(e) => setStoryForm({ ...storyForm, fullStoryKokama: e.target.value })}
                          />
                        </div>
                        <div className="cms-field">
                          <label>Traducción en Español</label>
                          <textarea
                            rows="4"
                            value={storyForm.fullStorySpanish}
                            onChange={(e) => setStoryForm({ ...storyForm, fullStorySpanish: e.target.value })}
                          />
                        </div>
                        <div className="cms-field">
                          <label>Enseñanza de los abuelos</label>
                          <input
                            type="text"
                            value={storyForm.moral}
                            onChange={(e) => setStoryForm({ ...storyForm, moral: e.target.value })}
                          />
                        </div>
                        <div className="cms-reply-actions">
                          <button type="submit" className="cms-btn-primary">💾 Guardar Cuento</button>
                          <button type="button" className="cms-btn-ghost" onClick={() => setStoryForm(null)}>Cancelar</button>
                        </div>
                      </form>
                    ) : (
                      <div className="cms-table-wrap">
                        <table className="cms-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Título (Español)</th>
                              <th>Título Kokama</th>
                              <th>Insignia</th>
                              <th>Río / Región</th>
                              <th>Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredStories.map(({ story, idx }) => (
                              <tr key={story.id || idx}>
                                <td>{idx + 1}</td>
                                <td><strong>{story.title}</strong></td>
                                <td><em>{story.kokamaTitle}</em></td>
                                <td><span className="cms-table-tag">{story.badge}</span></td>
                                <td>{story.river}</td>
                                <td>
                                  <div className="cms-table-actions">
                                    <button type="button" className="cms-btn-sm" onClick={() => openEditStory(story, idx)}>
                                      ✏️ Editar
                                    </button>
                                    <button type="button" className="cms-btn-sm danger" onClick={() => deleteStory(idx)}>
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* ── TABLA 3: VOCABULARIO (MÓDULOS) ── */}
                {activeTab === 'vocabulario' && (
                  <div className="cms-section">
                    <div className="cms-section-head">
                      <div className="cms-subtabs">
                        {[
                          { id: 'numbers', label: `🔢 Números (${content.numbers.length})` },
                          { id: 'alphabet', label: `🔤 Alfabeto (${content.alphabet.length})` },
                          { id: 'animals', label: `🐆 Animales (${content.animals.length})` },
                          { id: 'nature', label: `🌿 Naturaleza (${content.nature.length})` }
                        ].map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            className={`cms-subtab-btn ${vocabGroup === g.id ? 'active' : ''}`}
                            onClick={() => { setVocabGroup(g.id); setVocabForm(null); }}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                      {!vocabForm && (
                        <button type="button" className="cms-btn-primary sm" onClick={openNewVocab}>
                          + Nuevo Término
                        </button>
                      )}
                    </div>

                    {vocabForm ? (
                      <form className="cms-edit-form" onSubmit={saveVocabForm}>
                        <div className="cms-form-grid">
                          <div className="cms-field">
                            <label>Palabra en Kokama *</label>
                            <input
                              type="text"
                              value={vocabForm.kokama}
                              onChange={(e) => setVocabForm({ ...vocabForm, kokama: e.target.value })}
                              required
                            />
                          </div>
                          <div className="cms-field">
                            <label>Traducción al Español *</label>
                            <input
                              type="text"
                              value={vocabGroup === 'alphabet' ? vocabForm.meaning : vocabForm.spanish}
                              onChange={(e) =>
                                setVocabForm(
                                  vocabGroup === 'alphabet'
                                    ? { ...vocabForm, meaning: e.target.value }
                                    : { ...vocabForm, spanish: e.target.value }
                                )
                              }
                              required
                            />
                          </div>
                          <div className="cms-field">
                            <label>Fonética</label>
                            <input
                              type="text"
                              value={vocabForm.phonetic || ''}
                              onChange={(e) => setVocabForm({ ...vocabForm, phonetic: e.target.value })}
                              placeholder="[ejemplo]"
                            />
                          </div>
                          <div className="cms-field">
                            <label>Categoría</label>
                            <input
                              type="text"
                              value={vocabForm.category || vocabForm.note || ''}
                              onChange={(e) =>
                                setVocabForm(
                                  vocabGroup === 'numbers'
                                    ? { ...vocabForm, note: e.target.value }
                                    : { ...vocabForm, category: e.target.value }
                                )
                              }
                            />
                          </div>
                        </div>
                        <div className="cms-field">
                          <label>Descripción o Ejemplo de uso</label>
                          <textarea
                            rows="2"
                            value={vocabForm.desc || vocabForm.description || vocabForm.usage || vocabForm.example || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (vocabGroup === 'numbers') setVocabForm({ ...vocabForm, usage: val });
                              else if (vocabGroup === 'alphabet') setVocabForm({ ...vocabForm, example: val });
                              else if (vocabGroup === 'animals') setVocabForm({ ...vocabForm, description: val });
                              else setVocabForm({ ...vocabForm, desc: val });
                            }}
                          />
                        </div>
                        <div className="cms-reply-actions">
                          <button type="submit" className="cms-btn-primary">💾 Guardar Término</button>
                          <button type="button" className="cms-btn-ghost" onClick={() => setVocabForm(null)}>Cancelar</button>
                        </div>
                      </form>
                    ) : (
                      <div className="cms-table-wrap">
                        <table className="cms-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Kokama</th>
                              <th>Español</th>
                              <th>Fonética</th>
                              <th>Categoría</th>
                              <th>Uso / Descripción</th>
                              <th>Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredVocab.map(({ item, idx }) => (
                              <tr key={idx}>
                                <td>{idx + 1}</td>
                                <td><strong>{item.kokama}</strong></td>
                                <td>{item.spanish || item.meaning}</td>
                                <td><code>{item.phonetic}</code></td>
                                <td><span className="cms-table-tag">{item.category || item.letter || 'General'}</span></td>
                                <td className="cms-td-wrap">
                                  {(item.desc || item.description || item.usage || item.example || '').slice(0, 70)}
                                </td>
                                <td>
                                  <div className="cms-table-actions">
                                    <button type="button" className="cms-btn-sm" onClick={() => openEditVocab(item, idx)}>
                                      ✏️
                                    </button>
                                    <button type="button" className="cms-btn-sm danger" onClick={() => deleteVocab(idx)}>
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* ── TABLA 4: CULTURA E HISTORIA ── */}
                {activeTab === 'cultura' && (
                  <div className="cms-section">
                    <div className="cms-section-head">
                      <h4>Tabla de Contenidos Culturales ({filteredCulture.length})</h4>
                      {!cultureForm && (
                        <button type="button" className="cms-btn-primary sm" onClick={openNewCulture}>
                          + Nueva Tarjeta Cultural
                        </button>
                      )}
                    </div>

                    {cultureForm ? (
                      <form className="cms-edit-form" onSubmit={saveCultureForm}>
                        <div className="cms-form-grid">
                          <div className="cms-field">
                            <label>Título *</label>
                            <input
                              type="text"
                              value={cultureForm.title}
                              onChange={(e) => setCultureForm({ ...cultureForm, title: e.target.value })}
                              required
                            />
                          </div>
                          <div className="cms-field">
                            <label>Etiqueta</label>
                            <input
                              type="text"
                              value={cultureForm.tag}
                              onChange={(e) => setCultureForm({ ...cultureForm, tag: e.target.value })}
                            />
                          </div>
                          <div className="cms-field">
                            <label>Icono (Emoji)</label>
                            <input
                              type="text"
                              value={cultureForm.icon}
                              onChange={(e) => setCultureForm({ ...cultureForm, icon: e.target.value })}
                            />
                          </div>
                          <div className="cms-field">
                            <label>Imagen (URL o ruta /images/...)</label>
                            <input
                              type="text"
                              value={cultureForm.image}
                              onChange={(e) => setCultureForm({ ...cultureForm, image: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="cms-field">
                          <label>Contenido principal</label>
                          <textarea
                            rows="3"
                            value={cultureForm.content}
                            onChange={(e) => setCultureForm({ ...cultureForm, content: e.target.value })}
                          />
                        </div>
                        <div className="cms-field">
                          <label>Puntos clave (uno por línea)</label>
                          <textarea
                            rows="3"
                            value={cultureForm.highlightsText}
                            onChange={(e) => setCultureForm({ ...cultureForm, highlightsText: e.target.value })}
                          />
                        </div>
                        <div className="cms-reply-actions">
                          <button type="submit" className="cms-btn-primary">💾 Guardar Cultura</button>
                          <button type="button" className="cms-btn-ghost" onClick={() => setCultureForm(null)}>Cancelar</button>
                        </div>
                      </form>
                    ) : (
                      <div className="cms-table-wrap">
                        <table className="cms-table">
                          <thead>
                            <tr>
                              <th>Icono</th>
                              <th>Título</th>
                              <th>Etiqueta</th>
                              <th>Contenido</th>
                              <th>Puntos</th>
                              <th>Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredCulture.map(({ item, idx }) => (
                              <tr key={item.id || idx}>
                                <td style={{ fontSize: '1.3rem', textAlign: 'center' }}>{item.icon}</td>
                                <td><strong>{item.title}</strong></td>
                                <td><span className="cms-table-tag">{item.tag}</span></td>
                                <td className="cms-td-wrap">{(item.content || '').slice(0, 85)}…</td>
                                <td className="cms-td-nowrap">{(item.highlights || []).length} ítems</td>
                                <td>
                                  <div className="cms-table-actions">
                                    <button type="button" className="cms-btn-sm" onClick={() => openEditCulture(item, idx)}>
                                      ✏️ Editar
                                    </button>
                                    <button type="button" className="cms-btn-sm danger" onClick={() => deleteCulture(idx)}>
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
