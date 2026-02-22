import { useState, useEffect } from "react";

// BeforeInstallPromptEvent is declared globally in src/init.d.ts

export function useInstallPrompt() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      // Prevent the default mini-infobar so we can show our own UI
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const install = async () => {
    if (!prompt) return;
    // Clear immediately so the button disappears and can't be double-triggered
    const pendingPrompt = prompt;
    setPrompt(null);
    await pendingPrompt.prompt();
    await pendingPrompt.userChoice;
  };

  return {
    // true only when the browser is ready to show the install prompt
    canInstall: prompt !== null,
    install,
  };
}
