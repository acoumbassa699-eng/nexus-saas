"use client";

import * as React from "react";

const TOAST_LIMIT = 3;
const TOAST_REMOVE_DELAY = 5000;

type ToasterToast = {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "success" | "destructive" | "warning";
  action?: React.ReactNode;
};

let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

type State = { toasts: ToasterToast[] };

const listeners: Array<(state: State) => void> = [];
let memoryState: State = { toasts: [] };

function dispatch(action: {
  type: "ADD" | "UPDATE" | "DISMISS" | "REMOVE";
  toast?: ToasterToast;
  id?: string;
}) {
  switch (action.type) {
    case "ADD":
      if (action.toast) {
        memoryState = {
          toasts: [action.toast, ...memoryState.toasts].slice(0, TOAST_LIMIT),
        };
      }
      break;
    case "DISMISS":
      if (action.id) {
        memoryState = {
          toasts: memoryState.toasts.map((t) =>
            t.id === action.id ? { ...t } : t
          ),
        };
      }
      break;
    case "REMOVE":
      if (action.id) {
        memoryState = {
          toasts: memoryState.toasts.filter((t) => t.id !== action.id),
        };
      }
      break;
  }
  listeners.forEach((l) => l(memoryState));
}

export function toast(props: Omit<ToasterToast, "id">) {
  const id = genId();
  dispatch({
    type: "ADD",
    toast: { ...props, id },
  });
  setTimeout(() => {
    dispatch({ type: "REMOVE", id });
  }, TOAST_REMOVE_DELAY);
  return id;
}

export function useToast() {
  const [state, setState] = React.useState<State>(memoryState);
  React.useEffect(() => {
    listeners.push(setState);
    return () => {
      const idx = listeners.indexOf(setState);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }, []);
  return {
    ...state,
    toast,
    dismiss: (id: string) => dispatch({ type: "DISMISS", id }),
  };
}
