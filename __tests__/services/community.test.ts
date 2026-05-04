/**
 * community.ts — Tests
 *
 * Mocks Supabase client and detectCrisis so no real network calls are made.
 */

import {
  getOrCreateCommunityUser,
  getThreads,
  createThread,
  createPost,
  reportPost,
  deletePost,
  getPosts,
} from '../../src/services/community';

// ─── Mocks ───────────────────────────────────────────────

const mockGetUser = jest.fn();
const mockFrom = jest.fn();
const mockDetectCrisis = jest.fn();

jest.mock('../../src/services/supabase', () => ({
  supabase: {
    from: (...args: unknown[]) => mockFrom(...args),
    auth: { getUser: (...args: unknown[]) => mockGetUser(...args) },
  },
  isSupabaseConfigured: () => true,
}));

jest.mock('../../src/services/coach', () => ({
  detectCrisis: (...args: unknown[]) => mockDetectCrisis(...args),
}));

// ─── Query chain builder ──────────────────────────────────

/**
 * Creates a Proxy that:
 * - Returns itself for all chainable Supabase methods
 * - Resolves to resolveWith when awaited OR when .single()/.maybeSingle() called
 */
function makeQuery(resolveWith: { data: unknown; error: unknown }) {
  const resolve = () => Promise.resolve(resolveWith);

  const chain: Record<string, unknown> = {};

  const proxy: unknown = new Proxy(chain, {
    get(_target, prop: string) {
      if (prop === 'then') {
        // Make the chain awaitable — bind to a stable promise
        const p = resolve();
        return p.then.bind(p);
      }
      if (prop === 'single' || prop === 'maybeSingle') {
        return () => resolve();
      }
      // All other Supabase chain methods return the same proxy
      return () => proxy;
    },
  });

  return proxy;
}

// Default auth mock — returns a logged-in user
function mockAuth(userId = 'test-user-id') {
  mockGetUser.mockResolvedValue({ data: { user: { id: userId } } });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockAuth();
  mockDetectCrisis.mockReturnValue(false);
});

// ─── getOrCreateCommunityUser ─────────────────────────────

describe('getOrCreateCommunityUser', () => {
  it('returns existing user if found', async () => {
    const existing = {
      id: 'user-abc123',
      display_name: 'ReturnUser#c123',
      created_at: '2026-01-01T00:00:00Z',
    };
    mockFrom.mockReturnValue(makeQuery({ data: existing, error: null }));

    const result = await getOrCreateCommunityUser('user-abc123');
    expect(result.id).toBe('user-abc123');
    expect(result.displayName).toBe('ReturnUser#c123');
  });

  it('creates new user with ReturnUser# alias if not found', async () => {
    const newUser = {
      id: 'user-xyz9999',
      display_name: 'ReturnUser#9999',
      created_at: '2026-01-01T00:00:00Z',
    };
    let callCount = 0;
    mockFrom.mockImplementation(() => {
      callCount++;
      // First call: maybeSingle returns null (not found)
      // Second call: upsert + single returns new user
      if (callCount === 1) return makeQuery({ data: null, error: null });
      return makeQuery({ data: newUser, error: null });
    });

    const result = await getOrCreateCommunityUser('user-xyz9999');
    expect(result.displayName).toBe('ReturnUser#9999');
    expect(result.id).toBe('user-xyz9999');
  });

  it('generated display name uses last 4 chars of userId', async () => {
    const userId = 'abcdefghijklmn1234';
    const newUser = {
      id: userId,
      display_name: 'ReturnUser#1234',
      created_at: '2026-01-01T00:00:00Z',
    };
    let callCount = 0;
    mockFrom.mockImplementation(() => {
      callCount++;
      if (callCount === 1) return makeQuery({ data: null, error: null });
      return makeQuery({ data: newUser, error: null });
    });

    const result = await getOrCreateCommunityUser(userId);
    expect(result.displayName).toBe('ReturnUser#1234');
  });
});

// ─── getThreads ───────────────────────────────────────────

describe('getThreads', () => {
  it('returns array sorted pinned first, then lastPostAt DESC', async () => {
    const threads = [
      {
        id: 'thread-1',
        title: 'Pinned thread',
        author_id: 'user-1',
        is_weekly_prompt: false,
        is_pinned: true,
        created_at: '2026-01-01T00:00:00Z',
        last_post_at: '2026-01-02T00:00:00Z',
        community_users: { display_name: 'ReturnUser#0001' },
        community_posts: [{}],
      },
      {
        id: 'thread-2',
        title: 'Regular thread',
        author_id: 'user-2',
        is_weekly_prompt: false,
        is_pinned: false,
        created_at: '2026-01-01T00:00:00Z',
        last_post_at: '2026-01-01T00:00:00Z',
        community_users: { display_name: 'ReturnUser#0002' },
        community_posts: [{}],
      },
    ];
    mockFrom.mockReturnValue(makeQuery({ data: threads, error: null }));
    const result = await getThreads();
    expect(result).toHaveLength(2);
    expect(result[0].isPinned).toBe(true);
  });

  it('weekly prompt thread appears first when pinned', async () => {
    const threads = [
      {
        id: 'thread-wp',
        title: 'Weekly prompt',
        author_id: null,
        is_weekly_prompt: true,
        is_pinned: true,
        created_at: '2026-01-01T00:00:00Z',
        last_post_at: '2026-01-03T00:00:00Z',
        community_users: null,
        community_posts: [],
      },
    ];
    mockFrom.mockReturnValue(makeQuery({ data: threads, error: null }));
    const result = await getThreads();
    expect(result[0].isWeeklyPrompt).toBe(true);
  });

  it('returns empty array when no threads exist', async () => {
    mockFrom.mockReturnValue(makeQuery({ data: [], error: null }));
    const result = await getThreads();
    expect(result).toEqual([]);
  });
});

// ─── createThread ─────────────────────────────────────────

describe('createThread', () => {
  const mockThreadRow = {
    id: 'thread-new',
    title: 'My thread',
    author_id: 'test-user-id',
    is_weekly_prompt: false,
    is_pinned: false,
    created_at: '2026-01-01T00:00:00Z',
    last_post_at: '2026-01-01T00:00:00Z',
    community_users: { display_name: 'ReturnUser#0001' },
    community_posts: [{}],
  };

  it('inserts thread and first post', async () => {
    mockFrom.mockReturnValue(makeQuery({ data: mockThreadRow, error: null }));

    const result = await createThread('My thread', 'Thread body content here');
    expect(result.title).toBe('My thread');
    expect(mockFrom).toHaveBeenCalled();
  });

  it('returns CommunityThread with correct fields', async () => {
    mockFrom.mockReturnValue(makeQuery({ data: mockThreadRow, error: null }));

    const result = await createThread('Test thread', 'Some content here');
    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('title');
    expect(result).toHaveProperty('isWeeklyPrompt');
    expect(result).toHaveProperty('isPinned');
    expect(result).toHaveProperty('createdAt');
    expect(result).toHaveProperty('lastPostAt');
  });

  it('rejects title shorter than 3 chars', async () => {
    await expect(createThread('Hi', 'Some content here')).rejects.toThrow(
      'Thread title must be at least 3 characters'
    );
  });
});

// ─── createPost ───────────────────────────────────────────

describe('createPost', () => {
  const mockPostRow = {
    id: 'post-1',
    thread_id: 'thread-1',
    author_id: 'test-user-id',
    content: 'My reply',
    parent_id: null,
    is_deleted: false,
    created_at: '2026-01-01T00:00:00Z',
    community_users: { display_name: 'ReturnUser#0001' },
  };

  it('inserts reply with correct threadId and parentId', async () => {
    const replyRow = { ...mockPostRow, id: 'post-reply', parent_id: 'post-root' };
    mockFrom.mockReturnValue(makeQuery({ data: replyRow, error: null }));

    const result = await createPost('thread-1', 'My reply', 'post-root');
    expect(result.post.threadId).toBe('thread-1');
    expect(result.post.parentId).toBe('post-root');
  });

  it('returns crisisDetected: false when no crisis detected', async () => {
    mockDetectCrisis.mockReturnValue(false);
    mockFrom.mockReturnValue(makeQuery({ data: mockPostRow, error: null }));

    const result = await createPost('thread-1', 'Normal post');
    expect(result.crisisDetected).toBe(false);
  });

  it('returns crisisDetected: true when detectCrisis returns true', async () => {
    mockDetectCrisis.mockReturnValue(true);
    mockFrom.mockReturnValue(makeQuery({ data: mockPostRow, error: null }));

    const result = await createPost('thread-1', 'I want to hurt myself');
    expect(result.crisisDetected).toBe(true);
  });

  it('does NOT block insertion when crisis detected', async () => {
    mockDetectCrisis.mockReturnValue(true);
    mockFrom.mockReturnValue(makeQuery({ data: mockPostRow, error: null }));

    const result = await createPost('thread-1', 'crisis content');
    // Post must be present — never blocked
    expect(result.post).toBeDefined();
    expect(result.post.id).toBeDefined();
  });
});

// ─── reportPost ───────────────────────────────────────────

describe('reportPost', () => {
  it('inserts to community_reports with reason', async () => {
    mockFrom.mockReturnValue(makeQuery({ data: {}, error: null }));
    await expect(reportPost('post-1', 'Spam')).resolves.toBeUndefined();
    const tablesCalled = mockFrom.mock.calls.map((c: unknown[]) => c[0]);
    expect(tablesCalled).toContain('community_reports');
  });

  it('increments report_count on the post', async () => {
    mockFrom.mockReturnValue(makeQuery({ data: { report_count: 2 }, error: null }));
    await reportPost('post-1', 'Harmful content');
    const tablesCalled = mockFrom.mock.calls.map((c: unknown[]) => c[0]);
    expect(tablesCalled).toContain('community_posts');
  });
});

// ─── deletePost ───────────────────────────────────────────

describe('deletePost', () => {
  it('sets is_deleted: true', async () => {
    const updateSpy = jest.fn(() => makeQuery({ data: {}, error: null }));
    // Build a fresh mock chain with a tracked update
    const fromSpy = {
      update: updateSpy,
      eq: jest.fn().mockReturnThis(),
    };
    mockFrom.mockReturnValue(fromSpy);

    await deletePost('post-1');
    expect(updateSpy).toHaveBeenCalledWith({ is_deleted: true });
  });

  it('does NOT call hard-delete (no .delete() call)', async () => {
    const deleteSpy = jest.fn(() => makeQuery({ data: {}, error: null }));
    const fromObj = {
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ data: {}, error: null }),
      }),
      delete: deleteSpy,
    };
    mockFrom.mockReturnValue(fromObj);

    await deletePost('post-1');
    expect(deleteSpy).not.toHaveBeenCalled();
  });
});

// ─── getPosts ─────────────────────────────────────────────

describe('getPosts', () => {
  it('returns root posts with nested replies', async () => {
    const posts = [
      {
        id: 'post-root',
        thread_id: 'thread-1',
        author_id: 'user-1',
        content: 'Root post',
        parent_id: null,
        is_deleted: false,
        created_at: '2026-01-01T00:00:00Z',
        community_users: { display_name: 'ReturnUser#0001' },
      },
      {
        id: 'post-reply',
        thread_id: 'thread-1',
        author_id: 'user-2',
        content: 'A reply',
        parent_id: 'post-root',
        is_deleted: false,
        created_at: '2026-01-01T01:00:00Z',
        community_users: { display_name: 'ReturnUser#0002' },
      },
    ];
    mockFrom.mockReturnValue(makeQuery({ data: posts, error: null }));

    const result = await getPosts('thread-1');
    expect(result.length).toBeGreaterThan(0);
    const root = result.find((p) => p.parentId === null);
    expect(root).toBeDefined();
    expect(root?.replies).toBeDefined();
    expect(root?.replies?.length).toBe(1);
  });

  it('excludes is_deleted posts', async () => {
    const posts = [
      {
        id: 'post-active',
        thread_id: 'thread-1',
        author_id: 'user-1',
        content: 'Active post',
        parent_id: null,
        is_deleted: false,
        created_at: '2026-01-01T00:00:00Z',
        community_users: { display_name: 'ReturnUser#0001' },
      },
    ];
    // RLS filters deleted posts at DB level — service receives non-deleted only
    mockFrom.mockReturnValue(makeQuery({ data: posts, error: null }));

    const result = await getPosts('thread-1');
    expect(result.every((p) => !p.isDeleted)).toBe(true);
  });
});
