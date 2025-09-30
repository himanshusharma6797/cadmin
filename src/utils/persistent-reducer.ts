import { useEffect, useReducer, Dispatch, Reducer } from "react";

export const useLocallyPersistedReducer = <S, A>(
  reducer: Reducer<S, A>,
  defaultState: S,
  key: string
): [S, Dispatch<A>] => {
  const persistedState =
    typeof window !== "undefined"
      ? (JSON.parse(localStorage.getItem(key) || "null") as S | null)
      : null;

  const [state, dispatch] = useReducer(
    reducer,
    defaultState,
    (initialState: S) => (persistedState !== null ? persistedState : initialState)
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(key, JSON.stringify(state));
    }
  }, [key, state]);

  return [state, dispatch];
};