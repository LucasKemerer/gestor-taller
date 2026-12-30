import { useCallback, useEffect, useState } from "react";

type Result<T> =
  | { key: string; status: "ok"; data: T }
  | { key: string; status: "error"; error: unknown };

// `key` identifica el pedido: si cambia, se vuelve a cargar. El fetcher no va en las
// dependencias a propósito: es una función nueva en cada render y la key ya lo identifica.
export function useRemoteData<T>(key: string, fetcher: () => Promise<T>) {
  const [reloads, setReloads] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const requestKey = `${key}:${reloads}`;

  useEffect(() => {
    let ignore = false;
    fetcher()
      .then((data) => {
        if (!ignore) setResult({ key: requestKey, status: "ok", data });
      })
      .catch((error) => {
        if (!ignore) setResult({ key: requestKey, status: "error", error });
      });
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const current = result?.key === requestKey ? result : null;
  const reload = useCallback(() => setReloads((n) => n + 1), []);

  return {
    isLoading: current === null,
    data: current?.status === "ok" ? current.data : null,
    error: current?.status === "error" ? current.error : null,
    reload,
  };
}
