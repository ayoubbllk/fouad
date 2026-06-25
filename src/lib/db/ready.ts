import { getDb } from "./index";
import { products } from "./schema";

const READY_KEY = Symbol.for("fouad.db.ready");

type ReadyState = { promise: Promise<void> | null };

function getState(): ReadyState {
  const g = globalThis as unknown as Record<symbol, ReadyState>;
  if (!g[READY_KEY]) g[READY_KEY] = { promise: null };
  return g[READY_KEY];
}

/** Initialise la DB une seule fois (schéma + seed si vide). */
export async function ensureDbReady(): Promise<void> {
  const state = getState();
  if (!state.promise) {
    state.promise = (async () => {
      const db = getDb();
      const rows = await db.select({ id: products.id }).from(products).limit(1);
      if (rows.length === 0) {
        const { seedDatabase } = await import("./seed");
        await seedDatabase();
      }
    })();
  }
  return state.promise;
}
