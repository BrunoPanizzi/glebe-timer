import { Identity } from "spacetimedb";
import { DbConnection, ErrorContext, EventContext } from "./spacetime-bindings";
import { Timer } from "./spacetime-bindings/types";

// Spacetime db config
const DB_NAME = process.env.SPACETIMEDB_DB_NAME || "spacetime-gleba";
const HOST = process.env.SPACETIMEDB_HOST || "http://127.0.0.1:3000";
const TOKEN_KEY = `token-${HOST}-${DB_NAME}`;

function connectSpacetimeDb() {
  const token = localStorage.getItem(TOKEN_KEY) || undefined;

  DbConnection.builder()
    .withUri(HOST)
    .withDatabaseName(DB_NAME)
    .withToken(token)
    .onConnect(handleConnect)
    .onDisconnect(handleDisconnect)
    .onConnectError(handleConnectError)
    .build();
}

function handleConnect(conn: DbConnection, _identity: Identity, token: string) {
  localStorage.setItem(TOKEN_KEY, token);

  conn.subscriptionBuilder().subscribeToAllTables();

  // Register callbacks for table changes
  conn.db.timer.onInsert((...args) => handleTimerInsert(conn, ...args));
  conn.db.timer.onUpdate((_ctx, _old, newTimer) => handleTimerUpdate(newTimer));
  conn.db.timer.onDelete((_ctx, deleted) => handletimerDelete(deleted));
}

function handleDisconnect(_ctx: ErrorContext, _error?: Error) {
  clearAllTimers();
}

function handleConnectError(_ctx: ErrorContext, error: Error) {
  console.error("Failed to connect to SpacetimeDB", error);
  const dbConnectionError = document.getElementById("db-connection-error");
  if (dbConnectionError) {
    dbConnectionError.hidden = false;
  }
}

// Timer handlers

let timerList: HTMLUListElement | null = null;
const timerIntervals: Map<string, number> = new Map();

const timerHTML = (timer: Timer) => `
  <li id="timer-${timer.name}" data-timer-name="${timer.name}">
    ${timer.name} - Estamos há <span id="timer-elapsed-${timer.name}"></span>
    <button class="timer-refresh" data-timer-name="${timer.name}">Reiniciar</button>
    <button hidden class="timer-remove danger" data-timer-name="${timer.name}">Remove</button>
  </li>
`;

function handleTimerInsert(
  conn: DbConnection,
  _ctx: EventContext,
  timer: Timer,
) {
  if (!timerList) return;

  timerList.insertAdjacentHTML("beforeend", timerHTML(timer));
  document
    .querySelector(`#timer-${timer.name} .timer-refresh`)
    ?.addEventListener("click", () => {
      conn.reducers.resetTimer({ timerName: timer.name });
    });

  document
    .querySelector(`#timer-${timer.name} .timer-remove`)
    ?.addEventListener("click", () => {
      conn.reducers.removeTimer({ timerName: timer.name });
    });

  startTimerInterval(timer.name, timer.lastRefresh.toDate());
}

function handleTimerUpdate(timer: Timer) {
  startTimerInterval(timer.name, timer.lastRefresh.toDate());
}

function handletimerDelete(timer: Timer) {
  const el = document.getElementById(`timer-${timer.name}`);
  if (el) {
    el.remove();
  }

  stopTimerInterval(timer.name);
}

function startTimerInterval(timerName: string, lastRefreshDate: Date) {
  stopTimerInterval(timerName);

  const elapsedEl = document.getElementById(`timer-elapsed-${timerName}`);
  if (!elapsedEl) {
    return;
  }

  const tick = () => {
    const now = new Date();
    const elapsedMs = now.getTime() - lastRefreshDate.getTime();
    elapsedEl.textContent = formatElapsedTime(elapsedMs);
  };
  tick();

  const intervalId = window.setInterval(tick, 1000);
  timerIntervals.set(timerName, intervalId);
}

function stopTimerInterval(timerName: string) {
  const existing = timerIntervals.get(timerName);

  if (existing) {
    clearInterval(existing);
    timerIntervals.delete(timerName);
  }
}

function clearAllTimers() {
  [...timerIntervals.values()].map(clearInterval);
}

// utils
function formatElapsedTime(ms: number): string {
  if (ms < 0) ms = 0;
  const totalSeconds = Math.floor(ms / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const totalHours = Math.floor(totalMinutes / 60);
  const hours = totalHours % 24;
  const days = Math.floor(totalHours / 24);

  return `${days} dias, ${hours} horas, ${minutes} minutos e ${seconds} segundos`;
}

// main entry point
document.addEventListener("DOMContentLoaded", () => {
  timerList = document.getElementById("timer-list") as HTMLUListElement;

  connectSpacetimeDb();

  // Ensure intervals are cleared when leaving the page
  window.addEventListener("beforeunload", () => {
    clearAllTimers();
  });
});
