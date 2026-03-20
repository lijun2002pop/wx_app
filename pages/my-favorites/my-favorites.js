const app = getApp()

Page({
  data: {
    items: []
  },

  onLoad() {
    this.loadFavorites()
  },

  onShow() {
    this.loadFavorites()
  },

  // 加载收藏列表
  loadFavorites() {
    const items = app.getFavoriteList()
    this.setData({
      items: items
    })
  },

  // 跳转到详情页
  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    })
  },

  // 取消收藏
  removeFavorite(e) {
    const id = parseInt(e.currentTarget.dataset.id)
    
    wx.showModal({
      title: '提示',
      content: '确定取消收藏该好物吗？',
      success: (res) => {
        if (res.confirm) {
          app.removeFavorite(id)
          this.loadFavorites()
          wx.showToast({
            title: '已取消收藏',
            icon: 'success'
          })
        }
      }
    })
  },

  // 返回首页
  goToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})
