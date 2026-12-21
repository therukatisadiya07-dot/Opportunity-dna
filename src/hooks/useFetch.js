import { useCallback, useEffect, useState } from "react";

// loading -> API call -> data, or mock fallback if the call fails.
// Exposes `refetch` so error banners can retry cleanly.
export default function useFetch(request, fallback, deps = []) {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState({ data: null, loading: true, error: null, usingMock: false });

  const refetch = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    request()
      .then((data) => alive && setState({ data, loading: false, error: null, usingMock: false }))
      .catch((err) => {
        if (!alive) return;
        const mock = typeof fallback === "function" ? fallback() : fallback;
        if (mock) setState({ data: mock, loading: false, error: null, usingMock: true });
        else setState({ data: null, loading: false, error: err.message, usingMock: false });
      });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { ...state, refetch };
}
