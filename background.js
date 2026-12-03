const HISTORY_KEY = 'tabsHistory';

let queue = Promise.resolve();

function serialize(task) {
  queue = queue.then(task).catch(error => console.error('Alternate Tab:', error));
}

async function readHistory() {
  const { [HISTORY_KEY]: history } = await chrome.storage.session.get(HISTORY_KEY);
  if (history) return history;

  // After a restart, tab access times are the only history available.
  const tabs = await chrome.tabs.query({ windowType: 'normal' });

  return tabs.sort((a, b) => b.lastAccessed - a.lastAccessed).map(tab => tab.id);
}

function writeHistory(history) {
  // No cap needed: onRemoved keeps this bounded by the number of open tabs.
  return chrome.storage.session.set({ [HISTORY_KEY]: history });
}

async function getLastFocusedNormalWindow() {
  const window = await chrome.windows.getLastFocused({ windowTypes: ['normal'] });
  const [activeTab] = await chrome.tabs.query({ active: true, windowId: window.id });

  return { window, activeTab };
}

// activeInfo pins the tab that was activated; reading the active tab later
// would miss tabs passed through before this queued task runs.
async function recordVisit(activeInfo) {
  const { window, activeTab } = await getLastFocusedNormalWindow();
  if (!window.focused || !activeTab) return;
  if (activeInfo && activeInfo.windowId !== window.id) return;

  const tabId = activeInfo?.tabId ?? activeTab.id;
  const history = await readHistory();
  await writeHistory([tabId, ...history.filter(id => id !== tabId)]);
}

async function forgetTab(tabId) {
  const history = await readHistory();
  if (history.includes(tabId)) await writeHistory(history.filter(id => id !== tabId));
}

async function replaceTab(addedTabId, removedTabId) {
  const history = await readHistory();
  if (!history.includes(removedTabId)) return;

  await writeHistory(history.map(id => (id === removedTabId ? addedTabId : id)));
}

// Visited tabs come first in history order. Tabs that history doesn't know
// (opened in the background, or dropped after a bulk close) follow by recency.
async function findSwitchTarget(activeTabId) {
  const [history, tabs] = await Promise.all([
    readHistory(),
    chrome.tabs.query({ windowType: 'normal' }),
  ]);

  const rank = new Map(history.map((tabId, index) => [tabId, index]));
  const rankOf = tab => rank.get(tab.id) ?? history.length;
  const byHistoryThenRecency = (a, b) =>
    rankOf(a) - rankOf(b) || (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0);

  const [target] = tabs.filter(tab => tab.id !== activeTabId).sort(byHistoryThenRecency);

  return target;
}

async function switchToPreviousTab() {
  const { activeTab } = await getLastFocusedNormalWindow();
  if (!activeTab) return;

  const target = await findSwitchTarget(activeTab.id);
  if (!target) return;

  const window = await chrome.windows.get(target.windowId);
  await chrome.tabs.update(target.id, { active: true });

  if (window.state === 'minimized') {
    await chrome.windows.update(window.id, { state: 'normal' });
  }

  if (!window.focused) {
    await chrome.windows.update(window.id, { focused: true });
  }
}

chrome.commands.onCommand.addListener(() => serialize(switchToPreviousTab));
chrome.action.onClicked.addListener(() => serialize(switchToPreviousTab));

chrome.tabs.onActivated.addListener(activeInfo => serialize(() => recordVisit(activeInfo)));
chrome.windows.onFocusChanged.addListener(() => serialize(() => recordVisit()));

chrome.tabs.onRemoved.addListener(tabId => serialize(() => forgetTab(tabId)));
chrome.tabs.onReplaced.addListener((addedTabId, removedTabId) =>
  serialize(() => replaceTab(addedTabId, removedTabId)));
