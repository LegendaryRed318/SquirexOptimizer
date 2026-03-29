import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, MessageCircle, TrendingUp, Award, Share2, ThumbsUp, Download, Plus, Send } from 'lucide-react'

interface Post {
  id: string
  author: string
  avatar: string | null
  title?: string
  content: string
  likes: number
  comments: number
  commentCount?: number
  commentsArray?: Comment[]
  shares?: number
  category?: string
  timestamp: string
}

interface Comment {
  id: string
  author: string
  content: string
  timestamp: string
}

interface LeaderboardUser {
  rank: number
  name: string
  points: number
  badge: string
}

export default function CommunityHub() {
  const [posts, setPosts] = useState<Post[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreatePost, setShowCreatePost] = useState(false)
  const [newPostContent, setNewPostContent] = useState('')
  const [newPostAuthor, setNewPostAuthor] = useState('')
  const [creatingPost, setCreatingPost] = useState(false)
  const [activeTab, setActiveTab] = useState<'feed' | 'guides' | 'leaderboard'>('feed')
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set())
  const [commentText, setCommentText] = useState<Record<string, string>>({})

  useEffect(() => {
    fetchCommunityData()
  }, [])

  const fetchCommunityData = async () => {
    try {
      setLoading(true)
      // Fetch posts from backend
      const postsResponse = await fetch('http://localhost:3001/community/feed')
      if (postsResponse.ok) {
        const postsData = await postsResponse.json()
        // Transform backend data to match frontend interface
        const transformedPosts = postsData.map((post: any) => ({
          id: post.id,
          author: post.author,
          avatar: post.avatar,
          title: `Post by ${post.author}`,
          content: post.content,
          likes: post.likes,
          comments: post.comments,
          shares: 0,
          category: 'Community',
          timestamp: new Date(post.timestamp).toLocaleDateString()
        }))
        setPosts(transformedPosts)
      }

      // Fetch leaderboard from backend
      const leaderboardResponse = await fetch('http://localhost:3001/community/leaderboard')
      if (leaderboardResponse.ok) {
        const leaderboardData = await leaderboardResponse.json()
        setLeaderboard(leaderboardData.map((user: any, index: number) => ({
          rank: user.rank,
          name: user.username,
          points: user.score,
          badge: index < 3 ? ['👑', '🥈', '🥉'][index] : '⭐'
        })))
      }
    } catch (error) {
      console.error('Failed to fetch community data:', error)
    } finally {
      setLoading(false)
    }
  }

  const createPost = async () => {
    if (!newPostContent.trim() || !newPostAuthor.trim()) return

    try {
      setCreatingPost(true)
      const response = await fetch('http://localhost:3001/community/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          author: newPostAuthor.trim(),
          content: newPostContent.trim(),
          avatar: null
        }),
      })

      if (response.ok) {
        const newPost = await response.json()
        // Refresh posts to show the new one
        await fetchCommunityData()
        // Reset form
        setNewPostContent('')
        setNewPostAuthor('')
        setShowCreatePost(false)
      } else {
        throw new Error('Failed to create post')
      }
    } catch (error) {
      console.error('Failed to create post:', error)
      alert('Failed to create post. Please try again.')
    } finally {
      setCreatingPost(false)
    }
  }

  const handleLike = async (postId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/community/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const result = await response.json()
        setPosts(prevPosts =>
          prevPosts.map(post =>
            post.id === postId ? { ...post, likes: result.likes } : post
          )
        )
      }
    } catch (error) {
      console.error('Failed to like post:', error)
    }
  }

  const toggleComments = (postId: string) => {
    setExpandedComments(prev => {
      const newSet = new Set(prev)
      if (newSet.has(postId)) {
        newSet.delete(postId)
      } else {
        newSet.add(postId)
        // Fetch comments when expanding
        fetchComments(postId)
      }
      return newSet
    })
  }

  const fetchComments = async (postId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/community/posts/${postId}/comments`)
      if (response.ok) {
        const comments = await response.json()
        setPosts(prevPosts =>
          prevPosts.map(post =>
            post.id === postId ? { ...post, commentsArray: comments } : post
          )
        )
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error)
    }
  }

  const handleAddComment = async (postId: string) => {
    const text = commentText[postId]?.trim()
    if (!text) return

    try {
      const response = await fetch(`http://localhost:3001/community/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          author: 'Anonymous', // In a real app, this would come from auth
          content: text,
        }),
      })

      if (response.ok) {
        const newComment = await response.json()
        setPosts(prevPosts =>
          prevPosts.map(post =>
            post.id === postId
              ? {
                  ...post,
                  commentsArray: [...(post.commentsArray || []), newComment],
                  commentCount: (post.commentCount || 0) + 1
                }
              : post
          )
        )
        setCommentText(prev => ({ ...prev, [postId]: '' }))
      }
    } catch (error) {
      console.error('Failed to add comment:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-indigo-950 to-gray-950 text-gray-100 p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-indigo-500/20 rounded-xl">
            <Users className="w-8 h-8 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Community Hub
            </h1>
            <p className="text-gray-400 mt-1">Share tips, guides, and success stories</p>
          </div>
        </div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
        >
          <div className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-indigo-400" />
              <div>
                <p className="text-2xl font-bold">24.5K</p>
                <p className="text-sm text-gray-400">Active Users</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <MessageCircle className="w-8 h-8 text-purple-400" />
              <div>
                <p className="text-2xl font-bold">1.2K</p>
                <p className="text-sm text-gray-400">Posts Today</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-400" />
              <div>
                <p className="text-2xl font-bold">+18%</p>
                <p className="text-sm text-gray-400">Growth</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-yellow-400" />
              <div>
                <p className="text-2xl font-bold">456</p>
                <p className="text-sm text-gray-400">Top Contributors</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(['feed', 'guides', 'leaderboard'] as const).map((tab) => (
            <motion.button
              key={tab}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </motion.button>
          ))}
        </div>

        {/* Create Post Button */}
        {activeTab === 'feed' && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreatePost(!showCreatePost)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-xl transition-all mb-6"
          >
            <Plus className="w-5 h-5" />
            Create Post
          </motion.button>
        )}

        {/* Create Post Form */}
        {showCreatePost && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-2xl p-6 mb-6"
          >
            <h3 className="text-xl font-bold mb-4">Create New Post</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Your Name</label>
                <input
                  type="text"
                  value={newPostAuthor}
                  onChange={(e) => setNewPostAuthor(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Content</label>
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Share your optimization tips, success stories, or questions..."
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={createPost}
                  disabled={creatingPost || !newPostContent.trim() || !newPostAuthor.trim()}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition-all"
                >
                  <Send className="w-4 h-4" />
                  {creatingPost ? 'Posting...' : 'Post'}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowCreatePost(false)}
                  className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-all"
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4">
            {loading ? (
              <div className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-2xl p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                  <div className="h-20 bg-gray-700 rounded"></div>
                </div>
              </div>
            ) : activeTab === 'feed' && posts.length > 0 ? (
              posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-2xl p-6 hover:border-indigo-500/50 transition-all"
                >
                  {/* Post Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-3xl">{post.avatar || '👤'}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-bold">{post.author}</p>
                        {post.category && (
                          <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded">
                            {post.category}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">{post.timestamp}</p>
                    </div>
                  </div>

                  {/* Post Content */}
                  <h3 className="text-xl font-bold mb-2">{post.title}</h3>
                  <p className="text-gray-300 mb-4">{post.content}</p>

                  {/* Post Actions */}
                  <div className="flex items-center gap-6 text-gray-400">
                    <button
                      onClick={() => handleLike(post.id)}
                      className="flex items-center gap-2 hover:text-indigo-400 transition-colors"
                    >
                      <ThumbsUp className="w-5 h-5" />
                      <span>{post.likes}</span>
                    </button>
                    <button
                      onClick={() => toggleComments(post.id)}
                      className="flex items-center gap-2 hover:text-indigo-400 transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>{post.commentCount || post.comments || 0}</span>
                    </button>
                    <button className="flex items-center gap-2 hover:text-indigo-400 transition-colors">
                      <Share2 className="w-5 h-5" />
                      <span>{post.shares || 0}</span>
                    </button>
                  </div>

                  {/* Comments Section */}
                  {expandedComments.has(post.id) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 pt-4 border-t border-gray-700"
                    >
                      {/* Existing Comments */}
                      <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                        {post.commentsArray?.map((comment) => (
                          <div key={comment.id} className="bg-gray-800/50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-indigo-300">{comment.author}</p>
                              <p className="text-xs text-gray-400">
                                {new Date(comment.timestamp).toLocaleDateString()}
                              </p>
                            </div>
                            <p className="text-gray-300 text-sm">{comment.content}</p>
                          </div>
                        )) || (
                          <p className="text-gray-400 text-sm">No comments yet</p>
                        )}
                      </div>

                      {/* Add Comment Form */}
                      <div className="flex gap-2">
                        <input
                          id={`comment-input-${post.id}`}
                          type="text"
                          value={commentText[post.id] || ''}
                          onChange={(e) => setCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
                          placeholder="Write a comment..."
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                          onKeyPress={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                        />
                        <button
                          onClick={() => handleAddComment(post.id)}
                          disabled={!commentText[post.id]?.trim()}
                          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                        >
                          Post
                        </button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))
            ) : activeTab === 'feed' ? (
              <div className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-2xl p-6 text-center">
                <p className="text-gray-400">No posts yet. Be the first to share something!</p>
              </div>
            ) : null}

            {activeTab === 'leaderboard' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-2xl p-6"
              >
                <h2 className="text-2xl font-bold mb-6">Top Contributors</h2>
                <div className="space-y-3">
                  {loading ? (
                    <div className="animate-pulse space-y-3">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="h-16 bg-gray-700 rounded"></div>
                      ))}
                    </div>
                  ) : leaderboard.length > 0 ? (
                    leaderboard.map((user, index) => (
                      <motion.div
                        key={user.rank}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center gap-4 bg-gray-800/50 rounded-xl p-4"
                      >
                        <div className="text-2xl font-bold text-indigo-400 w-8">
                          #{user.rank}
                        </div>
                        <div className="text-3xl">{user.badge}</div>
                        <div className="flex-1">
                          <p className="font-bold">{user.name}</p>
                          <p className="text-sm text-gray-400">{user.points.toLocaleString()} points</p>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center text-gray-400">
                      <p>No leaderboard data available</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Trending Topics */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-2xl p-6"
            >
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
                Trending Topics
              </h3>
              <div className="space-y-3">
                {['#FPSBoost', '#NetworkOptimization', '#GPUTweaks', '#GameProfiles', '#LowLatency'].map((tag, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-indigo-300 font-semibold">{tag}</span>
                    <span className="text-sm text-gray-400">{Math.floor(Math.random() * 500) + 100} posts</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Popular Downloads */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-900/50 backdrop-blur-xl border border-indigo-500/20 rounded-2xl p-6"
            >
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Download className="w-5 h-5 text-indigo-400" />
                Popular Profiles
              </h3>
              <div className="space-y-3">
                {['Valorant Pro', 'CS2 Ultra', 'Fortnite Balanced'].map((profile, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-gray-800/50 hover:bg-gray-700/50 rounded-lg p-3 text-left transition-all"
                  >
                    <p className="font-semibold">{profile}</p>
                    <p className="text-xs text-gray-400">{Math.floor(Math.random() * 5000) + 1000} downloads</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
