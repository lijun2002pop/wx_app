const { initialItems } = require('./data/initialData.js')

// 缓存管理器
const CacheManager = {
  // 缓存键前缀
  prefix: 'cache_',
  
  // 设置缓存，带过期时间（单位：毫秒）
  set(key, data, expireTime = 3600000) { // 默认1小时
    const cacheData = {
      data: data,
      timestamp: Date.now(),
      expireTime: expireTime
    }
    try {
      wx.setStorageSync(this.prefix + key, cacheData)
    } catch (e) {
      console.error('缓存设置失败:', e)
    }
  },
  
  // 获取缓存
  get(key) {
    try {
      const cacheData = wx.getStorageSync(this.prefix + key)
      if (!cacheData) return null
      
      // 检查是否过期
      if (Date.now() - cacheData.timestamp > cacheData.expireTime) {
        this.remove(key)
        return null
      }
      return cacheData.data
    } catch (e) {
      console.error('缓存读取失败:', e)
      return null
    }
  },
  
  // 删除缓存
  remove(key) {
    try {
      wx.removeStorageSync(this.prefix + key)
    } catch (e) {
      console.error('缓存删除失败:', e)
    }
  },
  
  // 清空所有缓存
  clear() {
    try {
      const keys = wx.getStorageInfoSync().keys
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          wx.removeStorageSync(key)
        }
      })
    } catch (e) {
      console.error('缓存清空失败:', e)
    }
  }
}

App({
  onLaunch() {
    this.initData()
    this.initUserData()
    this.cleanExpiredCache()
  },

  globalData: {
    // 远端数据（所有人可见）
    remoteItems: [],
    // 本地数据（仅自己可见）
    localItems: [],
    // 合并后的数据（用于显示）
    items: [],
    userInfo: null,
    favorites: [],
    cache: CacheManager
  },

  // 清理过期缓存
  cleanExpiredCache() {
    try {
      const keys = wx.getStorageInfoSync().keys
      keys.forEach(key => {
        if (key.startsWith(CacheManager.prefix)) {
          const cacheData = wx.getStorageSync(key)
          if (cacheData && Date.now() - cacheData.timestamp > cacheData.expireTime) {
            wx.removeStorageSync(key)
          }
        }
      })
    } catch (e) {
      console.error('清理过期缓存失败:', e)
    }
  },

  initData() {
    try {
      // 尝试从缓存读取物品列表
      const cachedItems = CacheManager.get('items')
      if (cachedItems && cachedItems.length > 0) {
        this.globalData.items = cachedItems
      } else {
        // 优先从 local_items 读取（发布页保存的位置）
        let savedItems = wx.getStorageSync('local_items')
        // 如果没有，尝试从 good_items 读取（兼容旧数据）
        if (!savedItems || savedItems.length === 0) {
          savedItems = wx.getStorageSync('good_items')
        }
        if (savedItems && savedItems.length > 0) {
          this.globalData.items = savedItems
          // 同步到缓存
          CacheManager.set('items', savedItems, 300000) // 5分钟缓存
        } else {
          this.globalData.items = initialItems
          wx.setStorageSync('local_items', initialItems)
          CacheManager.set('items', initialItems, 300000)
        }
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
      // 更新缓存
      CacheManager.set('items', items, 300000)
      // 清除相关缓存
      CacheManager.remove('search_results')
    } catch (e) {
      console.error('保存到本地存储失败:', e)
    }
    
    return item
  },

  // 带缓存的搜索
  searchItemsWithCache(keyword) {
    keyword = keyword || ''
    const cacheKey = 'search_' + (keyword || 'all')
    
    // 尝试从缓存获取
    const cachedResult = CacheManager.get(cacheKey)
    if (cachedResult) {
      return cachedResult
    }
    
    // 执行搜索
    const items = this.globalData.items || []
    let result = items
    
    if (keyword.trim()) {
      const lowerKeyword = keyword.toLowerCase()
      result = items.filter(item => {
        const titleMatch = item.title && item.title.toLowerCase().includes(lowerKeyword)
        const descMatch = item.description && item.description.toLowerCase().includes(lowerKeyword)
        const categoryMatch = item.category && item.category.toLowerCase().includes(lowerKeyword)
        const tagsMatch = item.tags && item.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
        return titleMatch || descMatch || categoryMatch || tagsMatch
      })
    }
    
    // 缓存搜索结果（2分钟）
    CacheManager.set(cacheKey, result, 120000)
    
    return result
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  },

  // 搜索物品（仅搜索本地）
  searchItems(keyword) {
    keyword = keyword || ''
    const allItems = this.getAllItems()
    
    if (!keyword.trim()) {
      return allItems
    }
    
    const lowerKeyword = keyword.toLowerCase()
    return allItems.filter(item => {
      const titleMatch = item.title && item.title.toLowerCase().includes(lowerKeyword)
      const descMatch = item.description && item.description.toLowerCase().includes(lowerKeyword)
      const categoryMatch = item.category && item.category.toLowerCase().includes(lowerKeyword)
      const tagsMatch = item.tags && item.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
      
      return titleMatch || descMatch || categoryMatch || tagsMatch
    })
  },

  // 根据ID获取物品详情（仅本地数据）
  getItemById(id) {
    // 从本地数据查找
    let item = this.globalData.items.find(item => item.id === id)
    return item
  },

  // 获取所有物品（仅本地，用于搜索）
  getAllItems() {
    return this.globalData.items || []
  },

  // ========== 用户相关方法 ==========
  
  // 初始化用户数据
  initUserData() {
    try {
      const userInfo = wx.getStorageSync('user_info')
      const favorites = wx.getStorageSync('user_favorites')
      
      if (userInfo) {
        this.globalData.userInfo = userInfo
      }
      if (favorites && favorites.length > 0) {
        this.globalData.favorites = favorites
      }
    } catch (e) {
      console.error('读取用户数据失败:', e)
    }
  },

  // 获取用户信息
  getUserInfo() {
    return this.globalData.userInfo
  },

  // 设置用户信息
  setUserInfo(userInfo) {
    this.globalData.userInfo = userInfo
    try {
      wx.setStorageSync('user_info', userInfo)
    } catch (e) {
      console.error('保存用户信息失败:', e)
    }
  },

  // 清除用户信息（退出登录）
  clearUserInfo() {
    this.globalData.userInfo = null
    this.globalData.favorites = []
    try {
      wx.removeStorageSync('user_info')
      wx.removeStorageSync('user_favorites')
    } catch (e) {
      console.error('清除用户数据失败:', e)
    }
  },

  // 获取用户统计数据
  getUserStats() {
    const userInfo = this.globalData.userInfo
    const items = this.globalData.items
    
    if (!userInfo) {
      return {
        publishCount: 0,
        likeCount: 0,
        favoriteCount: 0
      }
    }

    // 统计当前用户发布的内容
    const myItems = items.filter(item => item.userId === userInfo.userId)
    const publishCount = myItems.length
    
    // 统计获赞总数
    const likeCount = myItems.reduce((sum, item) => sum + (item.likes || 0), 0)
    
    // 收藏数
    const favoriteCount = this.globalData.favorites.length

    return {
      publishCount,
      likeCount,
      favoriteCount
    }
  },

  // 获取当前用户的发布列表
  getMyPublishList() {
    const userInfo = this.globalData.userInfo
    if (!userInfo) return []
    
    return this.globalData.items.filter(item => {
      // 如果item没有userId，说明是旧数据，不显示在"我的发布"中
      if (!item.userId) return false
      return item.userId === userInfo.userId
    })
  },

  // 添加收藏
  addFavorite(itemId) {
    const favorites = this.globalData.favorites
    if (!favorites.includes(itemId)) {
      favorites.push(itemId)
      this.globalData.favorites = favorites
      try {
        wx.setStorageSync('user_favorites', favorites)
      } catch (e) {
        console.error('保存收藏失败:', e)
      }
    }
  },

  // 取消收藏
  removeFavorite(itemId) {
    const favorites = this.globalData.favorites
    const index = favorites.indexOf(itemId)
    if (index > -1) {
      favorites.splice(index, 1)
      this.globalData.favorites = favorites
      try {
        wx.setStorageSync('user_favorites', favorites)
      } catch (e) {
        console.error('保存收藏失败:', e)
      }
    }
  },

  // 检查是否已收藏
  isFavorited(itemId) {
    return this.globalData.favorites.includes(itemId)
  },

  // 获取收藏列表
  getFavoriteList() {
    const favorites = this.globalData.favorites
    return this.globalData.items.filter(item => favorites.includes(item.id))
  }
})