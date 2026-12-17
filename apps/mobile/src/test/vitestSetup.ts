if (typeof globalThis.fetch === 'function') {
  const realFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (
      url.includes('/rest/v1/analytics_events') ||
      url.includes('/rest/v1/daily_results') ||
      url.includes('/rest/v1/rpc/daily_submit_result')
    ) {
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    if (
      url.includes('/rest/v1/rpc/get_daily_solve_rate') ||
      url.includes('/rest/v1/rpc/daily_get_leaderboard')
    ) {
      return Promise.resolve(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    }
    return realFetch(input, init);
  }) as typeof globalThis.fetch;
}
