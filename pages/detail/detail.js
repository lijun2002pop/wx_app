// pages/detail/detail.js
const app = getApp()

Page({
  data: {
    item: null,
    loading: true,
    isFavorited: false,
    comments: [],
    commentInput: ''
  },

  onLoad(options) {
    const id = parseInt(options.id)
    this.loadItemDetail(id)
  },

  onShow() {
    if (this.data.item) {
      this.checkFavoriteStatus()
    }
  },

  loadItemDetail(id) {
    const app = getApp()
    // 使用统一的方法获取物品（自动查找本地和网络）
    const item = app.getItemById(id)
    
    if (item) {
      // 检查收藏状态
      const isFavorited = app.isFavorited(id)
      
      // 加载评论
      const comments = this.loadComments(id)
      
      this.setData({
        item: item,
        loading: false,
        isFavorited: isFavorited,
        comments: comments
      })
    } else {
      wx.showToast({
        title: '物品不存在',
        icon: 'error',
        duration: 2000
      })
      
      setTimeout(() => {
        wx.navigateBack()
      }, 2000)
    }
  },

  // 打开购买链接
  openLink() {
    const { item } = this.data
    if (!item.link) {
      wx.showToast({
        title: '暂无购买链接',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    wx.setClipboardData({
      data: item.link,
      success: () => {
        wx.showToast({
          title: '链接已复制',
          icon: 'success',
          duration: 1500
        })
      }
    })
  },

  // 分享功能
  onShareAppMessage() {
    const item = this.data.item
    return {
      title: item.title,
      path: `/pages/detail/detail?id=${item.id}`,
      imageUrl: item.image
    }
  },

  // ========== 收藏功能 ==========
  
  // 检查收藏状态
  checkFavoriteStatus() {
    const isFavorited = app.isFavorited(this.data.item.id)
    this.setData({ isFavorited })
  },

  // 切换收藏状态
  toggleFavorite() {
    const { item, isFavorited } = this.data
    
    if (isFavorited) {
      app.removeFavorite(item.id)
      wx.showToast({
        title: '已取消收藏',
        icon: 'success'
      })
    } else {
      app.addFavorite(item.id)
      wx.showToast({
        title: '收藏成功',
        icon: 'success'
      })
    }
    
    this.setData({
      isFavorited: !isFavorited
    })
  },

  // ========== 评论功能 ==========
  
  // 加载评论
  loadComments(itemId) {
    try {
      const allComments = wx.getStorageSync('item_comments') || {}
      return allComments[itemId] || []
    } catch (e) {
      console.error('加载评论失败:', e)
      return []
    }
  },

  // 保存评论
  saveComments(itemId, comments) {
    try {
      const allComments = wx.getStorageSync('item_comments') || {}
      allComments[itemId] = comments
      wx.setStorageSync('item_comments', allComments)
    } catch (e) {
      console.error('保存评论失败:', e)
    }
  },

  // 评论输入变化
  onCommentInput(e) {
    this.setData({
      commentInput: e.detail.value
    })
  },

  // 提交评论
  submitComment() {
    const { commentInput, item, comments } = this.data
    
    if (!commentInput.trim()) {
      wx.showToast({
        title: '请输入评论内容',
        icon: 'none'
      })
      return
    }

    const newComment = {
      id: Date.now(),
      content: commentInput.trim(),
      date: this.formatDate(new Date())
    }

    const updatedComments = [newComment, ...comments]
    this.saveComments(item.id, updatedComments)
    
    this.setData({
      comments: updatedComments,
      commentInput: ''
    })

    wx.showToast({
      title: '评论成功',
      icon: 'success'
    })
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hour = String(date.getHours()).padStart(2, '0')
    const minute = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hour}:${minute}`
  },

  // 预览图片
  previewImage(e) {
    const { item } = this.data
    const images = item.images || [item.image]
    const current = images[e.detail.index] || images[0]
    
    wx.previewImage({
      current: current,
      urls: images
    })
  }
})