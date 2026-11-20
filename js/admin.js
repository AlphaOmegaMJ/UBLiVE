/**
 * admin.js — Dedicated UBLiVE Admin Console controller (admin.html).
 * Authenticates authorized Admins via Firebase Email/Password Auth, loads
 * checked-in visitor records from Cloud Firestore, supports live search/filter,
 * and exports visitor data to CSV for thesis evaluation.
 */

import {
  checkAdminStatus,
  fetchAdminReports,
  initFirebase,
  onUserChange,
  sendAdminPasswordReset,
  signInAdmin,
  signOut,
} from './firebaseConfig.js?v=12.08';
import { attachFormValidation, isValidEmailAddress } from './formValidation.js?v=12.08';

const loginSection = document.getElementById('admin-login-section');
const dashboardSection = document.getElementById('admin-dashboard-section');
const loginForm = document.getElementById('admin-login-form');
const emailInput = document.getElementById('admin-email');
const passwordInput = document.getElementById('admin-password');
const togglePwBtn = document.getElementById('admin-toggle-pw');
const resetPwBtn = document.getElementById('admin-reset-pw-btn');
const submitBtn = document.getElementById('admin-submit-btn');
const loginStatus = document.getElementById('admin-login-status');
const dashboardStatus = document.getElementById('admin-dashboard-status');
const subtitle = document.getElementById('admin-subtitle');

const refreshBtn = document.getElementById('admin-refresh-btn');
const exportBtn = document.getElementById('admin-export-btn');
const signoutBtn = document.getElementById('admin-signout-btn');

const statTotalUsers = document.getElementById('stat-total-users');
const statTotalSessions = document.getElementById('stat-total-sessions');
const statCompletedUsers = document.getElementById('stat-completed-users');
const statTotalMiniGames = document.getElementById('stat-total-minigames');

const searchInput = document.getElementById('admin-search-input');
const roleFilter = document.getElementById('admin-role-filter');
const resultCount = document.getElementById('admin-result-count');
const tbody = document.getElementById('admin-visitors-tbody');

let allVisitors = [];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function setBanner(el, msg, isError = false) {
  if (!el) return;
  el.textContent = msg || '';
  el.classList.toggle('error', Boolean(isError && msg));
}

function showDashboardUI(adminUser) {
  loginSection?.classList.add('hidden');
  dashboardSection?.classList.remove('hidden');
  refreshBtn?.classList.remove('hidden');
  exportBtn?.classList.remove('hidden');
  signoutBtn?.classList.remove('hidden');
  if (subtitle) {
    subtitle.textContent = `Signed in as ${adminUser?.email || 'Admin'} • Live Cloud Firestore Registry`;
  }
}

function showLoginUI() {
  loginSection?.classList.remove('hidden');
  dashboardSection?.classList.add('hidden');
  refreshBtn?.classList.add('hidden');
  exportBtn?.classList.add('hidden');
  signoutBtn?.classList.add('hidden');
  if (subtitle) {
    subtitle.textContent = 'Learning Resource Center • Visitor Registry & Engagement Analytics';
  }
}

function getFilteredVisitors() {
  const q = (searchInput?.value || '').trim().toLowerCase();
  const role = roleFilter?.value || 'all';
  return allVisitors.filter(v => {
    if (role !== 'all' && v.role !== role) return false;
    if (!q) return true;
    return (
      String(v.email || '').toLowerCase().includes(q) ||
      String(v.displayName || '').toLowerCase().includes(q)
    );
  });
}

function renderTable() {
  const rows = getFilteredVisitors();
  if (resultCount) {
    resultCount.textContent = `Showing ${rows.length} of ${allVisitors.length} visitor${allVisitors.length === 1 ? '' : 's'}`;
  }
  if (!tbody) return;

  if (!rows.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="empty-state">
          ${allVisitors.length ? 'No visitors match your search or role filter.' : 'No visitors have checked in yet. Visitors appear here as soon as they submit their email on the UBLiVE landing page.'}
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = rows.map(v => {
    const sections = v.areasVisited?.length || v.questProgress?.visitedSections?.length || 0;
    const questsDone = v.questProgress?.questsCompleted?.length || v.questProgress?.completedQuests?.length || 0;
    const xp = v.questProgress?.totalXP || 0;
    const roleClass = escapeHtml(v.role || 'guest');
    return `
      <tr>
        <th scope="row">${escapeHtml(v.email || '(no email)')}</th>
        <td>${escapeHtml(v.displayName || 'Visitor')}</td>
        <td><span class="role-badge ${roleClass}">${escapeHtml(v.role || 'guest')}</span></td>
        <td>${v.sessionCount || 1}</td>
        <td>${sections} section${sections === 1 ? '' : 's'}</td>
        <td>${questsDone} quest${questsDone === 1 ? '' : 's'} • ${xp} XP</td>
        <td>${v.miniGamesPassed || 0}/${v.miniGamesPlayed || 0} passed</td>
        <td>${escapeHtml(formatDate(v.lastActiveAt || v.createdAt))}</td>
      </tr>
    `;
  }).join('');
}

async function loadReports() {
  setBanner(dashboardStatus, 'Loading latest visitor records from Cloud Firestore…');
  try {
    const report = await fetchAdminReports();
    allVisitors = report?.users || [];
    if (statTotalUsers) statTotalUsers.textContent = String(report.summary.totalUsers);
    if (statTotalSessions) statTotalSessions.textContent = String(report.summary.totalSessions);
    if (statCompletedUsers) statCompletedUsers.textContent = String(report.summary.completedUsers);
    if (statTotalMiniGames) statTotalMiniGames.textContent = String(report.summary.totalMiniGames);
    renderTable();
    setBanner(dashboardStatus, '');
  } catch (err) {
    setBanner(dashboardStatus, err?.message || 'Failed to load visitor records.', true);
  }
}

function csvCell(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

function exportCsv() {
  const rows = getFilteredVisitors();
  const headers = [
    'Email',
    'Display Name',
    'Role',
    'Sessions',
    'Sections Visited Count',
    'Sections Visited',
    'Quests Completed',
    'Total XP',
    'Tour Completed',
    'Mini-Games Played',
    'Mini-Games Passed',
    'First Check-In',
    'Last Active',
  ];
  const lines = [headers.map(csvCell).join(',')];
  for (const v of rows) {
    const areas = v.areasVisited || v.questProgress?.visitedSections || [];
    const questsDone = v.questProgress?.questsCompleted?.length || v.questProgress?.completedQuests?.length || 0;
    lines.push([
      v.email,
      v.displayName,
      v.role,
      v.sessionCount || 1,
      areas.length,
      areas.join('; '),
      questsDone,
      v.questProgress?.totalXP || 0,
      v.questProgress?.completed ? 'Yes' : 'No',
      v.miniGamesPlayed || 0,
      v.miniGamesPassed || 0,
      v.createdAt ? v.createdAt.toISOString() : '',
      v.lastActiveAt ? v.lastActiveAt.toISOString() : '',
    ].map(csvCell).join(','));
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `ublive-visitors-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Show / hide password toggle
togglePwBtn?.addEventListener('click', () => {
  if (!passwordInput) return;
  const showing = passwordInput.type === 'text';
  passwordInput.type = showing ? 'password' : 'text';
  togglePwBtn.textContent = showing ? 'Show' : 'Hide';
  togglePwBtn.setAttribute('aria-pressed', showing ? 'false' : 'true');
  togglePwBtn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
});

resetPwBtn?.addEventListener('click', async () => {
  const email = (emailInput?.value || '').trim();
  if (!isValidEmailAddress(email)) {
    setBanner(loginStatus, 'Enter your administrator email address above first.', true);
    emailInput?.focus();
    return;
  }
  resetPwBtn.disabled = true;
  try {
    await sendAdminPasswordReset(email);
    setBanner(loginStatus, `Password setup / reset link sent to ${email}. Check your inbox (and spam folder), set your password, then sign in here.`);
  } catch (err) {
    setBanner(loginStatus, err?.message || 'Could not send password reset email.', true);
  } finally {
    resetPwBtn.disabled = false;
  }
});

attachFormValidation(loginForm);

loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  setBanner(loginStatus, '');

  const email = (emailInput?.value || '').trim();
  const password = passwordInput?.value || '';

  if (!isValidEmailAddress(email)) {
    emailInput?.setCustomValidity('Enter a valid admin email address in the format you@example.com.');
  } else {
    emailInput?.setCustomValidity('');
  }

  if (!loginForm.reportValidity()) {
    const firstInvalid = loginForm.querySelector(':invalid');
    firstInvalid?.focus();
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in…';
  }
  try {
    const { user } = await signInAdmin(email, password);
    showDashboardUI(user);
    await loadReports();
  } catch (err) {
    let msg = err?.message || 'Admin sign-in failed.';
    if (err?.code === 'auth/invalid-credential' || err?.code === 'auth/wrong-password' || err?.code === 'auth/user-not-found') {
      msg = 'Invalid admin email or password. Please try again.';
    }
    setBanner(loginStatus, msg, true);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In as Admin';
    }
  }
});

refreshBtn?.addEventListener('click', loadReports);
exportBtn?.addEventListener('click', exportCsv);
searchInput?.addEventListener('input', renderTable);
roleFilter?.addEventListener('change', renderTable);

signoutBtn?.addEventListener('click', async () => {
  await signOut();
  allVisitors = [];
  showLoginUI();
  setBanner(loginStatus, 'Signed out.');
});

// Boot auth state listener
initFirebase().then(() => {
  onUserChange(async (user) => {
    if (user && !user.isAnonymous) {
      const ok = await checkAdminStatus(user);
      if (ok) {
        showDashboardUI(user);
        await loadReports();
        return;
      }
    }
    showLoginUI();
  });
});
