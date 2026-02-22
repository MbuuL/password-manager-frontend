import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { loadEntries, addEntry, removeEntry } from "@/lib/vault";
import { useSync } from "./useSync";

type NewEntryPayload = {
  title: string;
  username: string;
  password: string;
  url: string;
  category: VaultCategory;
};

export function useVault(key: CryptoKey | null, resetTimer: () => void) {
  const queryClient = useQueryClient();
  const { syncVault } = useSync();

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["vault-entries"],
    queryFn: () => loadEntries(key!),
    enabled: key !== null,
  });

  const addMutation = useMutation({
    mutationFn: (payload: NewEntryPayload) => addEntry(key!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vault-entries"] });
      resetTimer();
      syncVault(); // fire-and-forget; sync failure never blocks the local vault
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeEntry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vault-entries"] });
      resetTimer();
      syncVault(); // fire-and-forget
    },
  });

  return {
    entries,
    isLoading,
    addEntry: addMutation.mutateAsync,
    isAddingEntry: addMutation.isPending,
    removeEntry: removeMutation.mutateAsync,
  };
}
