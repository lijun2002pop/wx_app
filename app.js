const { initialItems } = require('./data/initialData.js')

App({
  onLaunch() {
    this.initData()
  },

  globalData: {
    items: []
  },

  initData() {
    try {
      const savedItems = wx.getStorageSync('good_items')
      if (savedItems && savedItems.length > 0) {
        this.globalData.items = savedItems
      } else {
        this.globalData.items = initialItems
        wx.setStorageSync('good_items', initialItems)
      }
    } catch (e) {
      console.error('读取本地存储失败:', e)
      this.globalData.items = initialItems
    }
  },

  // 添加新物品
  addItem(item) {
    const items = this.globalData.items
    item.id = Date.now()
    item.date = this.formatDate(new Date())
    item.likes = 0
    item.recommend = 0
    
    items.unshift(item)
    this.globalData.items = items
    
    try {
      wx.setStorageSync('good_items', items)
    } catch (e) {
      console.error('保存到本地存储失败:', e)
    }
    
    return item
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  },

  // 搜索物品
  searchItems(keyword) {
    keyword = keyword || ''
    const items = this.globalData.items || []
    
    if (!keyword.trim()) {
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

  // 根据ID获取物品详情
  getItemById(id) {
    return this.globalData.items.find(item => item.id === id)
  }
})