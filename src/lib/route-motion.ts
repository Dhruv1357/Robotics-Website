/** Route transitions are presentation only. They never grant access or wait
 * indefinitely for an asynchronous route. */
type Scene = "auth" | "workspace";
const SCENES = {
  auth: { target: "[data-auth-scene]", ready: "[data-auth-page-ready]", timeout: 850 },
  workspace: { target: ".lab-workspace", ready: ".lab-dashboard", timeout: 1300 },
} as const;

export function canAnimateRoute() {
  return typeof document.startViewTransition === "function" &&
    document.visibilityState === "visible" &&
    !window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches;
}

export function navigateWithRouteMotion(scene: Scene, navigate: () => void) {
  if (!canAnimateRoute()) {
    navigate();
    return;
  }
  const root = document.documentElement;
  if (root.hasAttribute("data-lab-route-transition")) return;
  root.setAttribute("data-lab-route-transition", scene);
  const { target, ready, timeout } = SCENES[scene];
  let transition: ViewTransition | undefined;
  let nativeUsable = true;
  let navigationStarted = false;
  const cleanup = () => {
    if (root.getAttribute("data-lab-route-transition") === scene) {
      root.removeAttribute("data-lab-route-transition");
    }
  };
  const performNavigation = () => {
    if (navigationStarted) return;
    navigationStarted = true;
    navigate();
  };
  try {
    transition = document.startViewTransition(() => new Promise<void>((resolve, reject) => {
      let complete = false;
      let timer = 0;
      const observer = new MutationObserver(check);
      function finish() {
        if (complete) return;
        complete = true;
        observer.disconnect();
        window.clearTimeout(timer);
        resolve();
      }
      function check() {
        const arrival = document.querySelector(target);
        if (arrival?.querySelector(ready)) {
          if (nativeUsable) arrival.setAttribute("data-lab-native-arrival", "true");
          finish();
        }
      }
      observer.observe(document.body, { childList: true, subtree: true });
      timer = window.setTimeout(() => {
        nativeUsable = false;
        cleanup();
        transition?.skipTransition();
        finish();
      }, timeout);
      try {
        performNavigation();
        check();
      } catch (error) {
        observer.disconnect();
        window.clearTimeout(timer);
        cleanup();
        reject(error);
      }
    }));
    void transition.ready.catch(() => {
      nativeUsable = false;
      document.querySelector(target)?.removeAttribute("data-lab-native-arrival");
      cleanup();
    });
    void transition.finished.then(cleanup, cleanup);
  } catch {
    cleanup();
    if (!navigationStarted) performNavigation();
  }
}
