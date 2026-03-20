const app = getApp()

Page({
  data: {
    items: []
  },

  onLoad() {
    this.loadMyItems()
  },

  onShow() {
    this.loadMyItems()
  },

  // 加载我的发布列表
  loadMyItems() {
    const items = app.getMyPublishList()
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

  // 跳转到发布页
  goToPublish() {
    wx.navigateTo({
      url: '/pages/publish/publish'
    })
  }
})
