async function api(method, url, body) {
  const opts = { method, headers: { 'Accept': 'application/json' } };
  if (body) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(url, opts);
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  return { status: res.status, data };
}

function setStatus(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

document.addEventListener('click', async (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (btn) {
    const id = btn.getAttribute('data-id');
    const action = btn.getAttribute('data-action');
    if (action === 'force-close') {
      const r = await api('POST', '/api/tickets/' + id + '/force-close');
      alert('Force close: ' + r.status);
      location.reload();
    } else if (action === 'escalate') {
      const cur = await api('GET', '/api/tickets/' + id);
      const level = (cur.data && cur.data.escalationLevel || 0) + 1;
      const r = await api('PATCH', '/api/tickets/' + id, { escalationLevel: level });
      alert('Escalate: ' + r.status);
      location.reload();
    } else if (action === 'delete-team') {
      const r = await api('DELETE', '/api/teams/' + id);
      setStatus('team-status', 'Delete team ' + id + ': ' + r.status);
      if (r.status === 200) location.reload();
    }
  }

  const agentLink = ev.target.closest('[data-agent]');
  if (agentLink) {
    ev.preventDefault();
    const id = agentLink.getAttribute('data-agent');
    const r = await api('GET', '/api/agents/' + id);
    alert(JSON.stringify(r.data, null, 2));
  }

  const permalink = ev.target.closest('.comment-permalink[data-comment]');
  if (permalink) {
    ev.preventDefault();
    const commentId = permalink.getAttribute('data-comment');
    const ticketId = document.querySelector('.comment-form').getAttribute('data-ticket');
    const r = await api('GET', '/api/tickets/' + ticketId + '/comments/' + commentId);
    const el = document.getElementById('comment-result');
    if (el) el.textContent = r.status === 200
      ? '[' + r.data.visibility + '] ' + r.data.body
      : 'View failed: ' + r.status;
  }

  const noteTicket = ev.target.closest('[data-note-ticket]');
  if (noteTicket) {
    ev.preventDefault();
    const team = noteTicket.getAttribute('data-team');
    const ticketId = noteTicket.getAttribute('data-ticket');
    const r = await api('GET', '/api/teams/' + team + '/tickets/' + ticketId);
    const el = document.getElementById('note-result');
    if (r.status === 200) {
      el.innerHTML = 'Ticket #' + r.data.id + ' — ' + r.data.subject +
        ' (team ' + r.data.teamId + ', ' + r.data.status + ') ' +
        '<a class="link" href="/tickets/' + r.data.id + '">Open</a>';
    } else {
      el.textContent = 'Ticket not available (' + r.status + ')';
    }
  }

  const noteComment = ev.target.closest('[data-note-comment]');
  if (noteComment) {
    ev.preventDefault();
    const ticketId = noteComment.getAttribute('data-ticket');
    const commentId = noteComment.getAttribute('data-comment');
    const r = await api('GET', '/api/tickets/' + ticketId + '/comments/' + commentId);
    const el = document.getElementById('note-result');
    el.textContent = r.status === 200
      ? '[' + r.data.visibility + '] ' + r.data.body
      : 'Note not available (' + r.status + ')';
  }
});

const profileForm = document.getElementById('profile-form');
if (profileForm) {
  profileForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(profileForm);
    const r = await api('PATCH', '/api/profile', { name: fd.get('name'), email: fd.get('email') });
    setStatus('profile-status', 'Saved: ' + r.status);
  });
}

const agentForm = document.getElementById('agent-form');
if (agentForm) {
  agentForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(agentForm);
    const r = await api('POST', '/api/agents', {
      name: fd.get('name'), email: fd.get('email'), password: fd.get('password'),
      role: fd.get('role'), teamId: Number(fd.get('teamId'))
    });
    setStatus('agent-status', 'Create agent: ' + r.status);
    if (r.status === 201) setTimeout(() => location.reload(), 600);
  });
}

const slaForm = document.getElementById('sla-form');
if (slaForm) {
  slaForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(slaForm);
    const r = await api('PUT', '/api/settings/sla', {
      firstResponseMinutes: Number(fd.get('firstResponseMinutes')),
      resolutionHours: Number(fd.get('resolutionHours')),
      escalationThreshold: Number(fd.get('escalationThreshold'))
    });
    setStatus('sla-status', 'Save SLA: ' + r.status);
  });
}

const commentForm = document.querySelector('.comment-form');
if (commentForm) {
  commentForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const ticketId = commentForm.getAttribute('data-ticket');
    const fd = new FormData(commentForm);
    await api('POST', '/api/tickets/' + ticketId + '/comments', {
      body: fd.get('body'),
      visibility: fd.get('internal') ? 'internal' : 'public'
    });
    location.reload();
  });
}

const reportTable = document.getElementById('report-table');
if (reportTable) {
  api('GET', '/api/reports/team-summary').then((r) => {
    const tbody = reportTable.querySelector('tbody');
    tbody.innerHTML = '';
    (r.data || []).forEach((row) => {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + row.team + '</td><td>' + row.open + '</td><td>' + row.pending +
        '</td><td>' + row.closed + '</td><td>' + row.total + '</td>';
      tbody.appendChild(tr);
    });
  });
}

const reviewTable = document.getElementById('review-table');
if (reviewTable) {
  api('GET', '/api/admin/security-review').then((r) => {
    const summary = document.getElementById('review-summary');
    if (r.status !== 200) { summary.textContent = 'Access denied (' + r.status + ')'; return; }
    summary.textContent = 'Agents: ' + r.data.posture.totalAgents + ' · Admins: ' + r.data.posture.admins;
    const tbody = reviewTable.querySelector('tbody');
    tbody.innerHTML = '';
    r.data.agents.forEach((a) => {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + a.id + '</td><td>' + a.name + '</td><td>' + a.role +
        '</td><td>' + a.performanceScore + '</td><td>' + (a.internalNotes || '') + '</td>';
      tbody.appendChild(tr);
    });
  });
}

document.querySelectorAll('[data-cred]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const form = document.getElementById('credentials-form');
    const id = form.querySelector('[name=id]').value;
    const action = btn.getAttribute('data-cred');
    const body = action === 'reset-password' ? { password: form.querySelector('[name=password]').value } : {};
    const r = await api('POST', '/api/agents/' + id + '/' + action, body);
    setStatus('credentials-status', action + ': ' + r.status + ' ' + JSON.stringify(r.data));
    if (action === 'impersonate' && r.status === 200) setTimeout(() => location.assign('/dashboard'), 800);
  });
});

const articleForm = document.getElementById('article-form');
if (articleForm) {
  articleForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(articleForm);
    const id = fd.get('id');
    const body = {};
    ['title', 'body', 'status', 'approvalStatus', 'ownerId', 'teamId'].forEach((k) => {
      const v = fd.get(k);
      if (v !== null && v !== '') body[k] = (k === 'ownerId' || k === 'teamId') ? Number(v) : v;
    });
    const r = await api('PATCH', '/api/articles/' + id, body);
    setStatus('article-status', 'Save: ' + r.status + ' ' + JSON.stringify(r.data));
  });
}

const bulkForm = document.getElementById('bulk-form');
if (bulkForm) {
  bulkForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(bulkForm);
    const ids = (fd.get('ids') || '').split(',').map((s) => Number(s.trim())).filter(Boolean);
    const fields = {};
    if (fd.get('approvalStatus')) fields.approvalStatus = fd.get('approvalStatus');
    if (fd.get('status')) fields.status = fd.get('status');
    const r = await api('POST', '/api/articles/bulk-update', { ids, fields });
    setStatus('bulk-status', 'Bulk: ' + r.status + ' ' + JSON.stringify(r.data));
  });
}

const importForm = document.getElementById('import-form');
if (importForm) {
  importForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(importForm);
    let payload;
    try { payload = JSON.parse(fd.get('payload')); } catch (e) { setStatus('import-status', 'Invalid JSON'); return; }
    const r = await api('POST', '/api/articles/import', payload);
    setStatus('import-status', 'Import: ' + r.status + ' ' + JSON.stringify(r.data));
  });
}

const attachmentsTable = document.getElementById('attachments-table');
if (attachmentsTable) {
  api('GET', '/api/attachments').then((r) => {
    const tbody = attachmentsTable.querySelector('tbody');
    tbody.innerHTML = '';
    (r.data || []).forEach((a) => {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + a.id + '</td><td>' + a.filename + '</td><td>' + a.ticketId +
        '</td><td>' + a.contentType + '</td><td>' + a.byteSize + '</td>' +
        '<td><a class="link" href="/api/tickets/' + a.ticketId + '/attachments/' + a.id + '/download">Download</a></td>';
      tbody.appendChild(tr);
    });
  });
}

const fileOpenForm = document.getElementById('file-open-form');
if (fileOpenForm) {
  fileOpenForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(fileOpenForm);
    const res = await fetch('/api/tickets/' + fd.get('ticketId') + '/attachments/' + fd.get('attachmentId') + '/download', { headers: { Accept: 'application/json' } });
    const el = document.getElementById('file-open-result');
    el.textContent = res.status === 200 ? await res.text() : 'Not available (' + res.status + ')';
  });
}

const ticketAttachments = document.getElementById('ticket-attachments');
if (ticketAttachments) {
  const ticketId = ticketAttachments.getAttribute('data-ticket');
  api('GET', '/api/tickets/' + ticketId + '/attachments').then((r) => {
    ticketAttachments.innerHTML = '';
    const list = (r.status === 200 && Array.isArray(r.data)) ? r.data : [];
    if (!list.length) { ticketAttachments.innerHTML = '<li class="muted">No attachments.</li>'; return; }
    list.forEach((a) => {
      const li = document.createElement('li');
      li.innerHTML = '<span>' + a.filename + '</span> <a class="link" href="/api/tickets/' + ticketId + '/attachments/' + a.id + '/download">Download</a>';
      ticketAttachments.appendChild(li);
    });
  });
}

const attachmentUpload = document.getElementById('attachment-upload');
if (attachmentUpload) {
  attachmentUpload.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const ticketId = attachmentUpload.getAttribute('data-ticket');
    const fd = new FormData(attachmentUpload);
    const res = await fetch('/api/tickets/' + ticketId + '/attachments', { method: 'POST', headers: { Accept: 'application/json' }, body: fd });
    setStatus('upload-status', 'Upload: ' + res.status);
    if (res.status === 201) location.reload();
  });
}
