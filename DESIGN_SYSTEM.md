# CRM 系统设计系统 - Apple 风格现代化设计

## 设计理念

本设计系统采用 Apple 设计语言，追求简洁、优雅、现代化的用户体验。

### 核心原则

1. **简洁清晰** - 减少视觉噪音，突出核心内容
2. **层次分明** - 通过阴影、间距、颜色建立清晰的视觉层次
3. **流畅动画** - 使用自然的缓动曲线，提供流畅的交互反馈
4. **一致性** - 统一的设计语言和组件规范

---

## 颜色系统

### 主色调

| 颜色 | 值 | 用途 |
|------|-----|------|
| Blue | `#0071e3` | 主按钮、链接、高亮 |
| Blue Light | `rgba(0, 113, 227, 0.08)` | 背景装饰、选中状态 |

### 功能色

| 颜色 | 值 | 用途 |
|------|-----|------|
| Green | `#34c759` | 成功、完成、积极 |
| Red | `#ff3b30` | 错误、警告、高意向 |
| Orange | `#ff9500` | 警告、中意向 |
| Purple | `#af52de` | 特殊功能、强调 |

### 中性色

| 颜色 | 值 | 用途 |
|------|-----|------|
| Text Primary | `#1d1d1f` | 主要文字 |
| Text Secondary | `#6e6e73` | 次要文字 |
| Text Tertiary | `#86868b` | 提示文字 |
| Text Quaternary | `#aeaeb2` | 禁用文字 |
| Background | `#f5f5f7` | 页面背景 |
| Surface | `#ffffff` | 卡片、面板 |
| Border | `#d2d2d7` | 边框、分割线 |

---

## 字体系统

### 字体栈

```css
-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif
```

### 字号规范

| 级别 | 字号 | 行高 | 字重 | 用途 |
|------|------|------|------|------|
| 3XL | 32px | 40px | 600 | 页面标题 |
| 2XL | 24px | 30px | 600 | 区块标题 |
| XL | 20px | 26px | 600 | 卡片标题 |
| LG | 17px | 24px | 500 | 副标题 |
| Base | 15px | 22px | 400 | 正文 |
| SM | 13px | 18px | 400 | 辅助文字 |
| XS | 12px | 16px | 500 | 标签、徽章 |

### 字间距

所有文字使用负字间距 `-0.016em` 至 `-0.022em`，使文字更紧凑美观。

---

## 圆角系统

| 级别 | 值 | 用途 |
|------|-----|------|
| SM | 8px | 小按钮、输入框 |
| MD | 10px | 默认圆角 |
| LG | 12px | 卡片、面板 |
| XL | 16px | 大卡片 |
| 2XL | 20px | 特大卡片 |
| Full | 9999px | 徽章、头像 |

---

## 阴影系统

| 级别 | 值 | 用途 |
|------|-----|------|
| SM | `0 1px 2px rgba(0,0,0,0.04)` | 轻微悬浮 |
| MD | `0 2px 8px rgba(0,0,0,0.04)` | 默认卡片 |
| LG | `0 4px 16px rgba(0,0,0,0.06)` | 悬浮卡片 |
| XL | `0 8px 32px rgba(0,0,0,0.08)` | 模态框、下拉 |

---

## 组件规范

### 卡片 (Card)

```jsx
<div className="card">
  <div className="card-header">...</div>
  <div className="card-body">...</div>
</div>
```

- 背景：白色
- 圆角：20px
- 边框：1px rgba(210, 210, 215, 0.4)
- 阴影：0 2px 8px rgba(0, 0, 0, 0.04)

### 按钮 (Button)

#### 主要按钮
- 渐变背景：linear-gradient(135deg, #0071e3, #419eff)
- 圆角：10px
- 阴影：0 2px 8px rgba(0, 113, 227, 0.2)
- Hover: 上移 1px，阴影增强

#### 次要按钮
- 背景：#f5f5f7
- 边框：1px #d2d2d7
- 圆角：10px

### 徽章 (Badge)

```jsx
<span className="badge badge-high">高意向</span>
```

- 圆角：9999px
- 内边距：5px 12px
- 字号：12px
- 字重：600

### 输入框 (Input)

- 高度：40px
- 圆角：10px
- 边框：1px #d2d2d7
- Focus: 蓝色边框 + 4px 蓝色光晕

### 表格 (Table)

- 表头背景：rgba(245, 245, 247, 0.5)
- 行高：padding 16px 20px
- Hover: 背景 rgba(245, 245, 247, 0.5)
- 边框：1px rgba(210, 210, 215, 0.25)

---

## 动画系统

### 缓动曲线

```css
cubic-bezier(0.16, 1, 0.3, 1) /* Apple 风格缓动 */
```

### 预设动画

| 名称 | 时长 | 用途 |
|------|------|------|
| fade-in | 0.4s | 淡入 |
| slide-up | 0.5s | 上滑进入 |
| slide-down | 0.35s | 下滑进入 |
| scale-in | 0.3s | 缩放进入 |

---

## 玻璃态效果 (Glass Morphism)

### 侧边栏
```css
background: rgba(255, 255, 255, 0.85);
backdrop-filter: saturate(180%) blur(20px);
```

### 顶栏
```css
background: rgba(255, 255, 255, 0.72);
backdrop-filter: saturate(180%) blur(20px);
```

---

## 间距系统

基础单位：4px

| 级别 | 值 | 用途 |
|------|-----|------|
| 1 | 4px | 最小间距 |
| 2 | 8px | 小组件间距 |
| 3 | 12px | 组件内间距 |
| 4 | 16px | 标准间距 |
| 5 | 20px | 大间距 |
| 6 | 24px | 区块间距 |
| 8 | 32px | 大区块间距 |

---

## 已更新页面

1. ✅ **全局样式** (`globals.css`) - 完整的设计系统
2. ✅ **Tailwind 配置** (`tailwind.config.ts`) - 主题扩展
3. ✅ **Dashboard 布局** (`dashboard-layout.tsx`) - 间距优化
4. ✅ **侧边栏** (`sidebar.tsx`) - 玻璃态、新 Logo
5. ✅ **顶栏** (`header.tsx`) - 搜索优化、用户信息
6. ✅ **首页** (`page.tsx`) - 统计卡片、任务列表、快速操作
7. ✅ **客户管理** (`customers/page.tsx`) - 表格优化、筛选器
8. ✅ **通话记录** (`calls/page.tsx`) - 统计、时间筛选、录音播放

---

## 下一步优化

- [ ] 设置页面
- [ ] 数据统计页面
- [ ] RPA 自动化页面
- [ ] 回访管理页面
- [ ] 智能外呼任务页面
- [ ] 登录页面
- [ ] 移动端响应式优化
- [ ] 深色模式支持

---

*最后更新：2026-03-07*
*设计风格：Apple-inspired Modern CRM*
