<template>
  <div class="library">
    <div class="sidebar">
      <div class="sidebar-header">
        <h1>IB PYP Library</h1>
      </div>

      <div class="sidebar-nav">
        <button
          v-for="shelf in shelves"
          :key="shelf.id"
          :class="['nav-item', { active: selectedUOI === shelf.id }]"
          @click="selectUOI(shelf.id)"
        >
          <span class="nav-icon">{{ shelf.icon }}</span>
          <span class="nav-text">{{ shelf.name }}</span>
        </button>
      </div>

      <div class="sidebar-footer">
        <div class="filter-section">
          <div class="filter-label">Filter by Label</div>
          <div class="filter-tags">
            <button
              v-for="label in allLabels"
              :key="label"
              :class="['filter-tag', { active: selectedLabel === label }]"
              @click="toggleLabelFilter(label)"
            >
              {{ label }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="main-content">
      <header class="header">
        <h2>{{ currentShelf?.name }}</h2>
        <p>{{ currentShelf?.nameCn }}</p>
      </header>

      <div class="books-area" v-if="loading">
        <div class="loading">Loading...</div>
      </div>

      <div class="books-area" v-else>
        <Shelf
          v-if="currentShelfBooks.length > 0"
          :shelf="currentShelf"
          :books="currentShelfBooks"
          @open-modal="openBookModal"
        />
        <div v-else class="empty-state">
          <p>No books match your filter</p>
        </div>
      </div>
    </div>

    <!-- 书籍详情弹窗 -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-box" @click.stop>
        <button class="modal-close-btn" @click="closeModal">×</button>
        <div class="modal-content">
          <div class="modal-left">
            <img :src="selectedBook?.cover || ''" :alt="selectedBook?.title" class="modal-book-cover" @error="handleModalImageError" />
          </div>
          <div class="modal-right">
            <h2 class="modal-book-title">{{ selectedBook?.title }}</h2>
            <h3 class="modal-book-title-cn" v-if="selectedBook?.titlecn">{{ selectedBook.titlecn }}</h3>
            <div class="modal-tags">
              <span v-if="selectedBook?.lexilelevel" class="tag tag-lexile">{{ selectedBook.lexilelevel }}</span>
              <span :class="['tag', selectedBook?.language === 'en' ? 'tag-en' : 'tag-cn']">
                {{ selectedBook?.language === 'en' ? 'EN' : 'CN' }}
              </span>
            </div>
            <p class="modal-desc" v-if="selectedBook?.description">{{ selectedBook.description }}</p>
            <p class="modal-desc" v-if="selectedBook?.descriptioncn">{{ selectedBook.descriptioncn }}</p>
            <div v-if="uniqueLabels.length" class="modal-labels">
              <div class="modal-labels-title">IB Learner Profile</div>
              <span v-for="label in uniqueLabels" :key="label" class="modal-label-tag">{{ label }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Shelf from './Shelf.vue'
import { supabase } from '../lib/supabase.js'

export default {
  name: 'Library',
  components: {
    Shelf
  },
  data() {
    return {
      shelves: [
        {
          id: 'uoi-1',
          name: 'Who We Are',
          nameCn: '我们是谁',
          icon: '🧡',
          color: '#E88D67',
          theme: 'Inquirer, Caring, Principled'
        },
        {
          id: 'uoi-2',
          name: 'Where We Are in Place and Time',
          nameCn: '我们身处在什么时间和空间',
          icon: '💙',
          color: '#5B8DEF',
          theme: 'Knowledgeable, Reflective, Risk-taker'
        },
        {
          id: 'uoi-3',
          name: 'How We Express Ourselves',
          nameCn: '我们如何表达自己',
          icon: '💜',
          color: 'A855F7',
          theme: 'Communicator, Open-minded, Creative'
        },
        {
          id: 'uoi-4',
          name: 'How the World Works',
          nameCn: '世界是如何运作的',
          icon: '💚',
          color: '#22C55E',
          theme: 'Thinker, Inquirer, Knowledgeable'
        },
        {
          id: 'uoi-5',
          name: 'How We Organize Ourselves',
          nameCn: '我们如何组织自己',
          icon: '💛',
          color: '#EAB308',
          theme: 'Principled, Communicator, Balanced'
        },
        {
          id: 'uoi-6',
          name: 'Sharing the Planet',
          nameCn: '共享地球',
          icon: '🩵',
          color: '#14B8A6',
          theme: 'Caring, Risk-taker, Balanced'
        }
      ],
      allLabels: [
        'Inquirer', 'Knowledgeable', 'Thinker', 'Communicator',
        'Principled', 'Open-minded', 'Caring', 'Risk-taker',
        'Balanced', 'Reflective'
      ],
      books: [],
      loading: true,
      selectedUOI: 'uoi-1',
      selectedLabel: '',
      showModal: false,
      selectedBook: null
    }
  },
  computed: {
    currentShelf() {
      return this.shelves.find(s => s.id === this.selectedUOI)
    },
    currentShelfBooks() {
      let books

      if (this.selectedLabel) {
        // Filter by label across ALL UOIs
        books = this.books.filter(book =>
          book.labels && book.labels.includes(this.selectedLabel)
        )
      } else {
        // Show books for selected UOI
        books = this.books.filter(book => book.uoiunit === this.selectedUOI)
      }

      return books
    },
    uniqueLabels() {
      if (!this.selectedBook?.labels) return []
      return [...new Set(this.selectedBook.labels)]
    }
  },
  async mounted() {
    await this.loadBooks()
  },
  methods: {
    async loadBooks() {
      try {
        this.loading = true
        const { data, error } = await supabase
          .from('books')
          .select('*')
          .order('title')

        if (error) throw error
        this.books = data || []
      } catch (error) {
        console.error('Error loading books:', error)
        this.books = []
      } finally {
        this.loading = false
      }
    },
    selectUOI(id) {
      this.selectedUOI = id
      // Keep label filter when switching UOIs so user can see all books with that label
    },
    toggleLabelFilter(label) {
      if (this.selectedLabel === label) {
        this.selectedLabel = ''
      } else {
        this.selectedLabel = label
      }
    },
    openBookModal(book) {
      this.selectedBook = book
      this.showModal = true
      document.body.style.overflow = 'hidden'
    },
    closeModal() {
      this.showModal = false
      this.selectedBook = null
      document.body.style.overflow = ''
    },
    handleModalImageError(e) {
      e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 300'%3E%3Crect fill='%23eae6d8' width='200' height='300'/%3E%3Crect fill='%23d4d0c8' x='8' y='8' width='184' height='284' rx='4'/%3E%3Ctext x='100' y='140' font-size='32' fill='%238b8172' text-anchor='middle' dominant-baseline='middle' font-family='Arial'%3E📚%3C/text%3E%3C/svg%3E`
    }
  }
}
</script>

<style scoped>
.library {
  display: flex;
  min-height: 100vh;
  background: #eae6d8;
}

/* Sidebar */
.sidebar {
  width: 360px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(0, 0, 0, 0.08);
  position: fixed;
  height: 100vh;
  left: 0;
  top: 0;
}

.sidebar-header {
  padding: 30px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.sidebar-header h1 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: -0.02em;
}

.sidebar-nav {
  flex: 1;
  padding: 16px 12px;
  overflow-y: auto;
  min-height: 0;
}

.nav-item {
  display: flex;
  align-items: stretch;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: none;
  background: transparent;
  border-radius: 12px;
  cursor: pointer;
  text-align: left;
  transition: all 0.3s;
  margin-bottom: 4px;
  color: #1a1a1a;
}

.nav-item:hover {
  background: rgba(139, 129, 114, 0.15);
  transform: translateX(4px);
}

.nav-item.active {
  background: #8b8172;
  color: #ffffff;
}

.nav-item.active .nav-text {
  color: #ffffff;
}

.nav-icon {
  font-size: 1.1rem;
  flex-shrink: 0;
  margin-top: 2px;
}

.nav-text {
  font-size: 0.85rem;
  font-weight: 500;
  color: #1a1a1a;
  line-height: 1.4;
  word-break: break-word;
  white-space: normal;
}

.sidebar-footer {
  padding: 16px 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.filter-section {
  margin-bottom: 8px;
}

.filter-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #8b8172;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 10px;
}

.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-tag {
  padding: 6px 10px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 16px;
  font-size: 0.85rem;
  background: #ffffff;
  color: #666;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.06),
    0 2px 4px rgba(0, 0, 0, 0.04);
}

.filter-tag:hover {
  border-color: #8b8172;
  color: #8b8172;
  box-shadow:
    0 2px 6px rgba(0, 0, 0, 0.08),
    0 4px 12px rgba(0, 0, 0, 0.06);
}

.filter-tag.active {
  background: linear-gradient(135deg, #8b8172 0%, #7a7365 100%);
  border-color: #8b8172;
  color: #ffffff;
  box-shadow:
    0 2px 6px rgba(139, 129, 114, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.15);
}

/* Main Content */
.main-content {
  flex: 1;
  margin-left: 360px;
  padding: 40px 50px;
}

.header {
  margin-bottom: 40px;
}

.header {
  margin-bottom: 40px;
}

.header h2 {
  font-size: 2rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 6px;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.header p {
  font-size: 1.1rem;
  color: #8b8172;
}

.books-area {
  max-width: 1200px;
}

.loading {
  text-align: center;
  padding: 60px;
  font-size: 1.1rem;
  color: #8b8172;
}

.empty-state {
  text-align: center;
  padding: 80px;
  background: #ffffff;
  border-radius: 16px;
  color: #8b8172;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(26, 26, 26, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  padding: 20px;
}

.modal-box {
  background: #ffffff;
  border-radius: 20px;
  max-width: 700px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  min-height: 0;
  position: relative;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  background: #f5f4f2;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 20px;
  cursor: pointer;
  color: #666;
  transition: all 0.2s;
}

.modal-close-btn:hover {
  background: #eae6d8;
}

.modal-content {
  display: flex;
  padding: 40px;
  gap: 36px;
}

.modal-left {
  flex: 0 0 180px;
}

.modal-book-cover {
  width: 100%;
  height: 260px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.modal-right {
  flex: 1;
}

.modal-book-title {
  font-size: 1.8rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
  letter-spacing: -0.01em;
}

.modal-book-title-cn {
  font-size: 1.1rem;
  color: #8b8172;
  margin-bottom: 16px;
}

.modal-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.tag {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.tag-lexile {
  background: #E88D67;
  color: #ffffff;
}

.tag-en, .tag-cn {
  background: #5B8DEF;
  color: #ffffff;
}

.modal-desc {
  margin-bottom: 12px;
  line-height: 1.7;
  color: #444;
}

.modal-labels-title {
  font-weight: 600;
  margin: 20px 0 12px;
  color: #1a1a1a;
  font-size: 0.9rem;
}

.modal-label-tag {
  display: inline-block;
  background: #f5f4f2;
  color: #666;
  padding: 6px 12px;
  border-radius: 16px;
  margin: 0 6px 8px 0;
  font-size: 0.85rem;
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: auto;
    position: relative;
    border-right: none;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  .sidebar-nav {
    display: flex;
    flex-wrap: wrap;
    padding: 12px;
  }

  .nav-item {
    width: auto;
    flex: 1;
    min-width: 120px;
    margin-bottom: 0;
  }

  .main-content {
    margin-left: 0;
    padding: 24px 20px;
  }

  .modal-content {
    flex-direction: column;
    padding: 24px;
  }

  .modal-left {
    flex: none;
    margin-bottom: 20px;
  }
}
</style>
