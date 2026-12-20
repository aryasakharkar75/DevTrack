import { useEffect, useState, useCallback, useMemo } from 'react';
import './index.css';

const API_BASE = '/api/issues';

async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = data.details?.length
      ? `${data.message}: ${data.details.join(', ')}`
      : data.message || 'Request failed';
    throw new Error(msg);
  }
  return data;
}

const COLUMNS = [
  { key: 'todo', title: 'Todo' },
  { key: 'in-progress', title: 'In Progress' },
  { key: 'done', title: 'Done' },
];

const NEXT_STATUS = {
  todo: { label: 'Start', value: 'in-progress' },
  'in-progress': { label: 'Complete', value: 'done' },
  done: { label: 'Reopen', value: 'todo' },
};

export default function App() {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState({ todo: 0, 'in-progress': 0, done: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('all');
  const [tag, setTag] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [issuePriority, setIssuePriority] = useState('medium');
  const [assignee, setAssignee] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (priority !== 'all') qs.set('priority', priority);
      if (tag !== 'all') qs.set('tag', tag);
      if (search.trim()) qs.set('search', search.trim());
      const query = qs.toString();

      const [issuesRes, statsRes] = await Promise.all([
        apiRequest(query ? `${API_BASE}?${query}` : API_BASE),
        apiRequest(`${API_BASE}/stats`),
      ]);
      setIssues(issuesRes.data || []);
      setStats(statsRes.data || { todo: 0, 'in-progress': 0, done: 0, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load issues. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [search, priority, tag]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const availableTags = useMemo(() => {
    const set = new Set();
    issues.forEach((i) => (i.tags || []).forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [issues]);

  function openNewModal() {
    setEditing(null);
    setTitle('');
    setDescription('');
    setStatus('todo');
    setIssuePriority('medium');
    setAssignee('');
    setTagsInput('');
    setFormError('');
    setModalOpen(true);
  }

  function openEditModal(issue) {
    setEditing(issue);
    setTitle(issue.title || '');
    setDescription(issue.description || '');
    setStatus(issue.status || 'todo');
    setIssuePriority(issue.priority || 'medium');
    setAssignee(issue.assignee === 'Unassigned' ? '' : issue.assignee || '');
    setTagsInput((issue.tags || []).join(', '));
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (title.trim().length < 3) {
      setFormError('Title must be at least 3 characters.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        priority: issuePriority,
        assignee: assignee.trim() || 'Unassigned',
        tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
      };
      if (editing?._id) {
        await apiRequest(`${API_BASE}/${editing._id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest(API_BASE, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    try {
      await apiRequest(`${API_BASE}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`${API_BASE}/${id}`, { method: 'DELETE' });
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message);
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!commentAuthor.trim() || !commentText.trim() || !editing?._id) return;
    try {
      const res = await apiRequest(`${API_BASE}/${editing._id}/comments`, {
        method: 'POST',
        body: JSON.stringify({
          author: commentAuthor.trim(),
          text: commentText.trim(),
        }),
      });
      setEditing(res.data);
      setCommentText('');
      await loadData();
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-brand">
          <span className="logo-badge">DT</span>
          <div>
            <h1>DevTrack</h1>
            <p className="subtitle">Lightweight Issue &amp; Sprint Tracker</p>
          </div>
        </div>

        <div className="header-actions">
          <div className="stats-pills">
            <span className="stat-pill">Todo: {stats.todo ?? 0}</span>
            <span className="stat-pill">In Progress: {stats['in-progress'] ?? 0}</span>
            <span className="stat-pill">Done: {stats.done ?? 0}</span>
          </div>
          <button className="btn btn-primary" onClick={openNewModal}>
            + New Issue
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="filter-bar">
          <input
            type="search"
            className="input search-input"
            placeholder="Search by title, description, or assignee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select" value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select className="select" value={tag} onChange={(e) => setTag(e.target.value)}>
            <option value="all">All Tags</option>
            {availableTags.map((t) => (
              <option key={t} value={t}>#{t}</option>
            ))}
          </select>
        </section>

        {error && (
          <div className="alert-error">
            <span>{error}</span>
            <button className="btn btn-small" onClick={loadData}>Retry</button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">Loading issues...</div>
        ) : (
          <section className="board">
            {COLUMNS.map((col) => {
              const colIssues = issues.filter((i) => i.status === col.key);
              return (
                <div key={col.key} className="board-column">
                  <div className="column-header">
                    <h2>{col.title}</h2>
                    <span className="column-count">{colIssues.length}</span>
                  </div>
                  <div className="column-body">
                    {colIssues.length === 0 ? (
                      <p className="empty-col">No issues here</p>
                    ) : (
                      colIssues.map((issue) => {
                        const next = NEXT_STATUS[issue.status];
                        return (
                          <article
                            key={issue._id}
                            className="issue-card"
                            onClick={() => openEditModal(issue)}
                          >
                            <div className="issue-card-top">
                              <span className={`priority-badge priority-${issue.priority}`}>
                                {issue.priority}
                              </span>
                              <span className="assignee-text">{issue.assignee || 'Unassigned'}</span>
                            </div>
                            <h3 className="issue-title">{issue.title}</h3>
                            {issue.description && (
                              <p className="issue-desc">
                                {issue.description.length > 90
                                  ? `${issue.description.slice(0, 90)}...`
                                  : issue.description}
                              </p>
                            )}
                            {issue.tags?.length > 0 && (
                              <div className="tag-list">
                                {issue.tags.map((t) => (
                                  <span key={t} className="tag-chip">#{t}</span>
                                ))}
                              </div>
                            )}
                            <div className="issue-card-footer">
                              <span className="comment-count">
                                {issue.comments?.length || 0} comment{issue.comments?.length === 1 ? '' : 's'}
                              </span>
                              <button
                                type="button"
                                className="btn btn-small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(issue._id, next.value);
                                }}
                              >
                                {next.label}
                              </button>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing?._id ? 'Edit Issue' : 'Create New Issue'}</h2>
              <button className="btn-icon" onClick={() => setModalOpen(false)}>✕</button>
            </div>

            {formError && <div className="alert-error">{formError}</div>}

            <form onSubmit={handleSave} className="modal-form">
              <label>
                Title *
                <input
                  type="text"
                  className="input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Fix login redirect loop"
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  className="textarea"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Steps to reproduce or notes..."
                />
              </label>
              <div className="form-row">
                <label>
                  Status
                  <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="todo">Todo</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </label>
                <label>
                  Priority
                  <select className="select" value={issuePriority} onChange={(e) => setIssuePriority(e.target.value)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </label>
              </div>
              <div className="form-row">
                <label>
                  Assignee
                  <input
                    type="text"
                    className="input"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    placeholder="e.g., Arya"
                  />
                </label>
                <label>
                  Tags (comma-separated)
                  <input
                    type="text"
                    className="input"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="e.g., bug, api, ui"
                  />
                </label>
              </div>
              <div className="modal-actions">
                {editing?._id && (
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(editing._id)}>
                    Delete
                  </button>
                )}
                <div className="modal-actions-right">
                  <button type="button" className="btn" onClick={() => setModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editing?._id ? 'Save Changes' : 'Create Issue'}
                  </button>
                </div>
              </div>
            </form>

            {editing?._id && (
              <section className="comments-section">
                <h3>Comments ({editing.comments?.length || 0})</h3>
                <div className="comments-list">
                  {editing.comments?.length ? (
                    editing.comments.map((c) => (
                      <div key={c._id} className="comment-item">
                        <strong>{c.author}</strong>
                        <p>{c.text}</p>
                      </div>
                    ))
                  ) : (
                    <p className="muted-text">No comments yet.</p>
                  )}
                </div>
                <form onSubmit={handleAddComment} className="comment-form">
                  <input
                    type="text"
                    className="input"
                    placeholder="Your name"
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn btn-small">Post</button>
                </form>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
