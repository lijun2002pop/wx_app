// pages/index/index.js
Page({
  data: {
    searchKeyword: '',
    items: [],
    filteredItems: [],
    showEmptyState: false,
    fabExpanded: true,
    fabScrollTimer: null
  },

  onLoad() {
    this.loadItems()
  },

  onShow() {
    // 每次页面显示时重新加载数据，确保数据最新
    this.loadItems()
  },

  onUnload() {
    // 清除定时器
    if (this.data.fabScrollTimer) {
      clearTimeout(this.data.fabScrollTimer)
    }
  },

  onPageScroll() {
    // 滚动时收缩按钮
    if (this.data.fabExpanded) {
      this.setData({
        fabExpanded: false
      })
    }
    
    // 清除之前的定时器
    if (this.data.fabScrollTimer) {
      clearTimeout(this.data.fabScrollTimer)
    }
    
    // 停止滚动1秒后展开按钮
    const timer = setTimeout(() => {
      this.setData({
        fabExpanded: true
      })
    }, 1000)
    
    this.setData({
      fabScrollTimer: timer
    })
  },

  loadItems() {
    const app = getApp()
    const items = app.globalData.items
    this.setData({
      items: items,
      filteredItems: items,
      showEmptyState: items.length === 0
    })
  },

  // 搜索输入处理
  onSearchInput(e) {
    // 确保获取的是字符串值
    let keyword = ''
    if (e.detail) {
      if (typeof e.detail === 'string') {
        keyword = e.detail
      } else if (typeof e.detail.value === 'string') {
        keyword = e.detail.value
      }
    }
    this.setData({
      searchKeyword: keyword
    })
    this.searchItems(keyword)
  },

  // 搜索按钮点击
  onSearchConfirm(e) {
    // 确保获取的是字符串值
    let keyword = this.data.searchKeyword
    if (e.detail) {
      if (typeof e.detail === 'string') {
        keyword = e.detail
      } else if (typeof e.detail.value === 'string') {
        keyword = e.detail.value
      }
    }
    this.searchItems(keyword)
  },

  // 执行搜索
  searchItems(keyword) {
    const app = getApp()
    const filteredItems = app.searchItems(keyword) || []
    
    this.setData({
      filteredItems: filteredItems,
      showEmptyState: filteredItems.length === 0
    })
  },

  // 清空搜索
  clearSearch() {
    this.setData({
      searchKeyword: ''
    })
    this.searchItems('')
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