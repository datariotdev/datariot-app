/** @jsxImportSource react */
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../lib/supabase/hooks/useAuth';
import { useComments, type Comment } from '../../lib/supabase/hooks/useComments';

export type DesktopCommentsHandle = { focus: () => void };
type Props = { videoId: string; onCountChange: (count: number) => void };

function Avatar({ comment }: { comment: Comment }) {
    const [failed, setFailed] = useState(false);
    return <span className="dc-avatar" aria-hidden="true">
        {comment.authorName.trim()[0]?.toUpperCase() || '?'}
        {comment.authorAvatar && !failed && <img src={comment.authorAvatar} alt="" onError={() => setFailed(true)} />}
    </span>;
}

export const DesktopComments = forwardRef<DesktopCommentsHandle, Props>(function DesktopComments({ videoId, onCountChange }, ref) {
    const { user } = useAuth();
    const router = useRouter();
    const { comments, loading, posting, error, loaded, fetchComments, postComment, toggleLikeComment, deleteComment } = useComments(videoId, { live: true });
    const input = useRef<HTMLTextAreaElement>(null);
    const signIn = useRef<HTMLButtonElement>(null);
    const [text, setText] = useState('');
    const [reply, setReply] = useState<{ id: string; name: string } | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const count = comments.reduce((total, comment) => total + 1 + (comment.replies?.length || 0), 0);
    useEffect(() => { if (loaded) onCountChange(count); }, [count, loaded, onCountChange]);
    useImperativeHandle(ref, () => ({ focus: () => {
        const target = input.current || signIn.current;
        target?.scrollIntoView({ block: 'nearest' });
        target?.focus({ preventScroll: true });
    } }));
    const send = async (event: React.FormEvent) => {
        event.preventDefault();
        if (posting || !user || !text.trim()) return;
        if (await postComment(text, reply?.id)) {
            setText('');
            if (reply) setExpanded(previous => new Set(previous).add(reply.id));
            setReply(null);
            input.current?.focus({ preventScroll: true });
        }
    };
    const renderComment = (comment: Comment, rootId: string) => <article className="dc-row" key={comment.id}>
        <Avatar comment={comment} />
        <div className="dc-body">
            <div className="dc-byline"><strong title={comment.authorName}>{comment.authorName}</strong></div>
            <p>{comment.content}</p>
            <div className="dc-meta">
                <span>{comment.timestamp}</span>
                <button type="button" disabled={!user || posting} onClick={() => {
                    setReply({ id: rootId, name: comment.authorName });
                    input.current?.focus();
                }}>Reply</button>
                <button type="button" className="dc-like" aria-label={(comment.isLiked ? 'Unlike' : 'Like') + ' comment by ' + comment.authorName}
                    aria-pressed={comment.isLiked} disabled={!user} onClick={() => void toggleLikeComment(comment.id)}>
                    <span aria-hidden="true">✦</span>{comment.likes > 0 && comment.likes}
                </button>
                {user?.id === comment.authorId && <button type="button" className="dc-delete" aria-label={'Delete comment by ' + comment.authorName}
                    onClick={() => setConfirmDelete(comment.id)}><Feather name="trash-2" size={12} color="currentColor" /></button>}
            </div>
            {confirmDelete === comment.id && <div className="dc-confirm">
                <span>Delete this comment?</span>
                <button type="button" onClick={() => { setConfirmDelete(null); void deleteComment(comment.id); }}>Delete</button>
                <button type="button" onClick={() => setConfirmDelete(null)}>Cancel</button>
            </div>}
        </div>
    </article>;
    return <section className="dc-panel" aria-label="Clip comments">
        <style>{css}</style>
        <header className="dc-header"><h2>Conversation <span>{loaded ? count : ''}</span></h2></header>
        <div className="dc-list" aria-busy={loading}>
            {loading && !loaded ? <p className="dc-status" role="status">Loading comments…</p>
                : !comments.length && !error ? <div className="dc-empty"><Feather name="message-circle" size={22} color="currentColor" />
                    <strong>What’s your take?</strong><p>Ask a question or add something the clip missed.</p></div>
                    : comments.map(comment => <div className="dc-thread" key={comment.id}>
                        {renderComment(comment, comment.id)}
                        {!!comment.replies?.length && <div className="dc-replies">
                            <button type="button" className="dc-replies-toggle" aria-expanded={expanded.has(comment.id)} onClick={() => setExpanded(previous => {
                                const next = new Set(previous);
                                if (next.has(comment.id)) next.delete(comment.id); else next.add(comment.id);
                                return next;
                            })}>{expanded.has(comment.id) ? 'Hide replies' : `${comment.replies.length} ${comment.replies.length === 1 ? 'reply' : 'replies'}`}</button>
                            {expanded.has(comment.id) && comment.replies.map(item => renderComment(item, comment.id))}
                        </div>}
                    </div>)}
        </div>
        {error && <div className="dc-error" role="alert"><span>{error}</span>{!loaded && <button type="button" onClick={() => void fetchComments()}>Retry</button>}</div>}
        <form className="dc-form" onSubmit={send}>
            {reply && <div className="dc-reply-to"><span>Replying to {reply.name}</span>
                <button type="button" aria-label="Cancel reply" disabled={posting} onClick={() => setReply(null)}><Feather name="x" size={14} color="currentColor" /></button></div>}
            {user ? <div className="dc-compose">
                <textarea ref={input} value={text} onChange={event => setText(event.target.value)} placeholder={reply ? 'Write a reply…' : 'Add to the conversation…'}
                    aria-label={reply ? 'Write a reply' : 'Write a comment'} rows={2} maxLength={500} disabled={posting}
                    onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(event); } }} />
                <button type="submit" className="dc-send" aria-label={posting ? 'Posting comment' : 'Post comment'} disabled={!text.trim() || posting}>
                    {posting ? <span className="dv-spinner" /> : <Feather name="arrow-up" size={17} color="currentColor" />}
                </button>
            </div> : <button ref={signIn} type="button" className="dc-signin" onClick={() => router.push('/auth/login')}>Sign in to join the conversation <Feather name="arrow-up-right" size={15} color="currentColor" /></button>}
        </form>
    </section>;
});

const css = `
.dc-panel{display:flex;flex-direction:column;flex:1 0 240px;min-height:240px;margin-top:20px;padding-top:18px;border-top:1px solid var(--dv-soft)}
.dc-header{display:flex;align-items:center;justify-content:space-between;flex-shrink:0;margin-bottom:14px}
.dc-header h2{font-size:13px;font-weight:600;letter-spacing:-.15px;margin:0}.dc-header h2 span{color:var(--dv-sub);font-size:11px;font-weight:400;margin-left:7px}
.dc-list{flex:1;min-height:90px;max-height:420px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;padding-right:5px}
.dc-thread+.dc-thread{margin-top:20px}.dc-row{display:flex;gap:10px;align-items:flex-start;animation:dc-enter .18s ease-out}
.dc-avatar{width:30px;height:30px;flex-shrink:0;border-radius:50%;background:var(--dv-soft);color:var(--dv-accent);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;font-size:12px;font-weight:600}
.dc-avatar img{position:absolute;width:100%;height:100%;inset:0;object-fit:cover}.dc-body{flex:1;min-width:0}
.dc-byline{display:flex;min-width:0;margin:1px 0 5px}.dc-byline strong{font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-body p{font-size:13px;line-height:1.55;margin:0;overflow-wrap:anywhere;white-space:pre-wrap}
.dc-meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:6px;color:var(--dv-sub);font-size:10px}
.dc-meta button{font-size:10px!important;padding:5px 0;min-height:26px}.dc-meta button:hover{color:var(--dv-accent)}
.dc-meta .dc-like{display:flex;align-items:center;gap:4px;margin-left:auto;padding:5px!important}.dc-like span{font-size:16px;line-height:1}.dc-like[aria-pressed=true]{color:var(--dv-accent)}
.dc-delete{display:flex;align-items:center;opacity:.55}.dc-delete:hover{opacity:1}.dc-confirm{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:11px;padding:8px 0;color:var(--dv-sub)}
.dc-confirm button{font-size:11px!important;text-decoration:underline}.dc-confirm button:first-of-type{color:var(--dv-accent)}
.dc-replies{margin-left:40px}.dc-replies-toggle{font-size:10px!important;color:var(--dv-accent)!important;padding:7px 0!important}.dc-replies .dc-row{margin-top:10px}.dc-replies .dc-avatar{width:24px;height:24px;font-size:10px}
.dc-empty{padding:12px 10px 24px;color:var(--dv-sub);display:flex;flex-direction:column;align-items:flex-start;gap:10px}
.dc-empty strong{font-size:13px;color:var(--dv-ink);font-weight:500}.dc-empty p{font-size:12px;line-height:1.6;margin:0;max-width:240px}.dc-status{font-size:12px;color:var(--dv-sub);padding:12px 0}
.dc-form{flex-shrink:0;margin-top:16px}.dc-compose{display:flex;gap:8px;align-items:flex-end;background:var(--dv-soft);border-radius:16px;padding:10px}
.dc-compose textarea{resize:none;border:0;background:transparent;color:var(--dv-ink);font:inherit;font-size:12px;line-height:1.6;width:100%;min-width:0;max-height:110px;padding:2px 0 2px 3px;outline:none}
.dc-compose textarea::placeholder{color:var(--dv-sub);opacity:1}.dc-compose:focus-within{box-shadow:0 0 0 2px var(--dv-accent)}
.dc-compose textarea:focus-visible{outline:none}.dc-compose .dc-send{display:flex;align-items:center;justify-content:center;width:30px;height:30px;flex-shrink:0;border-radius:50%;background:var(--dv-accent);color:var(--dv-bg)}
.dc-reply-to{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--dv-accent);padding:0 3px 10px}.dc-reply-to span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dc-reply-to button{display:flex;padding:3px}
.dc-signin{width:100%;padding:14px!important;background:var(--dv-soft)!important;border-radius:14px;font-size:12px!important;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left}
.dc-error{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:11px;line-height:1.5;color:var(--dv-sub);margin-top:10px}.dc-error button{font-size:11px!important;color:var(--dv-accent)!important;padding:6px!important}
@keyframes dc-enter{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.dc-row{animation:none}}
`;
