// pages/edit/edit.js
Page({
  data: {
    itemId: null,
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
    submitting: false,
    pageLoaded: false,
    activeField: null
  },

  onLoad(options) {
    const id = parseInt(options.id)
    if (!id) {
      wx.showToast({
        title: '参数错误',
        icon: 'error'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }
    
    this.setData({ itemId: id })
    this.loadItemData(id)
    
    // 页面加载动画
    setTimeout(() => {
      this.setData({
        pageLoaded: true
      })
    }, 100)
  },

  // 加载物品数据
  loadItemData(id) {
    const app = getApp()
    const item = app.getItemById(id)
    
    if (!item) {
      wx.showToast({
        title: '物品不存在',
        icon: 'error'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }
    
    this.setData({
      formData: {
        title: item.title || '',
        description: item.description || '',
        price: item.price || '',
        link: item.link || '',
        tags: item.tags || [],
        images: item.images || []
      }
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  },

  // 输入框聚焦
  onInputFocus(e) {
    const field = e.currentTarget.dataset.field
    this.setActiveField(field)
  },

  // 输入框失焦
  onInputBlur() {
    this.clearActiveField()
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

  // 文本域聚焦
  onTextareaFocus() {
    this.setActiveField('description')
  },

  // 文本域失焦
  onTextareaBlur() {
    this.clearActiveField()
  },

  // 输入变化
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    
    this.setData({
      [`formData.${field}`]: value
    })
  },

  // 标签输入变化
  onTagInputChange(e) {
    this.setData({
      tagInput: e.detail.value
    })
  },

  // 添加标签
  addTag() {
    const { tagInput } = this.data
    const { tags, maxTags } = this.data.formData
    
    if (!tagInput || !tagInput.trim()) {
      return
    }
    
    if (tags.length >= maxTags) {
      wx.showToast({
        title: `最多添加${maxTags}个标签`,
        icon: 'none'
      })
      return
    }
    
    if (tags.includes(tagInput.trim())) {
      wx.showToast({
        title: '标签已存在',
        icon: 'none'
      })
      return
    }
    
    this.setData({
      'formData.tags': [...tags, tagInput.trim()],
      tagInput: ''
    })
  },

  // 标签输入框失去焦点
  onTagInputBlur() {
    const { tagInput } = this.data
    if (tagInput && tagInput.trim()) {
      this.addTag()
    }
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

  // 选择图片
  chooseImage() {
    const { images, maxImages } = this.data.formData
    const remainCount = maxImages - images.length
    
    if (remainCount <= 0) {
      wx.showToast({
        title: `最多添加${maxImages}张图片`,
        icon: 'none'
      })
      return
    }
    
    wx.chooseMedia({
      count: remainCount,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newImages = res.tempFiles.map(file => file.tempFilePath)
        this.setData({
          'formData.images': [...images, ...newImages]
        })
      }
    })
  },

  // 预览图片
  previewImage(e) {
    const src = e.currentTarget.dataset.src
    const { images } = this.data.formData
    
    wx.previewImage({
      current: src,
      urls: images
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

  // 验证表单
  validateForm(formData) {
    if (!formData.title || !formData.title.trim()) {
      wx.showToast({
        title: '请输入标题',
        icon: 'none'
      })
      return false
    }
    
    return true
  },

  // 提交表单
  submitForm() {
    const formData = this.data.formData
    const { itemId } = this.data
    
    // 验证表单
    if (!this.validateForm(formData)) {
      return
    }
    
    this.setData({
      submitting: true
    })
    
    // 使用第一张图片作为主图
    const defaultImage = '/images/empty.png'
    const now = new Date()
    
    try {
      // 从本地存储获取数据
      const localItems = wx.getStorageSync('local_items') || []
      
      // 找到要编辑的物品索引
      const itemIndex = localItems.findIndex(item => item.id === itemId)
      
      if (itemIndex === -1) {
        wx.showToast({
          title: '物品不存在',
          icon: 'error'
        })
        this.setData({ submitting: false })
        return
      }
      
      // 更新物品数据
      const updatedItem = {
        ...localItems[itemIndex],
        title: formData.title,
        description: formData.description,
        price: formData.price,
        link: formData.link,
        image: formData.images.length > 0 ? formData.images[0] : defaultImage,
        images: formData.images.length > 0 ? formData.images : [defaultImage],
        category: formData.tags.length > 0 ? formData.tags[0] : '其他',
        tags: formData.tags.length > 0 ? formData.tags : ['其他'],
        date: now.toISOString().split('T')[0]
      }
      
      // 更新数组
      localItems[itemIndex] = updatedItem
      
      // 保存到本地存储
      wx.setStorageSync('local_items', localItems)
      
      // 更新全局数据
      const app = getApp()
      app.globalData.items = localItems
      
      // 显示成功提示
      wx.showToast({
        title: '保存成功',
        icon: 'success',
        duration: 1500
      })
      
      // 延迟返回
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
    } catch (e) {
      console.error('保存失败:', e)
      wx.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      })
      this.setData({ submitting: false })
    }
  }
})
