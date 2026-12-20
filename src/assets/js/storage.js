// Storage interface. All UI code talks only to a WorldStore.
//
// interface WorldStore {
//   list(): Promise<WorldSummary[]>          // { id, name, author, updatedAt }
//   get(id): Promise<World | null>
//   save(world): Promise<World>              // creates or updates, returns with id and updatedAt
//   remove(id): Promise<void>
// }
// Phase 2 swaps LocalStore for a remote store that implements the same four methods.
import { uuid } from "./world.js";

const KEY = "magic-mapping:worlds:v1";
const TAB_PREFIX = "mm1:";

export class LocalStore {
  /**
   * @param {Storage|null|undefined} backend  defaults to window.localStorage; pass null to force memory
   * @param {{name?: string}|null|undefined} tab  object whose `name` survives page loads in one tab (window); used only when storage is blocked
   */
  constructor(backend, tab) {
    this.tab = tab === undefined ? (typeof window !== "undefined" ? window : null) : tab;
    this.memory = new Map();
    this.persistent = false;
    this.notice = "";
    let b = backend;
    if (b === undefined) { try { b = globalThis.localStorage; } catch { b = null; } }
    this.backend = b || null;
    if (this.backend) {
      try {
        this.backend.setItem(KEY + ":probe", "1"); this.backend.removeItem(KEY + ":probe");
        this.persistent = true;
      } catch { this.backend = null; }
    }
    if (!this.persistent) {
      this.notice = "Browser storage is blocked, so worlds are kept in memory and last only while this tab stays open. Export a file to keep your work.";
      this._loadTab();
    } else this._load();
  }
  _load() {
    try {
      const raw = this.backend.getItem(KEY);
      if (!raw) return;
      const obj = JSON.parse(raw);
      if (obj && typeof obj === "object") for (const [id, w] of Object.entries(obj)) this.memory.set(id, w);
    } catch {
      this.notice = "Saved worlds could not be read, so you are starting empty. Importing a file still works.";
    }
  }
  _loadTab() {
    try {
      const n = this.tab && this.tab.name;
      if (typeof n === "string" && n.startsWith(TAB_PREFIX)) {
        const obj = JSON.parse(n.slice(TAB_PREFIX.length));
        if (obj && typeof obj === "object") for (const [id, w] of Object.entries(obj)) this.memory.set(id, w);
      }
    } catch { /* ignore a corrupt tab name */ }
  }
  _flush() {
    if (!this.persistent) {
      // Keep worlds across page loads in this tab, without any browser storage.
      try { if (this.tab) this.tab.name = TAB_PREFIX + JSON.stringify(Object.fromEntries(this.memory)); } catch { /* memory only */ }
      return;
    }
    try { this.backend.setItem(KEY, JSON.stringify(Object.fromEntries(this.memory))); }
    catch {
      this.persistent = false;
      this.notice = "Browser storage failed, so worlds are kept in memory and last only while this tab stays open. Export a file to keep your work.";
      this._flush();
    }
  }
  async list() {
    return [...this.memory.values()]
      .map((w) => ({ id: w.id, name: w.name, author: w.author, updatedAt: w.updatedAt }))
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }
  async get(id) { const w = this.memory.get(id); return w ? structuredClone(w) : null; }
  async save(world) {
    const w = structuredClone(world);
    if (!w.id) w.id = uuid();
    const now = new Date().toISOString();
    w.createdAt = w.createdAt || now;
    w.updatedAt = now;
    this.memory.set(w.id, w);
    this._flush();
    return structuredClone(w);
  }
  async remove(id) { this.memory.delete(id); this._flush(); }
}
