import React, { useState } from 'react';
import { Post, Attachment } from '../types';
import { Heart, MessageSquare, MoreHorizontal, Send, Clock, Trash2, FileText, Download } from 'lucide-react';

interface PostCardProps {
  post: Post;
  currentUserId: string;
  onLike: () => void;
  onComment: (content: string) => void;
  onDelete: () => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, currentUserId, onLike, onComment, onDelete }) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const isLiked = post.likes.includes(currentUserId);

  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m atrás`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h atrás`;
    return new Date(timestamp).toLocaleDateString();
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onComment(commentText);
    setCommentText('');
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-all hover:shadow-md">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={post.authorPicture} alt={post.authorName} className="w-10 h-10 rounded-full border border-slate-100 dark:border-slate-600" />
          <div className="flex flex-col">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-none mb-1">{post.authorName}</h3>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              <span className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded uppercase tracking-wide">{post.authorDepartment}</span>
              <span className="flex items-center gap-1">
                <Clock size={10} />
                {formatTime(post.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-1"
          >
            <MoreHorizontal size={20} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-10 py-1 min-w-[140px]">
              {currentUserId === post.authorId ? (
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onDelete();
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors"
                >
                  <Trash2 size={16} />
                  Excluir Post
                </button>
              ) : (
                <div className="px-4 py-2 text-xs text-slate-400 text-center">
                  Sem ações disponíveis
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-2">
        <p className="text-slate-800 dark:text-slate-200 text-[15px] leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>

        {/* Attachments */}
        {post.attachments && post.attachments.length > 0 && (
          <div className="mt-4 grid gap-2">
            {post.attachments.map((att, idx) => (
              <div key={idx}>
                {att.type === 'image' ? (
                  <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-700">
                    <img src={att.url} alt={att.name} className="w-full h-auto max-h-[400px] object-cover" />
                  </div>
                ) : (
                  <a
                    href={att.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-750 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                      <FileText size={20} />
                    </div>
                    <div className="ml-3 flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{att.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{Math.round(att.size / 1024)} KB</p>
                    </div>
                    <Download size={18} className="text-slate-400 group-hover:text-blue-600 dark:text-slate-500 dark:group-hover:text-blue-400" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions Bar */}
      <div className="px-4 py-3 border-t border-slate-50 dark:border-slate-700/50 flex items-center gap-6">
        <button
          onClick={onLike}
          className={`flex items-center gap-2 text-sm font-semibold transition-colors ${isLiked ? 'text-pink-600' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          <Heart size={18} fill={isLiked ? 'currentColor' : 'transparent'} />
          {post.likes.length} Curtidas
        </button>
        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <MessageSquare size={18} />
          {post.comments.length} Comentários
        </button>
      </div>

      {/* Comments Section */}
      {(showComments || post.comments.length > 0) && (
        <div className="bg-slate-50/50 dark:bg-slate-900/50 px-4 py-4 border-t border-slate-100 dark:border-slate-700 space-y-4">
          {/* Comments List */}
          {post.comments.map(comment => (
            <div key={comment.id} className="flex gap-3">
              <img src={comment.authorPicture} alt={comment.authorName} className="w-8 h-8 rounded-full flex-shrink-0" />
              <div className="bg-white dark:bg-slate-700 p-3 rounded-2xl rounded-tl-none border border-slate-200 dark:border-slate-600 shadow-sm flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{comment.authorName}</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">{formatTime(comment.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-snug">{comment.content}</p>
              </div>
            </div>
          ))}

          {/* New Comment Input */}
          <form onSubmit={handleCommentSubmit} className="flex items-center gap-3 mt-4">
            <div className="relative flex-1">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escreva um comentário..."
                className="w-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2 text-sm text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default PostCard;
