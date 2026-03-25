// pages/my-publish/my-publish.js
Page({
  data: {
    items: [],
    filteredItems: [],
    searchKeyword: '',
    loading: false,
    showEmptyState: false
  },

  onLoad() {
    this.loadItems()
  },

  onShow() {
    this.loadItems()
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadItems(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 加载物品列表
  loadItems(callback) {
    this.setData({ loading: true })
    
    try {
      const localItems = wx.getStorageSync('local_items') || []
      
      this.setData({
        items: localItems,
        filteredItems: localItems,
        showEmptyState: localItems.length === 0,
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

  // 编辑物品
  editItem(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/edit/edit?id=${id}`
    })
  },

  // 删除物品
  deleteItem(e) {
    const id = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个好货吗？删除后无法恢复。',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          // 从本地存储删除
          const localItems = wx.getStorageSync('local_items') || []
          const newItems = localItems.filter(item => item.id !== id)
          wx.setStorageSync('local_items', newItems)
          
          // 更新全局数据
          const app = getApp()
          app.globalData.items = newItems
          
          // 刷新列表
          this.loadItems()
          
          wx.showToast({
            title: '已删除',
            icon: 'success'
          })
        }
      }
    })
  },

  // 跳转到发布页
  goToPublish() {
    wx.navigateTo({
      url: '/pages/publish/publish'
    })
  },

  // 搜索输入处理
  onSearchInput(e) {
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
    const filteredItems = this.searchLocalItems(this.data.items, keyword)
    
    this.setData({
      filteredItems: filteredItems,
      showEmptyState: filteredItems.length === 0
    })
  },

  // 本地数据搜索方法
  searchLocalItems(items, keyword) {
    if (!keyword || !keyword.trim()) {
      return items
    }
    
    const lowerKeyword = keyword.toLowerCase()
    return items.filter(item => {
      const titleMatch = item.title && item.title.toLowerCase().includes(lowerKeyword)
      const descMatch = item.description && item.description.toLowerCase().includes(lowerKeyword)
      const categoryMatch = item.category && item.category.toLowerCase().includes(lowerKeyword)
      const tagsMatch = item.tags && item.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
      
      return titleMatch || descMatch || categoryMatch || tagsMatch
    })
  },

  // 清空搜索
  clearSearch() {
    this.setData({
      searchKeyword: ''
    })
    this.searchItems('')
  },

  // 清空所有数据
  clearAllData() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有记录吗？此操作不可恢复！',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          // 从本地存储删除
          wx.removeStorageSync('local_items')
          
          // 更新全局数据
          const app = getApp()
          app.globalData.items = []
          
          // 刷新列表
          this.loadItems()
          
          wx.showToast({
            title: '已清空全部',
            icon: 'success'
          })
        }
      }
    })
  }
})
