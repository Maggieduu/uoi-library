<template>
  <div class="shelf">
    <!-- English Books -->
    <div v-if="enBooks.length > 0" class="shelf-section">
      <div class="shelf-section-title">English Books</div>
      <div class="books-row">
        <BookCover
          v-for="book in enBooks"
          :key="book.id"
          :book="book"
          :is-chinese="false"
          :shelf-color="shelf.color"
          @open-modal="$emit('open-modal', $event)"
        />
      </div>
    </div>

    <!-- Chinese Books -->
    <div v-if="cnBooks.length > 0" class="shelf-section">
      <div class="shelf-section-title">Chinese Books</div>
      <div class="books-row">
        <BookCover
          v-for="book in cnBooks"
          :key="book.id"
          :book="book"
          :is-chinese="true"
          :shelf-color="shelf.color"
          @open-modal="$emit('open-modal', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script>
import BookCover from './BookCover.vue'

export default {
  name: 'Shelf',
  components: {
    BookCover
  },
  props: {
    shelf: {
      type: Object,
      required: true
    },
    books: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    enBooks() {
      return this.books
        .filter(book => book.language === 'en')
        .sort((a, b) => {
          const aLexile = this.parseLexile(a.lexilelevel)
          const bLexile = this.parseLexile(b.lexilelevel)
          return aLexile - bLexile
        })
    },
    cnBooks() {
      return this.books.filter(book => book.language === 'cn')
    }
  },
  methods: {
    parseLexile(lexileStr) {
      if (!lexileStr) return 0
      const match = lexileStr.match(/(\d+)/)
      return match ? parseInt(match[1]) : 0
    }
  }
}
</script>

<style scoped>
.shelf {
  background: #ffffff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.shelf-section {
  margin-bottom: 32px;
}

.shelf-section:last-child {
  margin-bottom: 0;
}

.shelf-section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #8b8172;
  margin-bottom: 20px;
  letter-spacing: 0.02em;
}

.books-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
</style>
