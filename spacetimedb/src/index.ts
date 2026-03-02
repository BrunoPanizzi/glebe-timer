import { SenderError, Timestamp } from "spacetimedb";
import { schema, table, t } from "spacetimedb/server";

const spacetimedb = schema({
  timer: table(
    { public: true },
    {
      name: t.string().primaryKey(),
      lastRefresh: t.timestamp(),
      refreshCount: t.number().default(0),
    },
  ),
});
export default spacetimedb;

export const init = spacetimedb.init((_ctx) => {});
export const onConnect = spacetimedb.clientConnected((_ctx) => {});
export const onDisconnect = spacetimedb.clientDisconnected((_ctx) => {});

export const createTimer = spacetimedb.reducer(
  { timerName: t.string() },
  (ctx, { timerName }) => {
    const existingTimer = ctx.db.timer.name.find(timerName);

    if (existingTimer) {
      throw new SenderError(`Timer with name "${timerName}" already exists.`);
    }

    ctx.db.timer.insert({
      name: timerName,
      lastRefresh: Timestamp.fromDate(new Date()),
      refreshCount: 0,
    });
  },
);

export const resetTimer = spacetimedb.reducer(
  { timerName: t.string() },
  (ctx, { timerName }) => {
    const timer = ctx.db.timer.name.find(timerName);

    if (!timer) {
      throw new Error(`Timer with name "${timerName}" not found.`);
    }

    ctx.db.timer.name.update({
      name: timerName,
      lastRefresh: Timestamp.fromDate(new Date()),
      refreshCount: timer.refreshCount + 1,
    });
  },
);

export const removeTimer = spacetimedb.reducer(
  { timerName: t.string() },
  (ctx, { timerName }) => {
    ctx.db.timer.name.delete(timerName);
  },
);
