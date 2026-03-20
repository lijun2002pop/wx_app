// pages/index/index.js
Page({
  data: {
    searchKeyword: '',
    items: [],
    filteredItems: [],
    showEmptyState: false,
    fabExpanded: true,
    fabScrollTimer: null,
    userInfo: null,
    isRefreshing: false,
    isLoadingMore: false,
    hasMore: true,
    pageSize: 10,
    currentPage: 1,
    scrollTop: 0,
    showBackTop: false
  },

  onLoad() {
    this.loadItems()
    this.loadUserInfo()
  },

  onShow() {
    // 每次页面显示时重新加载数据，确保数据最新
    this.loadItems()
    this.loadUserInfo()
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({ isRefreshing: true })
    
    // 重新加载数据
    this.loadItems()
    this.loadUserInfo()
    
    // 重置分页
    this.setData({
      currentPage: 1,
      hasMore: true
    })
    
    setTimeout(() => {
      this.setData({ isRefreshing: false })
      wx.stopPullDownRefresh()
      wx.showToast({
        title: '刷新成功',
        icon: 'success',
        duration: 1000
      })
    }, 800)
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.isLoadingMore || !this.data.hasMore) return
    
    this.loadMoreItems()
  },

  // 加载更多数据
  loadMoreItems() {
    const { currentPage, pageSize, filteredItems, searchKeyword } = this.data
    
    this.setData({ isLoadingMore: true })
    
    setTimeout(() => {
      const app = getApp()
      const allItems = searchKeyword ? app.searchItems(searchKeyword) : app.globalData.items
      
      const startIndex = currentPage * pageSize
      const endIndex = startIndex + pageSize
      const newItems = allItems.slice(startIndex, endIndex)
      
      if (newItems.length > 0) {
        this.setData({
          filteredItems: [...filteredItems, ...newItems],
          currentPage: currentPage + 1,
          hasMore: endIndex < allItems.length
        })
      } else {
        this.setData({
          hasMore: false
        })
      }
      
      this.setData({ isLoadingMore: false })
    }, 500)
  },

  // 返回顶部
  goToTop() {
    wx.pageScrollTo({
      scrollTop: 0,
      duration: 300
    })
    this.setData({
      showBackTop: false
    })
  },

  // 加载用户信息
  loadUserInfo() {
    const app = getApp()
    const userInfo = app.getUserInfo()
    this.setData({
      userInfo: userInfo
    })
  },

  // 跳转到个人中心
  goToProfile() {
    wx.navigateTo({
      url: '/pages/profile/profile'
    })
  },

  onUnload() {
    // 清除定时器
    if (this.data.fabScrollTimer) {
      clearTimeout(this.data.fabScrollTimer)
    }
  },

  onPageScroll(e) {
    const scrollTop = e.scrollTop
    
    // 控制返回顶部按钮显示/隐藏
    this.setData({
      showBackTop: scrollTop > 500
    })
    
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
    
    // 初始只加载第一页数据
    const pageSize = this.data.pageSize
    const initialItems = items.slice(0, pageSize)
    
    this.setData({
      items: items,
      filteredItems: initialItems,
      showEmptyState: items.length === 0,
      hasMore: items.length > pageSize,
      currentPage: 1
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
    const allFilteredItems = app.searchItems(keyword) || []
    
    // 搜索后只显示第一页
    const pageSize = this.data.pageSize
    const initialItems = allFilteredItems.slice(0, pageSize)
    
    this.setData({
      filteredItems: initialItems,
      showEmptyState: allFilteredItems.length === 0,
      hasMore: allFilteredItems.length > pageSize,
      currentPage: 1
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