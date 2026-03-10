// pages/detail/detail.js
Page({
  data: {
    item: null,
    loading: true,
    isRecommended: false
  },

  onLoad(options) {
    const id = parseInt(options.id)
    this.loadItemDetail(id)
  },

  loadItemDetail(id) {
    const app = getApp()
    const item = app.getItemById(id)
    
    if (item) {
      // 检查用户是否已经推荐过
      const recommendedItems = this.getRecommendedItems()
      const isRecommended = recommendedItems.includes(id)
      
      this.setData({
        item: item,
        loading: false,
        isRecommended: isRecommended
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
  }
})