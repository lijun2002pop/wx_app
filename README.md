# 好物分享小程序

一个简洁的好物分享小程序，基于 TDesign 组件库开发，包含主页查看、搜索筛选和发布好物功能。

## 🎨 TDesign 组件库集成

本项目已集成 **TDesign 小程序组件库**，使用了以下组件：

### 核心组件
- **t-button** - 按钮组件（多种主题、尺寸、形状）
- **t-input** - 输入框组件（带清除功能）
- **t-textarea** - 多行文本输入
- **t-grid / t-grid-item** - 宫格布局组件
- **t-tag** - 标签组件
- **t-icon** - 图标组件
- **t-cell / t-cell-group** - 列表项组件
- **t-search** - 搜索框组件
- **t-swiper** - 轮播图组件
- **t-loading** - 加载状态
- **t-empty** - 空状态提示
- **t-dialog** - 对话框
- **t-radio / t-radio-group** - 单选组件

## 功能特性

### 1. 主页功能
- **物品列表展示**：使用 TDesign Grid 宫格组件展示好物（2列布局）
- **搜索功能**：使用 TDesign Search 组件实时搜索
- **点赞功能**：使用 TDesign Icon 组件展示点赞
- **空状态提示**：使用 TDesign Empty 组件
- **发布按钮**：使用 TDesign Button 组件

### 2. 详情页功能
- **图片轮播**：使用 TDesign Swiper 组件
- **信息展示**：使用 TDesign Cell + Tag 组件
- **操作按钮**：使用 TDesign Button + Icon 组件
- **加载状态**：使用 TDesign Loading 组件

### 3. 发布页功能
- **表单输入**：使用 TDesign Input/Textarea 组件
- **分类选择**：使用 TDesign Radio + Dialog 组件
- **表单验证**：必填项验证
- **图片预览**：图片预览区域
- **操作按钮**：使用 TDesign Button 组件

## 技术实现

### TDesign 集成
- 使用 NPM 安装 `tdesign-miniprogram` 组件库
- 全局引入常用组件到 `app.json`
- 使用微信小程序 NPM 构建功能
- 组件样式自动应用

### 数据存储
- 使用微信小程序的本地存储（`wx.setStorageSync`/`wx.getStorageSync`）
- 数据持久化，关闭小程序后数据不丢失
- 初始化时提供示例数据

### 全局状态管理
- 使用 `getApp()` 获取全局应用实例
- 在 `app.js` 中管理全局数据和方法
- 支持添加、搜索、获取详情等操作

### 页面交互
- 使用 TDesign 组件库提供的一致 UI 体验
- 响应式设计，适配不同屏幕尺寸
- 流畅的动画和过渡效果

## 项目结构

```
wxapp/
├── app.js                 # 小程序入口文件，全局数据和方法
├── app.json              # 小程序配置文件（包含 TDesign 组件引入）
├── app.wxss              # 全局样式文件
├── package.json          # NPM 包配置文件
├── package-lock.json     # NPM 包锁定文件
├── build-npm.js          # NPM 构建脚本
├── project.config.json   # 项目配置文件（已启用 NPM 支持）
├── sitemap.json          # 搜索索引配置文件
├── miniprogram_npm/      # TDesign 组件构建目录
│   └── tdesign-miniprogram/
│       ├── button/       # 按钮组件
│       ├── grid/         # 宫格组件
│       ├── input/        # 输入框组件
│       ├── icon/         # 图标组件
│       └── ...           # 其他组件
├── node_modules/         # NPM 依赖包目录
│   └── tdesign-miniprogram/
├── images/               # 图片资源目录
│   └── README.md
└── pages/                # 页面目录
    ├── index/            # 主页（使用 TDesign 组件）
    │   ├── index.js
    │   ├── index.json
    │   ├── index.wxml
    │   └── index.wxss
    ├── detail/           # 详情页（使用 TDesign 组件）
    │   ├── detail.js
    │   ├── detail.json
    │   ├── detail.wxml
    │   └── detail.wxss
    └── publish/          # 发布页（使用 TDesign 组件）
        ├── publish.js
        ├── publish.json
        ├── publish.wxml
        └── publish.wxss
```

## 使用方法

### 1. 在微信开发者工具中打开
1. 打开微信开发者工具
2. 选择"导入项目"
3. 选择本项目的根目录（包含 `project.config.json` 的目录）
4. 使用测试号或已有AppID

### 2. 基本操作流程
1. **浏览好物**：打开小程序即可看到分享的好物列表
2. **搜索筛选**：在搜索框中输入关键词实时筛选
3. **查看详情**：点击任意物品卡片查看完整信息
4. **点赞支持**：在列表页或详情页点击❤️图标点赞
5. **发布好物**：点击"发布好物"按钮，填写表单提交

### 3. 数据管理
- 数据存储在本地，重启小程序后数据依然存在
- 如需清空数据，可在微信开发者工具的"Storage"面板中删除 `good_items` 键值

## 扩展建议

### 1. 图片上传功能
当前使用占位符图片，可扩展为：
- 调用 `wx.chooseImage` 选择本地图片
- 使用云存储或第三方图床服务
- 实现图片压缩和预览
- 使用 TDesign Upload 组件实现上传功能

### 2. 用户系统
- 添加用户登录功能（可使用 TDesign Dialog 实现登录弹窗）
- 用户可管理自己发布的好物
- 收藏功能（使用 TDesign Icon 的收藏图标）

### 3. 分类筛选
- 在主页添加分类筛选标签（使用 TDesign Tab 组件）
- 多分类选择（使用 TDesign Checkbox 组件）
- 价格区间筛选（使用 TDesign Slider 组件）

### 4. 评论功能
- 为每个好物添加评论区域
- 回复功能
- 评论点赞（使用 TDesign Rate 评分组件）

### 5. TDesign 组件扩展
- **消息提示**：使用 `t-toast` 组件替代 `wx.showToast`
- **加载更多**：使用 `t-loading` 组件实现分页加载
- **下拉刷新**：使用 TDesign PullDownRefresh 组件
- **模态框**：使用 `t-dialog` 组件替代原生弹窗
- **步骤条**：使用 `t-steps` 组件优化发布流程
- **评分组件**：使用 `t-rate` 组件实现物品评分

## 注意事项

### TDesign 相关
1. **NPM 构建**：首次使用需在微信开发者工具中点击"工具"->"构建 npm"
2. **组件引入**：新组件需在 `app.json` 的 `usingComponents` 中注册
3. **样式隔离**：TDesign 组件使用 `styleIsolation: "apply-shared"`，样式会影响到页面
4. **事件处理**：TDesign 组件事件名可能与原生组件不同（如 `bind:change` vs `bindinput`）

### 项目相关
1. **图片资源**：当前使用在线占位符图片，实际使用时需替换为真实图片或实现上传功能
2. **数据安全**：本地存储适合演示，生产环境建议使用云数据库
3. **性能优化**：大量数据时可考虑分页加载
4. **用户体验**：可添加加载动画和错误处理

## 开发环境

- 微信开发者工具最新版本
- 微信小程序基础库 2.19.4+
- 支持 ES6+ 语法
- TDesign 小程序组件库 1.5.0+

## TDesign 使用提示

### 1. 添加新组件
```json
// 在 app.json 的 usingComponents 中添加
"t-toast": "tdesign-miniprogram/toast/toast"
```

### 2. 组件事件处理
```xml
<!-- TDesign 组件使用 bind:change -->
<t-input bind:change="onInputChange" />

<!-- 原生组件使用 bindinput -->
<input bindinput="onInputChange" />
```

### 3. 组件样式定制
- 通过 `style` 属性内联样式
- 通过 `class` 属性应用自定义样式
- 通过组件属性定制（如 `theme`、`size`、`shape`）

### 4. 图标使用
TDesign 提供了丰富的图标，可通过 `t-icon` 组件使用：
```xml
<t-icon name="home" size="32rpx" color="#333"></t-icon>
```

## 许可证

本项目仅供学习和演示使用。