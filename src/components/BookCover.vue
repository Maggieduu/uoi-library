<template>
  <div class="book-cover" @click="openModal">
    <img :src="coverImage" :alt="book.title" class="book-image" @error="handleImageError" />
    <div class="book-info">
      <h3 class="book-title">{{ book.title }}</h3>
      <div class="book-meta">
        <span v-if="book.lexilelevel && !isChinese" class="book-lexile">{{ book.lexilelevel }}</span>
        <span :class="['book-lang', isChinese ? 'lang-cn' : 'lang-en']">
          {{ isChinese ? 'CN' : 'EN' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'BookCover',
  props: {
    book: {
      type: Object,
      required: true
    },
    isChinese: {
      type: Boolean,
      default: false
    },
    shelfColor: {
      type: String,
      default: '#8b8172'
    }
  },
  data() {
    return {
      imageError: false
    }
  },
  computed: {
    coverImage() {
      if (this.imageError) {
        return this.getDefaultBookCover()
      }
      return this.book.cover || this.getDefaultBookCover()
    }
  },
  methods: {
    handleImageError() {
      this.imageError = true
    },
    getDefaultBookCover() {
      return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 180 240'%3E%3Crect fill='%23eae6d8' width='180' height='240'/%3E%3Crect fill='%23d4d0c8' x='8' y='8' width='164' height='224' rx='4'/%3E%3Ctext x='90' y='110' font-size='24' fill='%238b8172' text-anchor='middle' dominant-baseline='middle' font-family='Arial'%3E📚%3C/text%3E%3C/svg%3E`
    },
    openModal() {
      this.$emit('open-modal', this.book)
    }
  }
}
</script>

<style scoped>
.book-cover {
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  width: 160px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.book-cover:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.book-image {
  width: 100%;
  height: 210px;
  object-fit: cover;
  display: block;
}

.book-info {
  padding: 14px 14px 16px;
}

.book-title {
  font-size: 0.85rem;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 10px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.8em;
}

.book-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.book-lexile {
  background: #E88D67;
  color: #ffffff;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
}

.book-lang {
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  background: #5B8DEF;
  color: #ffffff;
}
</style>
