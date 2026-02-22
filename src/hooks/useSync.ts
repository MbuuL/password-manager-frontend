import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllEntries,
  getEntry,
  putEntry,
  deleteEntry,
  getMeta,
  setMeta,
} from "@/lib/idb";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3002";

export function useSync() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Not authenticated");

      const lastSyncAt = Number((await getMeta("lastSyncAt")) ?? "0");
      const rawEntries = await getAllEntries();

      const entries: SyncEntry[] = rawEntries.map((e) => ({
        id: e.id,
        iv: e.iv,
        encryptedData: e.data,
        version: e.version,
        createdAt: e.createdAt,
        updatedAt: e.updatedAt,
        deletedAt: e.deletedAt,
      }));

      const res = await fetch(`${BACKEND_URL}/api/v1/vault/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ entries, lastSyncAt }),
      });

      if (!res.ok) throw new Error(`Sync failed: ${res.status}`);

      return res.json() as Promise<{
        entries: SyncEntry[];
        syncedAt: number;
      }>;
    },

    onSuccess: async ({ entries: serverEntries, syncedAt }) => {
      // Reconcile server entries into local IDB using LWW
      for (const serverEntry of serverEntries) {
        const local = await getEntry(serverEntry.id);

        if (!local) {
          // Entry exists on server but not locally — restore it
          if (serverEntry.deletedAt === null) {
            await putEntry({
              id: serverEntry.id,
              iv: serverEntry.iv,
              data: serverEntry.encryptedData,
              createdAt: serverEntry.createdAt,
              updatedAt: serverEntry.updatedAt,
              deletedAt: null,
              version: serverEntry.version,
              synced: true,
            });
          }
        } else if (serverEntry.updatedAt > local.updatedAt) {
          // Server has a newer version — overwrite local
          await putEntry({
            id: serverEntry.id,
            iv: serverEntry.iv,
            data: serverEntry.encryptedData,
            createdAt: serverEntry.createdAt,
            updatedAt: serverEntry.updatedAt,
            deletedAt: serverEntry.deletedAt,
            version: serverEntry.version,
            synced: true,
          });
        }
        // local.updatedAt >= serverEntry.updatedAt → local wins; already sent to server above
      }

      // Prune tombstones that have been confirmed synced to the server
      const all = await getAllEntries();
      for (const e of all) {
        if (e.deletedAt !== null) {
          // The sync just sent this tombstone to the server; it's now safe to purge
          await deleteEntry(e.id);
        }
      }

      // Mark remaining local entries as synced
      const remaining = await getAllEntries();
      for (const e of remaining) {
        if (!e.synced) {
          await putEntry({ ...e, synced: true });
        }
      }

      await setMeta("lastSyncAt", String(syncedAt));
      queryClient.invalidateQueries({ queryKey: ["vault-entries"] });
    },

    // Sync failures are silent — local vault remains fully functional offline
    onError: () => {},
  });

  return {
    syncVault: mutation.mutate,
    isSyncing: mutation.isPending,
  };
}
