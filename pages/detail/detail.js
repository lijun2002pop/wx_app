// pages/detail/detail.js
const app = getApp()

Page({
  data: {
    item: null,
    loading: true,
    isRecommended: false,
    isFavorited: false,
    comments: [],
    commentInput: '',
    isLoggedIn: false
  },

  onLoad(options) {
    const id = parseInt(options.id)
    this.loadItemDetail(id)
    this.checkLoginStatus()
  },

  onShow() {
    if (this.data.item) {
      this.checkFavoriteStatus()
    }
  },

  // 检查登录状态
  checkLoginStatus() {
    const userInfo = app.getUserInfo()
    this.setData({
      isLoggedIn: !!userInfo
    })
  },

  loadItemDetail(id) {
    const app = getApp()
    const item = app.getItemById(id)
    
    if (item) {
      // 检查用户是否已经推荐过
      const recommendedItems = this.getRecommendedItems()
      const isRecommended = recommendedItems.includes(id)
      
      // 检查收藏状态
      const isFavorited = app.isFavorited(id)
      
      // 加载评论
      const comments = this.loadComments(id)
      
      this.setData({
        item: item,
        loading: false,
        isRecommended: isRecommended,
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

  // 获取已推荐的物品列表
  getRecommendedItems() {
    try {
      const recommended = wx.getStorageSync('recommended_items')
      return recommended || []
    } catch (e) {
      console.error('获取推荐列表失败:', e)
      return []
    }
  },

  // 保存推荐状态
  saveRecommendedItems(items) {
    try {
      wx.setStorageSync('recommended_items', items)
    } catch (e) {
      console.error('保存推荐列表失败:', e)
    }
  },

  // 切换推荐状态
  toggleRecommend() {
    const { item, isRecommended } = this.data
    const app = getApp()
    const items = app.globalData.items
    
    // 找到物品索引
    const itemIndex = items.findIndex(i => i.id === item.id)
    if (itemIndex === -1) {
      wx.showToast({
        title: '物品不存在',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    // 获取推荐列表
    let recommendedItems = this.getRecommendedItems()
    
    if (isRecommended) {
      // 取消推荐
      items[itemIndex].recommend = Math.max(0, (items[itemIndex].recommend || 0) - 1)
      recommendedItems = recommendedItems.filter(id => id !== item.id)
      
      wx.showToast({
        title: '已取消推荐',
        icon: 'success',
        duration: 1500
      })
    } else {
      // 添加推荐
      items[itemIndex].recommend = (items[itemIndex].recommend || 0) + 1
      recommendedItems.push(item.id)
      
      wx.showToast({
        title: '推荐成功',
        icon: 'success',
        duration: 1500
      })
    }
    
    // 保存推荐列表
    this.saveRecommendedItems(recommendedItems)
    
    // 更新本地存储
    try {
      wx.setStorageSync('good_items', items)
    } catch (e) {
      console.error('保存物品数据失败:', e)
    }
    
    // 更新页面数据
    this.setData({
      'item.recommend': items[itemIndex].recommend,
      isRecommended: !isRecommended
    })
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
    if (!this.data.isLoggedIn) {
      wx.showModal({
        title: '提示',
        content: '收藏功能需要先登录，是否前往登录？',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/profile/profile'
            })
          }
        }
      })
      return
    }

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
    if (!this.data.isLoggedIn) {
      wx.showModal({
        title: '提示',
        content: '评论功能需要先登录，是否前往登录？',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/profile/profile'
            })
          }
        }
      })
      return
    }

    const { commentInput, item, comments } = this.data
    
    if (!commentInput.trim()) {
      wx.showToast({
        title: '请输入评论内容',
        icon: 'none'
      })
      return
    }

    const userInfo = app.getUserInfo()
    const newComment = {
      id: Date.now(),
      content: commentInput.trim(),
      userId: userInfo.userId,
      userName: userInfo.nickName,
      userAvatar: userInfo.avatarUrl,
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

  // ========== 生成海报分享 ==========
  
  // 生成分享海报
  generatePoster() {
    const { item } = this.data
    
    wx.showLoading({
      title: '生成海报中...'
    })

    // 创建画布上下文
    const ctx = wx.createCanvasContext('shareCanvas')
    
    // 画布背景
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 300, 450)
    
    // 绘制商品图片
    wx.getImageInfo({
      src: item.image,
      success: (res) => {
        ctx.drawImage(res.path, 20, 20, 260, 200)
        
        // 绘制标题
        ctx.fillStyle = '#333333'
        ctx.font = 'bold 18px sans-serif'
        ctx.fillText(item.title, 20, 250)
        
        // 绘制价格
        ctx.fillStyle = '#ff4757'
        ctx.font = 'bold 20px sans-serif'
        ctx.fillText(item.price, 20, 280)
        
        // 绘制描述（最多两行）
        ctx.fillStyle = '#666666'
        ctx.font = '14px sans-serif'
        const desc = item.description.substring(0, 50) + '...'
        ctx.fillText(desc, 20, 310)
        
        // 绘制底部提示
        ctx.fillStyle = '#999999'
        ctx.font = '12px sans-serif'
        ctx.fillText('扫码查看详情', 20, 400)
        
        ctx.draw(false, () => {
          wx.canvasToTempFilePath({
            canvasId: 'shareCanvas',
            success: (res) => {
              wx.hideLoading()
              wx.previewImage({
                urls: [res.tempFilePath]
              })
            },
            fail: () => {
              wx.hideLoading()
              wx.showToast({
                title: '生成海报失败',
                icon: 'none'
              })
            }
          })
        })
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({
          title: '生成海报失败',
          icon: 'none'
        })
      }
    })
  }
})