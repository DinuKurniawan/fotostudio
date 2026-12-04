"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/lib/site-config";

type TurnstileOptions = {
  sitekey: string;
  theme?: "auto" | "light" | "dark";
  callback: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: () => void;
};

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_ID = "cf-turnstile-script";
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** Renders nothing until NEXT_PUBLIC_TURNSTILE_SITEKEY is set, so forms keep
 *  working locally and in preview without Turnstile configured. */
export function Turnstile({
  onToken,
  onError,
}: {
  onToken: (token: string) => void;
  onError?: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const callback = useRef(onToken);
  const failure = useRef(onError);
  useEffect(() => {
    callback.current = onToken;
    failure.current = onError;
  }, [onToken, onError]);

  useEffect(() => {
    const siteKey = siteConfig.turnstileSiteKey;
    if (!siteKey) return;

    let disposed = false;

    function render() {
      if (disposed || widget.current || !container.current || !window.turnstile) return;
      widget.current = window.turnstile.render(container.current, {
        sitekey: siteKey,
        callback: (token) => callback.current(token),
        "expired-callback": () => callback.current(""),
        "error-callback": () => {
          callback.current("");
          failure.current?.();
        },
      });
    }

    function reportLoadFailure() {
      if (disposed) return;
      callback.current("");
      failure.current?.();
    }

    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (window.turnstile) {
      render();
    } else if (existing) {
      existing.addEventListener("load", render);
      existing.addEventListener("error", reportLoadFailure);
    } else {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.addEventListener("load", render);
      script.addEventListener("error", reportLoadFailure);
      document.head.appendChild(script);
    }

    return () => {
      disposed = true;
      existing?.removeEventListener("load", render);
      existing?.removeEventListener("error", reportLoadFailure);
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
      // Never leave a token behind for an unmounted widget.
      callback.current("");
    };
  }, []);

  if (!siteConfig.turnstileSiteKey) return null;
  return <div ref={container} className="min-h-[65px]" />;
}
