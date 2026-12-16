import { useEffect, useState } from "react";

// loading -> API call -> data, or mock fallback if the call fails.
// `fallback` can be a value or a function returning a value.
export default function useFetch(request, fallback, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null, usingMock: false });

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
  }, deps);

  return state;
}
