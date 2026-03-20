// pages/publish/publish.js
Page({
  data: {
    formData: {
      title: '',
      description: '',
      price: '',
      link: '',
      tags: [],
      images: []
    },
    maxImages: 4,
    maxTags: 5,
    tagInput: '',
    showCategoryPicker: false,
    submitting: false,
    pageLoaded: false,
    activeField: null
  },

  onLoad() {
    // 页面加载动画
    setTimeout(() => {
      this.setData({
        pageLoaded: true
      })
    }, 100)
  },

  onShow() {
    // 页面显示时重置活动字段
    this.setData({
      activeField: null
    })
  },

  // 设置活动字段
  setActiveField(field) {
    this.setData({
      activeField: field
    })
  },

  // 清除活动字段
  clearActiveField() {
    this.setData({
      activeField: null
    })
  },

  // 输入框变化处理
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    let value = ''
    
    if (e.detail) {
      if (typeof e.detail === 'string') {
        value = e.detail
      } else if (typeof e.detail.value === 'string') {
        value = e.detail.value
      }
    }
    
    this.setData({
      [`formData.${field}`]: value
    })
  },

  // 输入框获得焦点
  onInputFocus(e) {
    const field = e.currentTarget.dataset.field
    this.setActiveField(field)
  },

  // 输入框失去焦点
  onInputBlur(e) {
    this.clearActiveField()
  },

  // 文本域获得焦点
  onTextareaFocus(e) {
    const field = e.currentTarget.dataset.field
    this.setActiveField(field)
  },

  // 文本域失去焦点
  onTextareaBlur(e) {
    this.clearActiveField()
  },

  // 标签输入变化
  onTagInputChange(e) {
    let value = ''
    
    if (e.detail) {
      if (typeof e.detail === 'string') {
        value = e.detail
      } else if (typeof e.detail.value === 'string') {
        value = e.detail.value
      }
    }
    
    this.setData({
      tagInput: value
    })
  },

  // 标签输入获得焦点
  onTagFocus() {
    this.setActiveField('tags')
  },

  // 标签输入失去焦点
  onTagBlur() {
    this.clearActiveField()
  },

  // 添加标签
  addTag() {
    const { tagInput } = this.data
    const { tags, maxTags } = this.data.formData
    
    if (!tagInput || !tagInput.trim()) {
      wx.showToast({
        title: '请输入标签内容',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    if (tags.length >= maxTags) {
      wx.showToast({
        title: `最多添加${maxTags}个标签`,
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    if (tags.includes(tagInput.trim())) {
      wx.showToast({
        title: '标签已存在',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    this.setData({
      'formData.tags': [...tags, tagInput.trim()],
      tagInput: ''
    })
  },

  // 删除标签
  deleteTag(e) {
    const index = e.currentTarget.dataset.index
    const tags = this.data.formData.tags
    
    tags.splice(index, 1)
    
    this.setData({
      'formData.tags': tags
    })
  },

  // 显示分类选择器
  showCategoryPicker() {
    this.setData({
      showCategoryPicker: true
    })
  },

  // 隐藏分类选择器
  hideCategoryPicker() {
    this.setData({
      showCategoryPicker: false
    })
  },

  // 选择分类
  selectCategory(e) {
    const category = e.currentTarget.dataset.category
    this.setData({
      'formData.category': category,
      showCategoryPicker: false
    })
  },

  // 分类选择变化（用于 radio-group）
  onCategoryChange(e) {
    const category = e.detail.value
    this.setData({
      'formData.category': category
    })
  },

  // 选择图片
  chooseImage() {
    const { images, maxImages } = this.data.formData
    const remaining = maxImages - images.length
    
    if (remaining <= 0) {
      wx.showToast({
        title: `最多上传${maxImages}张图片`,
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    wx.chooseMedia({
      count: remaining,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        wx.showLoading({
          title: '图片处理中...'
        })
        
        const tempFiles = res.tempFiles
        const compressTasks = tempFiles.map(file => this.compressImage(file.tempFilePath))
        
        Promise.all(compressTasks).then(compressedPaths => {
          this.setData({
            'formData.images': [...images, ...compressedPaths]
          })
          wx.hideLoading()
        }).catch(() => {
          // 压缩失败使用原图
          this.setData({
            'formData.images': [...images, ...tempFiles.map(f => f.tempFilePath)]
          })
          wx.hideLoading()
        })
      }
    })
  },

  // 压缩图片
  compressImage(src) {
    return new Promise((resolve, reject) => {
      // 先获取图片信息
      wx.getImageInfo({
        src: src,
        success: (imgInfo) => {
          const maxWidth = 1080 // 最大宽度
          const maxHeight = 1080 // 最大高度
          let targetWidth = imgInfo.width
          let targetHeight = imgInfo.height
          
          // 计算压缩后的尺寸
          if (targetWidth > maxWidth || targetHeight > maxHeight) {
            const ratio = Math.min(maxWidth / targetWidth, maxHeight / targetHeight)
            targetWidth = Math.floor(targetWidth * ratio)
            targetHeight = Math.floor(targetHeight * ratio)
          }
          
          // 使用 canvas 压缩图片
          const ctx = wx.createCanvasContext('compressCanvas')
          ctx.drawImage(src, 0, 0, targetWidth, targetHeight)
          ctx.draw(false, () => {
            wx.canvasToTempFilePath({
              canvasId: 'compressCanvas',
              width: targetWidth,
              height: targetHeight,
              destWidth: targetWidth,
              destHeight: targetHeight,
              fileType: 'jpg',
              quality: 0.8, // 压缩质量 0.8
              success: (res) => {
                resolve(res.tempFilePath)
              },
              fail: () => {
                reject()
              }
            })
          })
        },
        fail: () => {
          reject()
        }
      })
    })
  },

  // 预览图片
  previewImage(e) {
    const current = e.currentTarget.dataset.src
    const urls = this.data.formData.images
    
    wx.previewImage({
      current: current,
      urls: urls
    })
  },

  // 删除图片
  deleteImage(e) {
    const index = e.currentTarget.dataset.index
    const images = this.data.formData.images
    
    images.splice(index, 1)
    
    this.setData({
      'formData.images': images
    })
  },

  // 提交表单
  submitForm() {
    const formData = this.data.formData
    
    // 验证表单
    if (!this.validateForm(formData)) {
      return
    }

    // 检查是否登录
    const app = getApp()
    const userInfo = app.getUserInfo()
    if (!userInfo) {
      wx.showModal({
        title: '提示',
        content: '发布内容需要先登录，是否前往登录？',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/profile/profile'
            })
          }
        }
      })
      return
    }
    
    this.setData({
      submitting: true
    })
    
    // 模拟提交过程
    setTimeout(() => {
      // 使用第一张图片作为主图，如果没有图片则使用默认图片
      const defaultImage = 'https://img.freepik.com/free-photo/blank-white-paper-texture-background_23-2148204180.jpg'
      const itemData = {
        ...formData,
        image: formData.images.length > 0 ? formData.images[0] : defaultImage,
        imageList: formData.images.length > 0 ? formData.images : [defaultImage],
        category: formData.tags.length > 0 ? formData.tags[0] : '其他',
        tags: formData.tags.length > 0 ? formData.tags : ['其他'],
        userId: userInfo.userId,
        userName: userInfo.nickName,
        userAvatar: userInfo.avatarUrl
      }
      const newItem = app.addItem(itemData)
      
      // 显示成功提示
      wx.showToast({
        title: '发布成功',
        icon: 'success',
        duration: 1500
      })
      
      // 延迟返回首页
      setTimeout(() => {
        this.setData({
          submitting: false
        })
        
        // 返回首页并刷新
        const pages = getCurrentPages()
        if (pages.length > 1) {
          const prevPage = pages[pages.length - 2]
          prevPage.onShow && prevPage.onShow()
        }
        
        wx.navigateBack()
      }, 1500)
    }, 1000)
  },

  // 验证表单
  validateForm(formData) {
    if (!formData.title.trim()) {
      wx.showToast({
        title: '请输入物品名称',
        icon: 'none',
        duration: 2000
      })
      return false
    }
    
    if (!formData.description.trim()) {
      wx.showToast({
        title: '请输入物品描述',
        icon: 'none',
        duration: 2000
      })
      return false
    }
    
    if (!formData.price.trim()) {
      wx.showToast({
        title: '请输入价格',
        icon: 'none',
        duration: 2000
      })
      return false
    }
    
    return true
  },

  // 重置表单
  resetForm() {
    this.setData({
      formData: {
        title: '',
        description: '',
        price: '',
        link: '',
        tags: [],
        images: []
      },
      tagInput: ''
    })
  },

  // 返回首页
  goBack() {
    wx.navigateBack()
  }
})