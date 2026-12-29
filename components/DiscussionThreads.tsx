"use client";

import { useState, type FormEvent } from "react";
import { ArrowFatUp, ChatText, Minus, Plus } from "@phosphor-icons/react";
import { v1Fetch } from "@/lib/api";

export interface ThreadReply {
  id: string;
  discussion_id: string;
  parent_id?: string | null;
  author_name: string;
  body: string;
  upvotes?: number;
  upvoted_by_me?: boolean;
  created_at: string;
}

export interface ThreadPost {
  id: string;
  title: string;
  body: string;
  author_name: string;
  upvotes?: number;
  upvoted_by_me?: boolean;
  replies?: ThreadReply[];
  created_at: string;
}

function ReplyNode({
  reply,
  allReplies,
  depth,
  canInteract,
  onReply,
  onUpvote,
}: {
  reply: ThreadReply;
  allReplies: ThreadReply[];
  depth: number;
  canInteract: boolean;
  onReply: (discussionId: string, parentId: string, body: string) => Promise<void>;
  onUpvote: (discussionId: string, replyId: string) => Promise<void>;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const children = allReplies.filter((r) => r.parent_id === reply.id);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      await onReply(reply.discussion_id, reply.id, text.trim());
      setText("");
      setReplying(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={depth > 0 ? "border-l-2 border-[#E5E7EB] pl-3 sm:pl-4" : ""}>
      <div className="rounded-2xl bg-white px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#71717A]">
          <span className="font-semibold text-[#18181B]">
            {reply.author_name || "Member"}
          </span>
          <div className="flex items-center gap-2">
            <span>{new Date(reply.created_at).toLocaleDateString("en-IN")}</span>
            {children.length > 0 && (
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#E5E7EB] text-[#52525B]"
                title={collapsed ? "Expand thread" : "Collapse thread"}
              >
                {collapsed ? <Plus size={10} /> : <Minus size={10} />}
              </button>
            )}
          </div>
        </div>

        {!collapsed && (
          <>
            <p className="mt-1 whitespace-pre-wrap text-xs text-[#18181B]">
              {reply.body}
            </p>
            <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold">
              <button
                type="button"
                disabled={!canInteract}
                onClick={() => onUpvote(reply.discussion_id, reply.id)}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 tabular-nums transition-colors ${
                  reply.upvoted_by_me
                    ? "bg-[#D4F65A] text-[#18181B]"
                    : "bg-[#F3F4F6] text-[#52525B] hover:text-[#18181B]"
                } disabled:opacity-50`}
              >
                <ArrowFatUp
                  size={12}
                  weight={reply.upvoted_by_me ? "fill" : "regular"}
                />
                <span>{reply.upvotes ?? 0}</span>
              </button>

              {canInteract && (
                <button
                  type="button"
                  onClick={() => setReplying((r) => !r)}
                  className="text-[#52525B] hover:text-[#18181B]"
                >
                  Reply
                </button>
              )}
            </div>

            {replying && (
              <form onSubmit={submit} className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  required
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a nested reply..."
                  className="h-8 flex-1 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-3 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-8 items-center rounded-full bg-[#18181B] px-3.5 text-[11px] font-semibold text-white disabled:opacity-50"
                >
                  {busy ? "..." : "Reply"}
                </button>
              </form>
            )}
          </>
        )}
      </div>

      {!collapsed && children.length > 0 && (
        <div className="mt-2 space-y-2">
          {children.map((child) => (
            <ReplyNode
              key={child.id}
              reply={child}
              allReplies={allReplies}
              depth={depth + 1}
              canInteract={canInteract}
              onReply={onReply}
              onUpvote={onUpvote}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function DiscussionThreads({
  basePath,
  posts,
  canPost,
  loginHint,
  onReload,
}: {
  basePath: string;
  posts: ThreadPost[];
  canPost: boolean;
  loginHint?: string;
  onReload: () => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [topReplyText, setTopReplyText] = useState<Record<string, string>>({});
  const [openReplyBox, setOpenReplyBox] = useState<Record<string, boolean>>({});
  const [collapsedPosts, setCollapsedPosts] = useState<Record<string, boolean>>({});

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setPosting(true);
    setErr(null);
    try {
      await v1Fetch(basePath, {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), body: body.trim() }),
      });
      setTitle("");
      setBody("");
      await onReload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Could not start discussion");
    } finally {
      setPosting(false);
    }
  };

  const handleReply = async (
    discussionId: string,
    parentId: string | null,
    replyBody: string
  ) => {
    setErr(null);
    await v1Fetch(`${basePath}/${discussionId}/replies`, {
      method: "POST",
      body: JSON.stringify({ body: replyBody, parent_id: parentId }),
    });
    await onReload();
  };

  const handleUpvote = async (discussionId: string, replyId?: string) => {
    setErr(null);
    const qs = replyId ? `?reply_id=${encodeURIComponent(replyId)}` : "";
    await v1Fetch(`${basePath}/${discussionId}/upvote${qs}`, {
      method: "POST",
    });
    await onReload();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#18181B]">
          <ChatText size={18} weight="duotone" />
          <span>Discussions ({posts.length})</span>
        </h2>
      </div>

      {err && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {err}
        </div>
      )}

      {canPost ? (
        <form onSubmit={handleCreatePost} className="space-y-2.5">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Start a discussion thread..."
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] px-3.5 py-2 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
          />
          <textarea
            rows={2}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share a question, feedback, or topic..."
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] px-3.5 py-2 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
          />
          <button
            type="submit"
            disabled={posting}
            className="inline-flex h-9 items-center rounded-full bg-[#18181B] px-4 text-xs font-semibold text-white disabled:opacity-50"
          >
            {posting ? "Posting..." : "Post Thread"}
          </button>
        </form>
      ) : (
        loginHint && <p className="text-xs text-[#6B7280]">{loginHint}</p>
      )}

      {posts.length === 0 ? (
        <p className="text-xs text-[#6B7280]">
          No discussions yet. Start the first thread!
        </p>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => {
            const allReplies = post.replies || [];
            const topReplies = allReplies.filter((r) => !r.parent_id);
            const isCollapsed = Boolean(collapsedPosts[post.id]);

            return (
              <div
                key={post.id}
                className="rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4"
              >
                <div className="flex items-start gap-3">
                  {/* Reddit-style Upvote Column */}
                  <button
                    type="button"
                    disabled={!canPost}
                    onClick={() => handleUpvote(post.id)}
                    className={`flex shrink-0 flex-col items-center rounded-xl px-2 py-1.5 text-[11px] font-bold tabular-nums transition-colors ${
                      post.upvoted_by_me
                        ? "bg-[#D4F65A] text-[#18181B]"
                        : "bg-white text-[#52525B] hover:text-[#18181B]"
                    } disabled:opacity-50`}
                  >
                    <ArrowFatUp
                      size={14}
                      weight={post.upvoted_by_me ? "fill" : "regular"}
                    />
                    <span>{post.upvotes ?? 0}</span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#18181B]">
                        {post.title}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedPosts((prev) => ({
                            ...prev,
                            [post.id]: !isCollapsed,
                          }))
                        }
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#E5E7EB] bg-white text-[#52525B]"
                      >
                        {isCollapsed ? <Plus size={10} /> : <Minus size={10} />}
                      </button>
                    </div>

                    <p className="mt-0.5 text-[11px] text-[#71717A]">
                      Posted by{" "}
                      <span className="font-semibold text-[#18181B]">
                        {post.author_name || "Member"}
                      </span>{" "}
                      · {new Date(post.created_at).toLocaleDateString("en-IN")} ·{" "}
                      {allReplies.length} replies
                    </p>

                    {!isCollapsed && (
                      <>
                        <p className="mt-2 whitespace-pre-wrap text-xs text-[#3F3F46]">
                          {post.body}
                        </p>

                        {canPost && (
                          <div className="mt-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenReplyBox((prev) => ({
                                  ...prev,
                                  [post.id]: !prev[post.id],
                                }))
                              }
                              className="text-[11px] font-semibold text-[#52525B] hover:text-[#18181B]"
                            >
                              Reply to thread
                            </button>
                          </div>
                        )}

                        {openReplyBox[post.id] && (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const val = (topReplyText[post.id] || "").trim();
                              if (!val) return;
                              await handleReply(post.id, null, val);
                              setTopReplyText((prev) => ({
                                ...prev,
                                [post.id]: "",
                              }));
                              setOpenReplyBox((prev) => ({
                                ...prev,
                                [post.id]: false,
                              }));
                            }}
                            className="mt-2.5 flex gap-2"
                          >
                            <input
                              type="text"
                              required
                              value={topReplyText[post.id] || ""}
                              onChange={(e) =>
                                setTopReplyText((prev) => ({
                                  ...prev,
                                  [post.id]: e.target.value,
                                }))
                              }
                              placeholder="Add a comment..."
                              className="h-8 flex-1 rounded-full border border-[#E5E7EB] bg-white px-3.5 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
                            />
                            <button
                              type="submit"
                              className="inline-flex h-8 items-center rounded-full bg-[#18181B] px-3.5 text-[11px] font-semibold text-white"
                            >
                              Comment
                            </button>
                          </form>
                        )}

                        {topReplies.length > 0 && (
                          <div className="mt-3 space-y-2 border-l-2 border-[#D4D4D8] pl-3 sm:pl-4">
                            {topReplies.map((r) => (
                              <ReplyNode
                                key={r.id}
                                reply={r}
                                allReplies={allReplies}
                                depth={1}
                                canInteract={canPost}
                                onReply={(dId, pId, b) =>
                                  handleReply(dId, pId, b)
                                }
                                onUpvote={(dId, rId) => handleUpvote(dId, rId)}
                              />
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
