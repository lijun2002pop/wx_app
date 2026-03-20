const app = getApp()

Page({
  data: {
    isLoggedIn: false,
    userInfo: null,
    stats: {
      publishCount: 0,
      likeCount: 0,
      favoriteCount: 0
    }
  },

  onLoad() {
    this.checkLoginStatus()
  },

  onShow() {
    this.checkLoginStatus()
    this.loadUserStats()
  },

  // 检查登录状态
  checkLoginStatus() {
    const userInfo = app.getUserInfo()
    this.setData({
      isLoggedIn: !!userInfo,
      userInfo: userInfo
    })
  },

  // 加载用户统计数据
  loadUserStats() {
    const stats = app.getUserStats()
    this.setData({ stats })
  },

  // 登录
  onLogin() {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        const userInfo = res.userInfo
        userInfo.userId = 'USER_' + Date.now().toString().slice(-6)
        
        app.setUserInfo(userInfo)
        
        this.setData({
          isLoggedIn: true,
          userInfo: userInfo
        })

        wx.showToast({
          title: '登录成功',
          icon: 'success'
        })
      },
      fail: () => {
        wx.showToast({
          title: '登录取消',
          icon: 'none'
        })
      }
    })
  },

  // 退出登录
  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.clearUserInfo()
          this.setData({
            isLoggedIn: false,
            userInfo: null,
            stats: {
              publishCount: 0,
              likeCount: 0,
              favoriteCount: 0
            }
          })
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
        }
      }
    })
  },

  // 跳转到我的发布
  goToMyPublish() {
    if (!this.data.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    wx.navigateTo({
      url: '/pages/my-publish/my-publish'
    })
  },

  // 跳转到我的收藏
  goToMyFavorites() {
    if (!this.data.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    wx.navigateTo({
      url: '/pages/my-favorites/my-favorites'
    })
  },

  // 跳转到关于页面
  goToAbout() {
    wx.navigateTo({
      url: '/pages/about/about'
    })
  }
})
