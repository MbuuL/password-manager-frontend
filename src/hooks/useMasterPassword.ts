import { useState, useEffect, useCallback } from "react";
import { deriveKey } from "@/lib/crypto";
import { getMeta } from "@/lib/idb";
import { initVault, verifyAndGetCanary } from "@/lib/vault";

const LOCK_AFTER_MS = 15 * 60 * 1000;

// Module-level session state — survives React re-renders, not persisted to storage
let _key: CryptoKey | null = null;
let _timerId: ReturnType<typeof setTimeout> | null = null;

// Exported so useVault and other callers can read the current key
export function getSessionKey(): CryptoKey | null {
  return _key;
}

export function useMasterPassword() {
  const [isLocked, setIsLocked] = useState(_key === null);
  const [isInitialSetup, setIsInitialSetup] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    initVault().then(() => {
      getMeta("canary").then((canary) => {
        setIsInitialSetup(!canary);
      });
    });
  }, []);

  const lock = useCallback(() => {
    _key = null;
    if (_timerId) {
      clearTimeout(_timerId);
      _timerId = null;
    }
    setIsLocked(true);
  }, []);

  const resetTimer = useCallback(() => {
    if (_timerId) clearTimeout(_timerId);
    _timerId = setTimeout(lock, LOCK_AFTER_MS);
  }, [lock]);

  const unlock = useCallback(
    async (password: string) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const salt = await initVault();
        const key = await deriveKey(password, salt);
        const ok = await verifyAndGetCanary(key);
        if (!ok) {
          setError("Incorrect master password.");
          return;
        }
        _key = key;
        setIsLocked(false);
        setIsInitialSetup(false);
        resetTimer();
      } catch (e) {
        console.error(e);
        setError("Failed to unlock vault.");
      } finally {
        setIsSubmitting(false);
      }
    },
    [resetTimer],
  );

  return {
    isLocked,
    isInitialSetup,
    error,
    isSubmitting,
    unlock,
    lock,
    resetTimer,
  };
}
