// pages/publish/publish.js
const app = getApp()

Page({
  data: {
    formData: {
      title: '',
      description: '',
      price: '',
      link: '',
      tags: [],
      images: [],
      scope: 'local'  // local 或 remote
    },
    maxImages: 6,
    maxTags: 5,
    tagInput: '',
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
    
    // 恢复缓存的表单数据
    this.loadFormData()
  },

  // 加载缓存的表单数据
  loadFormData() {
    try {
      const cached = wx.getStorageSync('draft_form_data')
      if (cached) {
        console.log('恢复缓存数据:', cached)
        this.setData({
          formData: Object.assign({}, this.data.formData, cached)
        })
      }
    } catch (e) {
      console.error('读取缓存失败:', e)
    }
  },

  // 保存表单数据到缓存
  saveFormData() {
    try {
      const { title, description, price, link, tags, images } = this.data.formData
      wx.setStorageSync('draft_form_data', {
        title,
        description,
        price,
        link,
        tags,
        images
      })
      console.log('表单数据已缓存')
    } catch (e) {
      console.error('保存缓存失败:', e)
    }
  },

  onShow() {
    // 页面显示时重置活动字段
    this.setData({
      activeField: null
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        // 如果没有上一页，跳转到首页
        wx.switchTab({
          url: '/pages/index/index'
        })
      }
    })
  },

  // 切换发布范围
  onScopeChange(e) {
    const scope = e.currentTarget.dataset.scope
    this.setData({
      'formData.scope': scope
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
    
    // 自动保存缓存
    this.saveFormData()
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

  // 标签输入框失去焦点时添加标签
  onTagInputBlur() {
    const { tagInput } = this.data
    if (tagInput && tagInput.trim()) {
      this.addTag()
    }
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
      'formData.tags': tags.concat([tagInput.trim()]),
      tagInput: ''
    })
    
    // 保存缓存
    this.saveFormData()
  },

  // 删除标签
  deleteTag(e) {
    const index = e.currentTarget.dataset.index
    const tags = this.data.formData.tags
    
    tags.splice(index, 1)
    
    this.setData({
      'formData.tags': tags
    })
    
    // 保存缓存
    this.saveFormData()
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
    const images = this.data.formData.images
    const maxImages = this.data.maxImages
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
        // 直接使用原图，不压缩
        const tempFiles = res.tempFiles.slice(0, remaining)
        const newImages = tempFiles.map(f => f.tempFilePath)
        
        this.setData({
          'formData.images': images.concat(newImages)
        })
        
        
        // 保存缓存
        this.saveFormData()
      },
      fail: (err) => {
        console.error('选择图片失败:', err)
        wx.showToast({
          title: '选择失败',
          icon: 'none'
        })
      }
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
    
    // 保存缓存
    this.saveFormData()
  },

  // 提交表单
  async submitForm() {
    const formData = this.data.formData
    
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
    const itemData = {
      // 基础信息
      id: Date.now(),
      title: formData.title,
      description: formData.description,
      price: formData.price,
      link: formData.link,
      // 图片
      image: formData.images.length > 0 ? formData.images[0] : defaultImage,
      images: formData.images.length > 0 ? formData.images : [defaultImage],
      // 分类标签
      category: formData.tags.length > 0 ? formData.tags[0] : '其他',
      tags: formData.tags.length > 0 ? formData.tags : ['其他'],
      // 时间
      date: now.toISOString().split('T')[0],
      // 来源标记
      source: 'local'
    }
    
    try {
      // 仅保存到本地
      const localItems = wx.getStorageSync('local_items') || []
      localItems.unshift(itemData)
      wx.setStorageSync('local_items', localItems)
      
      // 更新全局数据
      app.globalData.items = localItems
      
      // 显示成功提示
      wx.showToast({
        title: '保存成功',
        icon: 'success',
        duration: 1500
      })
      
      // 清除缓存
      wx.removeStorageSync('draft_form_data')
      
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
    } catch (e) {
      console.error('发布失败:', e)
      wx.showToast({
        title: '发布失败，请重试',
        icon: 'none'
      })
      this.setData({ submitting: false })
    }
  },

  // 验证表单
  validateForm(formData) {
    if (!formData.title.trim()) {
      wx.showToast({
        title: '请输入标题',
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
        images: [],
        scope: this.data.formData.scope
      },
      tagInput: ''
    })
    
    // 清除缓存
    wx.removeStorageSync('draft_form_data')
  },

  // 返回首页
  goBack() {
    wx.navigateBack()
  }
})