// pages/detail/detail.js
const app = getApp()

Page({
  data: {
    item: null,
    loading: true,
    isFavorited: false,
    comments: [],
    commentInput: '',
    isShareLink: false // 是否是分享链接
  },

  onLoad(options) {
    const id = parseInt(options.id)
    const shareId = options.share_id
    
    if (shareId) {
      // 分享链接，优先从云端加载
      console.log('加载分享物品详情:', shareId)
      this.setData({ isShareLink: true })
      this.loadShareItemDetail(shareId)
    } else if (id) {
      // 普通链接，从本地加载
      console.log('加载本地物品详情:', id)
      this.setData({ isShareLink: false })
      this.loadItemDetail(id)
    }
  },

  onShow() {
    if (this.data.item) {
      this.checkFavoriteStatus()
    }
  },

  // 加载物品详情（仅本地）
  loadItemDetail(id) {
    const app = getApp()
    // 从本地加载数据
    const localItem = app.getItemById(id)
    
    if (localItem) {
      // 检查收藏状态
      const isFavorited = app.isFavorited(id)
      
      // 加载评论
      const comments = this.loadComments(id)
      
      this.setData({
        item: localItem,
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
  async onShareAppMessage() {
    const item = this.data.item
    // 生成shareId：物品id拼接Date.now()
    const shareId = `${item.id}${Date.now()}`
    await this.uploadImagesToCloud(shareId)
    return {
      title: item.title,
      path: `/pages/detail/detail?share_id=${shareId}`,
      imageUrl: item.image
    }
  },


  // 上传图片到云平台
  async uploadImagesToCloud(shareId) {
    const item = this.data.item
    const app = getApp()

    // 如果已经是云图片，直接返回
    if (item.image && item.image.startsWith('cloud://')) {
      return
    }

    // 使用传入的shareId
    if (!shareId) {
      shareId = `${item.id}${Date.now()}`
    }

    // 确保云开发已初始化
    if (wx.cloud) {
      wx.cloud.init({
        env: 'my-9ghbcr3wad2b0353',
        traceUser: true,
      })  
    }

    wx.showLoading({ title: '生成分享链接中...' })

    try {
      // 上传主图片（如果不是云图片）
      let mainImageFileID = item.image
      if (!mainImageFileID.startsWith('cloud://')) {
        const mainImageResult = await wx.cloud.uploadFile({
          cloudPath: `items/${new Date().toISOString().split('T')[0]}/${shareId}_main.jpg`,
          filePath: mainImageFileID
        })
        mainImageFileID = mainImageResult.fileID
      }

      // 上传图片数组
      const uploadedImages = []
      if (item.images && item.images.length > 0) {
        for (let i = 0; i < item.images.length; i++) {
          const imagePath = item.images[i]
          if (imagePath && !imagePath.startsWith('cloud://')) {
            const result = await wx.cloud.uploadFile({
              cloudPath: `items/${Date.now()}_${item.id}_${i}.jpg`,
              filePath: imagePath
            })
            uploadedImages.push(result.fileID)
          } else {
            uploadedImages.push(imagePath)
          }
        }
      }

      // 创建云存储版本的item用于上传
      const cloudItem = {
        ...item,
        image: mainImageFileID,
        images: uploadedImages.length > 0 ? uploadedImages : item.images,
        shareId: shareId // 添加分享ID
      }


      // 上传到云数据库
      const db = wx.cloud.database()
      await db.collection('items').add({
        data: cloudItem
      })
      
      // 保存分享ID到本地，用于后续分享
      this.setData({
        shareId: shareId
      })

      wx.showToast({ title: '图片上传成功' })
    } catch (e) {
      console.error('上传图片失败:', e)
      wx.showToast({ title: '上传失败', icon: 'error' })
    } finally {
      wx.hideLoading()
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
    if (this.data.isShareLink) {
      wx.showToast({
        title: '分享内容无法收藏',
        icon: 'none'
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
    if (this.data.isShareLink) {
      wx.showToast({
        title: '分享内容无法添加备注',
        icon: 'none'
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
  },

  // 加载分享物品详情（仅云端）
  async loadShareItemDetail(shareId) {
    try {
      // 确保云开发已初始化
      if (wx.cloud) {
        wx.cloud.init({
          env: 'my-9ghbcr3wad2b0353',
          traceUser: true,
        })
      }
      
      // 从云端加载数据
      const db = wx.cloud.database()
      const cloudItem = await db.collection('items').where({
        shareId: shareId
      }).get()
      
      if (cloudItem.data && cloudItem.data.length > 0) {
        // 云端找到数据
        const item = cloudItem.data[0]
        
        // 检查收藏状态
        const isFavorited = app.isFavorited(item.id)
        
        // 加载评论
        const comments = this.loadComments(item.id)
        
        this.setData({
          item: item,
          loading: false,
          isFavorited: isFavorited,
          comments: comments
        })
        return
      }
      
      // 云端未找到
      wx.showToast({
        title: '分享内容不存在',
        icon: 'error',
        duration: 2000
      })
      
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 2000)
    } catch (e) {
      console.error('加载分享失败:', e)
      
      wx.showToast({
        title: '加载失败',
        icon: 'error',
        duration: 2000
      })
      
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 2000)
    }
  }
})