<<<<<<< HEAD
// Completely mock socket for now
export const createSocket = () => {
  // minimal fake event emitter
  const handlers = {};

  return {
    connect() {
      setTimeout(() => {
        handlers["connect"]?.forEach((fn) => fn());
      }, 200);
    },
    disconnect() {
      handlers["disconnect"]?.forEach((fn) => fn());
    },
    on(event, fn) {
      handlers[event] = handlers[event] || [];
      handlers[event].push(fn);
    },
    off(event, fn) {
      handlers[event] = (handlers[event] || []).filter((h) => h !== fn);
    },
    emit(event, payload) {
      console.log("Mock socket emit:", event, payload);
    },
  };
};
=======
// Completely mock socket for now
export const createSocket = () => {
  // minimal fake event emitter
  const handlers = {};

  return {
    connect() {
      setTimeout(() => {
        handlers["connect"]?.forEach((fn) => fn());
      }, 200);
    },
    disconnect() {
      handlers["disconnect"]?.forEach((fn) => fn());
    },
    on(event, fn) {
      handlers[event] = handlers[event] || [];
      handlers[event].push(fn);
    },
    off(event, fn) {
      handlers[event] = (handlers[event] || []).filter((h) => h !== fn);
    },
    emit(event, payload) {
      console.log("Mock socket emit:", event, payload);
    },
  };
};
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
