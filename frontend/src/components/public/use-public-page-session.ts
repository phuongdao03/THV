"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

// A restored page can retain both the DOM and a request started before it
// was hidden. Give each resumed read a new query identity.
export function usePublicPageSession() {
  const [session, setSession] = useState({
    generation: 0,
    hidden: false,
    offline: false,
  });
  useEffect(() => {
    let frozen = false;
    let offline = !navigator.onLine;
    function update(restored = false) {
      const hidden = frozen || document.hidden;
      setSession((previous) => {
        if (
          !restored &&
          previous.hidden === hidden &&
          previous.offline === offline
        )
          return previous;
        const resume = !hidden && !offline;
        return {
          hidden,
          offline,
          generation: previous.generation + (resume ? 1 : 0),
        };
      });
    }
    function pageHide(event: PageTransitionEvent) {
      if (!event.persisted) return;
      frozen = true;
      flushSync(() => update());
    }
    function pageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      frozen = false;
      offline = !navigator.onLine;
      update(true);
    }
    function visibilityChange() {
      update();
    }
    function disconnect() {
      offline = true;
      update();
    }
    function reconnect() {
      offline = false;
      update();
    }

    update();
    window.addEventListener("pagehide", pageHide);
    window.addEventListener("pageshow", pageShow);
    window.addEventListener("offline", disconnect);
    window.addEventListener("online", reconnect);
    document.addEventListener("visibilitychange", visibilityChange);
    return () => {
      window.removeEventListener("pagehide", pageHide);
      window.removeEventListener("pageshow", pageShow);
      window.removeEventListener("offline", disconnect);
      window.removeEventListener("online", reconnect);
      document.removeEventListener("visibilitychange", visibilityChange);
    };
  }, []);
  return session;
}
