export function wrapDatabase(sqlite) {
  sqlite.exec('PRAGMA foreign_keys = ON');
  let gate = Promise.resolve();
  let busy = false;
  let txDepth = 0;
  const api = {
    sqlite,
    exec(sql) {
      sqlite.exec(sql);
    },
    all(sql, params = []) {
      return sqlite.prepare(sql).all(...params);
    },
    get(sql, params = []) {
      return sqlite.prepare(sql).get(...params);
    },
    run(sql, params = []) {
      return sqlite.prepare(sql).run(...params);
    },
    inTransaction() {
      return txDepth > 0;
    },
    exclusive(fn) {
      if (busy) return Promise.resolve().then(fn);
      const run = gate.then(async () => {
        busy = true;
        try {
          return await fn();
        } finally {
          busy = false;
        }
      });
      gate = run.then(() => undefined, () => undefined);
      return run;
    },
    transaction(fn) {
      return api.exclusive(async () => {
        const parent = txDepth;
        const point = `sp_${parent}`;
        if (parent === 0) api.exec('BEGIN IMMEDIATE');
        else api.exec(`SAVEPOINT ${point}`);
        txDepth = parent + 1;
        try {
          const value = await fn();
          if (parent === 0) api.exec('COMMIT');
          else api.exec(`RELEASE SAVEPOINT ${point}`);
          txDepth = parent;
          return value;
        } catch (error) {
          try {
            if (parent === 0) api.exec('ROLLBACK');
            else {
              api.exec(`ROLLBACK TO SAVEPOINT ${point}`);
              api.exec(`RELEASE SAVEPOINT ${point}`);
            }
          } catch {
            // The driver may already have closed the transaction.
          }
          txDepth = parent;
          throw error;
        }
      });
    }
  };
  return api;
}
