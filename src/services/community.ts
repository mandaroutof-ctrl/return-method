/**
 * Community service — forum-style anonymous peer support.
 *
 * Design rules:
 * - Anonymous by default: display names only (ReturnUser#XXXX)
 * - Crisis routing, never silencing: posts are never blocked on crisis
 * - No social pressure mechanics (no upvotes, no reply-count badges)
 */

import { supabase } from './supabase';
import { detectCrisis } from './coach';
import type { CommunityUser, CommunityThread, CommunityPost, CreatePostResult } from '../types';

// ─── DB Row Types ─────────────────────────────────────────

interface CommunityUserRow {
  display_name: string;
}

interface ThreadRow {
  id: string;
  title: string;
  author_id: string | null;
  is_weekly_prompt: boolean;
  is_pinned: boolean;
  created_at: string;
  last_post_at: string;
  community_users: CommunityUserRow[] | null; // Supabase returns joined tables as arrays
  community_posts: { id: string }[] | null;
}

interface PostRow {
  id: string;
  thread_id: string;
  author_id: string | null;
  content: string;
  parent_id: string | null;
  is_deleted: boolean;
  created_at: string;
  community_users: CommunityUserRow[] | null; // Supabase returns joined tables as arrays
}

interface PostReportCountRow {
  report_count: number;
}

// ─── Helpers ─────────────────────────────────────────────

function mapThread(row: ThreadRow): CommunityThread {
  const posts = row.community_posts;
  return {
    id: row.id,
    title: row.title,
    authorId: row.author_id ?? null,
    authorDisplayName: row.community_users?.[0]?.display_name,
    isWeeklyPrompt: row.is_weekly_prompt ?? false,
    isPinned: row.is_pinned ?? false,
    createdAt: row.created_at,
    lastPostAt: row.last_post_at,
    postCount: Array.isArray(posts) ? posts.length : undefined,
  };
}

function mapPost(row: PostRow): CommunityPost {
  return {
    id: row.id,
    threadId: row.thread_id,
    authorId: row.author_id ?? null,
    authorDisplayName: row.community_users?.[0]?.display_name,
    content: row.content,
    parentId: row.parent_id ?? null,
    isDeleted: row.is_deleted ?? false,
    createdAt: row.created_at,
    replies: [],
  };
}

async function getCurrentUserId(): Promise<string | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}

// ─── getOrCreateCommunityUser ─────────────────────────────

export async function getOrCreateCommunityUser(userId: string): Promise<CommunityUser> {
  // Try to find existing record
  const { data: existing, error: fetchError } = await supabase
    .from('community_users')
    .select('id, display_name, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (fetchError) throw fetchError;

  if (existing) {
    return {
      id: existing.id as string,
      displayName: existing.display_name as string,
      createdAt: existing.created_at as string,
    };
  }

  // Generate alias using last 4 chars of userId
  const suffix = userId.slice(-4);
  const displayName = `ReturnUser#${suffix}`;

  // Upsert to handle race conditions
  const { data: created, error: insertError } = await supabase
    .from('community_users')
    .upsert({ id: userId, display_name: displayName }, { onConflict: 'id' })
    .select('id, display_name, created_at')
    .single();

  if (insertError) throw insertError;

  return {
    id: (created as { id: string; display_name: string; created_at: string }).id,
    displayName: (created as { id: string; display_name: string; created_at: string }).display_name,
    createdAt: (created as { id: string; display_name: string; created_at: string }).created_at,
  };
}

// ─── getThreads ───────────────────────────────────────────

export async function getThreads(): Promise<CommunityThread[]> {
  const { data, error } = await supabase
    .from('community_threads')
    .select(`
      id, title, author_id, is_weekly_prompt, is_pinned, created_at, last_post_at,
      community_users ( display_name ),
      community_posts ( id )
    `)
    .order('is_pinned', { ascending: false })
    .order('last_post_at', { ascending: false });

  if (error) throw error;
  if (!data) return [];

  return (data as ThreadRow[]).map(mapThread);
}

// ─── getThread ────────────────────────────────────────────

export async function getThread(threadId: string): Promise<CommunityThread | null> {
  const { data, error } = await supabase
    .from('community_threads')
    .select(`
      id, title, author_id, is_weekly_prompt, is_pinned, created_at, last_post_at,
      community_users ( display_name ),
      community_posts ( id )
    `)
    .eq('id', threadId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return mapThread(data as ThreadRow);
}

// ─── getPosts ─────────────────────────────────────────────

export async function getPosts(threadId: string): Promise<CommunityPost[]> {
  const { data, error } = await supabase
    .from('community_posts')
    .select(`
      id, thread_id, author_id, content, parent_id, is_deleted, created_at,
      community_users ( display_name )
    `)
    .eq('thread_id', threadId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  if (!data) return [];

  const rows = (data as PostRow[]).map(mapPost);

  // Nest replies one level under root posts
  const rootPosts = rows.filter((p) => p.parentId === null);
  const replies = rows.filter((p) => p.parentId !== null);

  for (const root of rootPosts) {
    root.replies = replies.filter((r) => r.parentId === root.id);
  }

  return rootPosts;
}

// ─── createThread ─────────────────────────────────────────

export async function createThread(
  title: string,
  content: string
): Promise<CommunityThread> {
  if (title.trim().length < 3) {
    throw new Error('Thread title must be at least 3 characters');
  }

  const userId = await getCurrentUserId();
  if (userId) {
    await getOrCreateCommunityUser(userId);
  }

  const { data: thread, error: threadError } = await supabase
    .from('community_threads')
    .insert({
      title: title.trim(),
      author_id: userId,
      is_weekly_prompt: false,
      is_pinned: false,
      last_post_at: new Date().toISOString(),
    })
    .select(`
      id, title, author_id, is_weekly_prompt, is_pinned, created_at, last_post_at,
      community_users ( display_name ),
      community_posts ( id )
    `)
    .single();

  if (threadError) throw threadError;

  const threadRow = thread as ThreadRow;

  // Insert the first post (thread body)
  const { error: postError } = await supabase
    .from('community_posts')
    .insert({
      thread_id: threadRow['id'],
      author_id: userId,
      content: content.trim(),
      parent_id: null,
    })
    .single();

  if (postError) throw postError;

  return mapThread(threadRow);
}

// ─── createPost ───────────────────────────────────────────

export async function createPost(
  threadId: string,
  content: string,
  parentId?: string
): Promise<CreatePostResult> {
  const userId = await getCurrentUserId();

  const { data: post, error } = await supabase
    .from('community_posts')
    .insert({
      thread_id: threadId,
      author_id: userId,
      content: content.trim(),
      parent_id: parentId ?? null,
    })
    .select(`
      id, thread_id, author_id, content, parent_id, is_deleted, created_at,
      community_users ( display_name )
    `)
    .single();

  if (error) throw error;

  // Update thread.last_post_at (best-effort — no throw on failure)
  await supabase
    .from('community_threads')
    .update({ last_post_at: new Date().toISOString() })
    .eq('id', threadId);

  // Crisis detection — never blocks insertion
  const crisisDetected = detectCrisis(content);

  return {
    post: mapPost(post as PostRow),
    crisisDetected,
  };
}

// ─── reportPost ───────────────────────────────────────────

export async function reportPost(postId: string, reason: string): Promise<void> {
  const userId = await getCurrentUserId();

  const { error: reportError } = await supabase
    .from('community_reports')
    .insert({ post_id: postId, reporter_id: userId, reason });

  if (reportError) throw reportError;

  // Fetch current report_count then increment
  const { data: postRow } = await supabase
    .from('community_posts')
    .select('report_count')
    .eq('id', postId)
    .single();

  const currentCount = (postRow as PostReportCountRow | null)?.report_count ?? 0;

  await supabase
    .from('community_posts')
    .update({ report_count: currentCount + 1 })
    .eq('id', postId);
}

// ─── deletePost ───────────────────────────────────────────

export async function deletePost(postId: string): Promise<void> {
  // Soft-delete only — RLS enforces ownership
  const { error } = await supabase
    .from('community_posts')
    .update({ is_deleted: true })
    .eq('id', postId);

  if (error) throw error;
}
