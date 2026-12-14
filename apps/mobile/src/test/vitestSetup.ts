if (typeof globalThis.fetch === 'function') {
  const realFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (url.includes('supabase.co/rest/v1/analytics_events')) {
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return realFetch(input, init);
  }) as typeof globalThis.fetch;
}
