# IB PYP Library / IB PYP 图书馆

An online library for IB Primary Years Programme with UOI theme organization and bilingual support.

一个支持 IB 小学项目 UOI 主题组织及双语功能的在线图书馆。

---

## Features / 功能特点

- 📚 Books organized by 6 UOI themes / 6大 UOI 主题分类
- 🏷️ Filter by IB Learner Profile labels / 按学习者档案标签筛选
- 🔍 Search by title, author / 按标题、作者搜索
- 🌐 Bilingual (English / 中文)
- 📱 Responsive design / 响应式设计

---

## Tech Stack / 技术栈

- Vue 3 + Vite
- Supabase (Database)
- Vanilla CSS

---

## Quick Start / 快速开始

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

---

## Project Structure / 项目结构

```
src/
├── components/
│   ├── Library.vue      # Main library page
│   ├── Shelf.vue        # Book shelf by language
│   ├── BookCover.vue    # Book card component
│   └── Admin.vue        # Admin panel
├── lib/
│   └── supabase.js      # Database config
├── App.vue
└── main.js
```

---


