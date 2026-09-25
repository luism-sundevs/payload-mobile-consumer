import {useCallback, useEffect, useRef, useState} from 'react';

import {contentAPI} from '../api/content';
import type {CMSPage} from '../types/content';

export const useCMSPage = (slug: string) => {
  const [page, setPage] = useState<CMSPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stale, setStale] = useState(false);

  /**
   * Identifies the request whose result is still wanted.
   *
   * Every load takes a ticket and only commits its result while that ticket is
   * still the current one. A response for a slug the user has already left, or
   * for a screen that has been torn down, is discarded instead of overwriting
   * what is on screen. Without this, whichever request resolves last wins - so
   * a slow Home response landing after the user opened Menu would render Home
   * content on the Menu screen, and a late failure would replace content the
   * user is reading with an error.
   *
   * A ref rather than an AbortController: the request itself is already
   * abortable on timeout inside `contentAPI`, and what needs guarding here is
   * the *commit*, not the network call. Cancelling the fetch as well would also
   * throw away a response that is still worth caching.
   */
  const currentRequest = useRef(0);

  useEffect(
    () => () => {
      // Teardown invalidates every outstanding request.
      currentRequest.current += 1;
    },
    [],
  );

  const load = useCallback(async (refresh = false) => {
    currentRequest.current += 1;
    const ticket = currentRequest.current;
    const isCurrent = () => currentRequest.current === ticket;

    refresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const result = await contentAPI.page(slug);
      if (!isCurrent()) return;
      setPage(result.data);
      setStale(result.stale);
    } catch (reason) {
      if (!isCurrent()) return;
      setError(reason instanceof Error ? reason.message : 'Could not load this page.');
    } finally {
      if (isCurrent()) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  return {page, error, loading, refreshing, reload: () => load(true), stale};
};
