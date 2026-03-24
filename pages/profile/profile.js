const app = getApp()

Page({
  data: {
    userInfo: null,
    avatarUrl: '',
    stats: {
      publishCount: 0,
      favoriteCount: 0,
      totalCount: 0
    }
  },

  onLoad() {
    this.loadUserInfo()
  },

  onShow() {
    this.loadUserInfo()
    this.loadUserStats()
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('user_info') || null
    this.setData({
      userInfo: userInfo,
      avatarUrl: userInfo ? userInfo.avatarUrl : ''
    })
  },

  // 加载用户统计数据
  loadUserStats() {
    const stats = this.getStats()
    this.setData({ stats })
  },

  // 获取统计数据
  getStats() {
    const localItems = wx.getStorageSync('local_items') || []
    const favorites = wx.getStorageSync('user_favorites') || []
    
    // 统计所有标签数量（去重）
    const allTags = new Set()
    localItems.forEach(item => {
      if (item.tags && Array.isArray(item.tags)) {
        item.tags.forEach(tag => allTags.add(tag))
      }
    })
    
    return {
      publishCount: localItems.length,
      favoriteCount: favorites.length,
      tagCount: allTags.size
    }
  },

  // 跳转到我的记录
  goToMyPublish() {
    wx.navigateTo({
      url: '/pages/my-publish/my-publish'
    })
  },

  // 跳转到我的收藏
  goToMyFavorites() {
    wx.navigateTo({
      url: '/pages/my-favorites/my-favorites'
    })
  },

  // 数据导出
  exportData() {
    const localItems = wx.getStorageSync('local_items') || []
    
    if (localItems.length === 0) {
      wx.showToast({
        title: '没有数据可导出',
        icon: 'none'
      })
      return
    }
    
    const data = {
      exportTime: new Date().toISOString(),
      version: '1.0',
      items: localItems
    }
    
    const jsonStr = JSON.stringify(data, null, 2)
    
    // 复制到剪贴板
    wx.setClipboardData({
      data: jsonStr,
      success: () => {
        wx.showModal({
          title: '导出成功',
          content: `已导出 ${localItems.length} 条数据到剪贴板，请粘贴保存到安全位置。`,
          showCancel: false
        })
      }
    })
  },

  // 数据导入
  importData() {
    wx.showModal({
      title: '数据导入',
      content: '',
      editable: true,
      placeholderText: '数据导入',
      success: (res) => {
        if (res.confirm && res.content) {
          this.doImport(res.content)
        }
      }
    })
  },

  // 执行导入
  doImport(jsonStr) {
    try {
      const data = JSON.parse(jsonStr)
      
      if (!data.items || !Array.isArray(data.items)) {
        throw new Error('数据格式错误')
      }
      
      const importedItems = data.items
      const localItems = wx.getStorageSync('local_items') || []
      
      // 合并数据，避免重复（根据id判断）
      const existingIds = new Set(localItems.map(item => item.id))
      const newItems = importedItems.filter(item => !existingIds.has(item.id))
      
      // 合并并保存
      const mergedItems = [...localItems, ...newItems]
      wx.setStorageSync('local_items', mergedItems)
      
      // 更新全局数据
      app.globalData.items = mergedItems
      
      // 刷新统计
      const stats = this.getStats()
      this.setData({ stats })
      
      wx.showModal({
        title: '导入成功',
        content: `成功导入 ${newItems.length} 条新数据，跳过 ${importedItems.length - newItems.length} 条重复数据。`,
        showCancel: false
      })
    } catch (e) {
      console.error('导入失败:', e)
      wx.showToast({
        title: '数据格式错误',
        icon: 'error'
      })
    }
  },

  // 跳转到首页
  goToHome() {
    wx.navigateBack()
  },

  // 跳转到关于页面
  goToAbout() {
    wx.navigateTo({
      url: '/pages/about/about'
    })
  },

  // 清空所有数据
  clearAllData() {
    wx.showModal({
      title: '清空',
      content: '确定清空当前账号？',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          // 执行清空
          wx.removeStorageSync('local_items')
          wx.removeStorageSync('user_info')
          wx.removeStorageSync('cache_items')
          wx.removeStorageSync('item_comments')
          wx.removeStorageSync('user_favorites')
          
          // 更新全局数据
          app.globalData.items = []
          
          // 刷新统计
          const stats = this.getStats()
          this.setData({ stats })
          
          wx.showToast({
            title: '数据已清空',
            icon: 'success'
          })
        }
      }
    })
  },

  // 点击昵称 - 修改昵称
  onNicknameTap() {
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新昵称',
      success: (res) => {
        if (res.confirm && res.content) {
          this.updateNickname(res.content)
        }
      }
    })
  },

  // 更新昵称 - 保存到本地
  updateNickname(newNickname) {
    if (!newNickname.trim()) {
      wx.showToast({
        title: '昵称不能为空',
        icon: 'none'
      })
      return
    }
    
    // 获取当前用户信息
    let userInfo = wx.getStorageSync('user_info') || {}
    
    // 更新昵称
    userInfo.nickName = newNickname.trim()
    
    // 保存到本地存储
    wx.setStorageSync('user_info', userInfo)
    
    // 更新页面显示
    this.setData({
      userInfo: userInfo
    })
    
    wx.showToast({
      title: '昵称已更新',
      icon: 'success'
    })
  }
})
