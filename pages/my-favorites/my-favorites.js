// pages/my-favorites/my-favorites.js
Page({
  data: {
    items: [],
    loading: false,
    showEmptyState: false
  },

  onLoad() {
    this.loadFavorites()
  },

  onShow() {
    this.loadFavorites()
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadFavorites(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 加载收藏列表
  loadFavorites(callback) {
    this.setData({ loading: true })
    
    try {
      // 获取收藏的物品ID列表
      const favorites = wx.getStorageSync('user_favorites') || []
      
      // 获取所有物品
      const localItems = wx.getStorageSync('local_items') || []
      
      // 筛选出收藏的物品
      const favoriteItems = localItems.filter(item => favorites.includes(item.id))
      
      this.setData({
        items: favoriteItems,
        showEmptyState: favoriteItems.length === 0,
        loading: false
      })
      
      if (callback) callback()
    } catch (e) {
      console.error('加载失败:', e)
      this.setData({ loading: false })
      if (callback) callback()
    }
  },

  // 跳转到详情
  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    })
  },

  // 跳转到首页
  goToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})
