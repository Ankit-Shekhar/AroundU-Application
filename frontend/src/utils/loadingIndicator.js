import { useEffect, useState } from "react";

const listeners = new Set();
const state = {
  requests: 0,
  routes: 0,
};

function getSnapshot() {
  return {
    requests: state.requests,
    routes: state.routes,
  };
}

function notifyListeners() {
  const snapshot = getSnapshot();
  for (const listener of listeners) {
    listener(snapshot);
  }
}

export function useLoadingIndicator() {
  const [snapshot, setSnapshot] = useState(getSnapshot());

  useEffect(() => {
    const listener = (next) => setSnapshot(next);
    listeners.add(listener);
    listener(getSnapshot());
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return snapshot;
}

export function recordRequestStart() {
  state.requests += 1;
  notifyListeners();
}

export function recordRequestEnd() {
  state.requests = Math.max(0, state.requests - 1);
  notifyListeners();
}

export function startRouteTransition() {
  state.routes += 1;
  notifyListeners();

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    state.routes = Math.max(0, state.routes - 1);
    notifyListeners();
  };

  const timer = setTimeout(finish, 750);
  return () => {
    clearTimeout(timer);
    finish();
  };
}
