import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { parseEvents, type ParseResult } from '@/domain/events';

const EVENTS_URL = 'https://cdn.timeleft.com/frontend-tech-test/mobile-events.json';

async function fetchEvents({ signal }: { signal: AbortSignal }): Promise<unknown> {
  const response = await fetch(EVENTS_URL, { signal });
  if (!response.ok) throw new Error(`Events request failed with HTTP ${response.status}`);
  return response.json();
}

/**
 * The parsed Events feed, cached once and shared by every screen. Refresh is a
 * plain refetch: the CDN ignores query strings (questions.md #12). A failed
 * refetch keeps the last data and sets `isRefetchError`.
 */
export function useEvents({ refetchOnMount = true }: { refetchOnMount?: boolean } = {}) {
  const query = useQuery({ queryKey: ['events'], queryFn: fetchEvents, select: parseEvents, refetchOnMount });
  useParseIssueLog(query.data);
  return query;
}

function useParseIssueLog(result: ParseResult | undefined) {
  useEffect(() => {
    if (!__DEV__ || !result?.issues.length) return;
    console.warn(
      `Events feed: ${result.issues.length} issue(s)\n` +
        result.issues.map((i) => `${i.action} ${i.id ?? `#${i.index}`}: ${i.reason}`).join('\n')
    );
  }, [result]);
}
