
import React, { useState, useEffect, useRef } from 'react';
import { User, Post, Attachment } from '../types';
import PostCard from './PostCard';
import { Send, Image as ImageIcon, Paperclip, X, FileText } from 'lucide-react';
import { supabase } from '../supabaseClient';

interface FeedProps {
  currentUser: User;
}

const Feed: React.FC<FeedProps> = ({ currentUser }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          author:profiles!author_id(*),
          comments(
            *,
            author:profiles!author_id(*)
          ),
          post_likes(user_id)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching posts:', error);
        return;
      }

      if (data) {
        const formattedPosts: Post[] = data.map((p: any) => ({
          id: p.id,
          authorId: p.author?.id,
          authorName: p.author?.name || 'Unknown',
          authorDepartment: p.author?.department || '',
          authorPicture: p.author?.profile_picture || '',
          content: p.content,
          likes: p.post_likes.map((pl: any) => pl.user_id),
          comments: p.comments.map((c: any) => ({
            id: c.id,
            authorId: c.author?.id,
            authorName: c.author?.name || 'Unknown',
            authorPicture: c.author?.profile_picture || '',
            content: c.content,
            createdAt: new Date(c.created_at).getTime()
          })).sort((a: any, b: any) => a.createdAt - b.createdAt),
          attachments: p.attachments || [],
          createdAt: new Date(p.created_at).getTime()
        }));
        setPosts(formattedPosts);
      }
    } catch (err) {
      console.error('Exception fetching posts:', err);
    }
  };

  useEffect(() => {
    fetchPosts();

    const channel = supabase
      .channel('public:feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => fetchPosts())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => fetchPosts())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_likes' }, () => fetchPosts())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() && selectedFiles.length === 0) return;

    setIsUploading(true);
    const uploadedAttachments: Attachment[] = [];

    try {
      // Upload files first
      for (const file of selectedFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${currentUser.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('post-attachments')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('post-attachments')
          .getPublicUrl(filePath);

        uploadedAttachments.push({
          type: file.type.startsWith('image/') ? 'image' : 'file',
          url: publicUrl,
          name: file.name,
          mimeType: file.type,
          size: file.size
        });
      }

      const { error } = await supabase
        .from('posts')
        .insert([{
          author_id: currentUser.id,
          content: newPostContent,
          attachments: uploadedAttachments
        }]);

      if (error) throw error;

      setNewPostContent('');
      setSelectedFiles([]);
      // fetchPosts will be triggered by realtime
    } catch (err) {
      console.error('Error creating post:', err);
      alert('Erro ao criar post.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleLikePost = async (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const isLiked = post.likes.includes(currentUser.id);

    try {
      if (isLiked) {
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .match({ post_id: postId, user_id: currentUser.id });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('post_likes')
          .insert([{ post_id: postId, user_id: currentUser.id }]);
        if (error) throw error;
      }
    } catch (err) {
      console.error('Error handling like:', err);
    }
  };

  const handleAddComment = async (postId: string, commentContent: string) => {
    try {
      const { error } = await supabase
        .from('comments')
        .insert([{
          post_id: postId,
          author_id: currentUser.id,
          content: commentContent
        }]);

      if (error) throw error;
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este post?')) return;

    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId)
        .eq('author_id', currentUser.id);

      if (error) throw error;

      // Optimistic update
      setPosts(posts.filter(p => p.id !== postId));
    } catch (err) {
      console.error('Error deleting post:', err);
      alert('Erro ao excluir post.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Olá, {currentUser.name}!</h1>
        <p className="text-slate-500 dark:text-slate-400">Confira o que está acontecendo na empresa hoje.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Feed Column */}
        <div className="lg:col-span-3 space-y-6">
          {/* Create Post Area */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <form onSubmit={handleCreatePost} className="p-4">
              <div className="flex gap-4">
                <img
                  src={currentUser.profilePicture || `https://picsum.photos/seed/${currentUser.id}/100`}
                  className="w-10 h-10 rounded-full object-cover"
                  alt="Profile"
                />
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="O que você quer compartilhar com a equipe?"
                  className="flex-1 resize-none bg-slate-50 dark:bg-slate-700 border-none rounded-xl p-3 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 min-h-[100px] outline-none transition-all"
                />
              </div>

              {/* Selected Files Preview */}
              {selectedFiles.length > 0 && (
                <div className="mt-3 ml-14 flex flex-wrap gap-2">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-700 px-3 py-1.5 rounded-lg text-sm text-slate-600 dark:text-slate-300">
                      {file.type.startsWith('image/') ? <ImageIcon size={14} /> : <FileText size={14} />}
                      <span className="truncate max-w-[150px]">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="hidden"
                    multiple
                    accept="image/*,.pdf,.doc,.docx"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    <Paperclip size={18} />
                    <span className="text-sm font-medium">Anexo</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={(!newPostContent.trim() && selectedFiles.length === 0) || isUploading}
                  className="bg-blue-600 text-white px-6 py-2 rounded-xl font-semibold text-sm hover:bg-blue-700 transition-all shadow-md disabled:opacity-50 flex items-center gap-2"
                >
                  {isUploading ? 'Publicando...' : 'Publicar'}
                  <Send size={16} />
                </button>
              </div>
            </form>
          </div>

          {/* Posts Feed */}
          <div className="space-y-6">
            {posts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={currentUser.id}
                onLike={() => handleLikePost(post.id)}
                onComment={(content) => handleAddComment(post.id, content)}
                onDelete={() => handleDeletePost(post.id)}
              />
            ))}
            {posts.length === 0 && (
              <div className="text-center py-10 text-slate-500">
                <p>Nenhum post ainda. Seja o primeiro a postar!</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - Mural de Avisos */}
        <div className="lg:col-span-1">
          <div className="space-y-4 sticky top-6">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
              <h3 className="font-bold text-lg mb-2">Mural de Avisos</h3>
              <p className="text-blue-100 text-sm mb-4">Acompanhe os comunicados importantes do RH e da Diretoria.</p>
              <button className="w-full bg-white/20 hover:bg-white/30 text-white font-medium py-2 rounded-lg transition-colors backdrop-blur-sm">
                Ver Mural
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Feed;
