<template>
  <div class="admin">
    <a href="index.html" class="back-btn">← Back to Library</a>

    <div class="header">
      <h1>📚 IB PYP Library - Admin</h1>
      <p style="color: #666; margin-top: 10px;">Manage your library books</p>
    </div>

    <div v-if="message" :class="['message', message.type]">{{ message.text }}</div>

    <div class="main-content">
      <div class="card">
        <h2 id="formTitle">{{ isEditing ? '✏️ Edit Book' : '➕ Add New Book' }}</h2>
        <form @submit.prevent="saveBook">
          <input type="hidden" v-model="formData.id">

          <div class="form-group">
            <label>English Title</label>
            <input type="text" v-model="formData.title" required>
          </div>

          <div class="form-group">
            <label>Chinese Title</label>
            <input type="text" v-model="formData.titlecn">
          </div>

          <div class="form-group">
            <label>Cover Image URL</label>
            <input type="url" v-model="formData.cover" placeholder="https://...">
          </div>

          <div class="form-group">
            <label>English Description</label>
            <textarea v-model="formData.description"></textarea>
          </div>

          <div class="form-group">
            <label>Chinese Description</label>
            <textarea v-model="formData.descriptioncn"></textarea>
          </div>

          <div class="form-group">
            <label>Language</label>
            <select v-model="formData.language">
              <option value="en">English</option>
              <option value="cn">Chinese</option>
            </select>
          </div>

          <div class="form-group">
            <label>Lexile Level</label>
            <input type="text" v-model="formData.lexilelevel" placeholder="680L">
          </div>

          <div class="form-group">
            <label>UOI Unit</label>
            <select v-model="formData.uoiunit">
              <option value="uoi-1">Who We Are</option>
              <option value="uoi-2">Where We Are in Place and Time</option>
              <option value="uoi-3">How We Express Ourselves</option>
              <option value="uoi-4">How the World Works</option>
              <option value="uoi-5">How We Organize Ourselves</option>
              <option value="uoi-6">Sharing the Planet</option>
            </select>
          </div>

          <div class="form-group">
            <label>IB Learner Profile Tags</label>
            <div class="labels-container">
              <span
                v-for="label in allLabels"
                :key="label"
                :class="['label-tag', { selected: formData.labels.includes(label) }]"
                @click="toggleLabel(label)"
              >
                {{ label }}
              </span>
            </div>
          </div>

          <div style="display: flex; gap: 10px;">
            <button type="submit" class="btn btn-primary">{{ isEditing ? 'Update Book' : 'Add Book' }}</button>
            <button type="button" class="btn btn-secondary" v-if="isEditing" @click="resetForm">Cancel</button>
          </div>
        </form>
      </div>

      <div class="card">
        <h2>📖 Book List ({{ books.length }})</h2>
        <div class="books-list">
          <div v-if="loading" style="text-align: center; color: #999; padding: 40px;">Loading...</div>
          <div v-else-if="books.length === 0" style="text-align: center; color: #999; padding: 40px;">No books yet</div>
          <div v-else>
            <div v-for="book in books" :key="book.id" class="book-item">
              <img :src="book.cover || defaultCover" :alt="book.title" @error="handleImageError($event)">
              <div class="book-item-info">
                <div class="book-item-title">{{ book.title }}</div>
                <div style="color: #666; font-size: 12px;">{{ book.titlecn || '' }} | {{ book.uoiunit }}</div>
              </div>
              <div class="book-item-actions">
                <button class="btn btn-primary btn-sm" @click="editBook(book)">Edit</button>
                <button class="btn btn-danger btn-sm" @click="deleteBook(book.id)">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { supabase } from '../lib/supabase.js'

export default {
  name: 'Admin',
  data() {
    return {
      books: [],
      loading: true,
      isEditing: false,
      allLabels: [
        'Inquirer', 'Knowledgeable', 'Thinker', 'Communicator',
        'Principled', 'Open-minded', 'Caring', 'Risk-taker',
        'Balanced', 'Reflective'
      ],
      formData: {
        id: null,
        title: '',
        titlecn: '',
        cover: '',
        description: '',
        descriptioncn: '',
        language: 'en',
        lexilelevel: '',
        uoiunit: 'uoi-1',
        labels: []
      },
      message: null,
      defaultCover: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 70'%3E%3Crect fill='%23f1f5f9' width='50' height='70'/%3E%3C/svg%3E`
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
        this.showMessage('Failed to load books', 'error')
      } finally {
        this.loading = false
      }
    },
    async saveBook() {
      try {
        const bookData = {
          title: this.formData.title,
          titlecn: this.formData.titlecn || null,
          cover: this.formData.cover || null,
          description: this.formData.description || null,
          descriptioncn: this.formData.descriptioncn || null,
          language: this.formData.language,
          lexilelevel: this.formData.lexilelevel || null,
          uoiunit: this.formData.uoiunit,
          labels: this.formData.labels
        }

        if (this.isEditing) {
          const { error } = await supabase
            .from('books')
            .update(bookData)
            .eq('id', this.formData.id)

          if (error) throw error
          this.showMessage('Book updated successfully!', 'success')
        } else {
          const { error } = await supabase
            .from('books')
            .insert([bookData])

          if (error) throw error
          this.showMessage('Book added successfully!', 'success')
        }

        this.resetForm()
        await this.loadBooks()
      } catch (error) {
        console.error('Error saving book:', error)
        this.showMessage('Failed to save: ' + error.message, 'error')
      }
    },
    editBook(book) {
      this.isEditing = true
      this.formData = {
        id: book.id,
        title: book.title || '',
        titlecn: book.titlecn || '',
        cover: book.cover || '',
        description: book.description || '',
        descriptioncn: book.descriptioncn || '',
        language: book.language || 'en',
        lexilelevel: book.lexilelevel || '',
        uoiunit: book.uoiunit || 'uoi-1',
        labels: book.labels || []
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    async deleteBook(id) {
      if (!confirm('确定删除这本书？')) return

      try {
        const { error } = await supabase
          .from('books')
          .delete()
          .eq('id', id)

        if (error) throw error
        this.showMessage('Book deleted successfully!', 'success')
        await this.loadBooks()
      } catch (error) {
        console.error('Error deleting book:', error)
        this.showMessage('Failed to delete: ' + error.message, 'error')
      }
    },
    resetForm() {
      this.isEditing = false
      this.formData = {
        id: null,
        title: '',
        titlecn: '',
        cover: '',
        description: '',
        descriptioncn: '',
        language: 'en',
        lexilelevel: '',
        uoiunit: 'uoi-1',
        labels: []
      }
    },
    toggleLabel(label) {
      const index = this.formData.labels.indexOf(label)
      if (index === -1) {
        this.formData.labels.push(label)
      } else {
        this.formData.labels.splice(index, 1)
      }
    },
    handleImageError(event) {
      event.target.src = this.defaultCover
    },
    showMessage(text, type) {
      this.message = { text, type }
      setTimeout(() => {
        this.message = null
      }, 3000)
    }
  }
}
</script>

<style scoped>
.admin {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.back-btn {
  display: inline-block;
  margin-bottom: 20px;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  text-decoration: none;
  border-radius: 25px;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s;
}

.back-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
}

.header {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 20px;
  margin-bottom: 30px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.header h1 {
  color: #1f2937;
  margin-bottom: 10px;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  max-width: 1400px;
  margin: 0 auto;
}

.card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.card h2 {
  color: #1f2937;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f3f4f6;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  color: #374151;
  font-weight: 600;
}

input, textarea, select {
  width: 100%;
  padding: 10px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
  font-family: inherit;
}

input:focus, textarea:focus, select:focus {
  outline: none;
  border-color: #4f46e5;
}

textarea {
  min-height: 80px;
  resize: vertical;
}

.labels-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.label-tag {
  padding: 6px 12px;
  border-radius: 15px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  border: 2px solid #e5e7eb;
  background: white;
  transition: all 0.2s;
}

.label-tag:hover {
  border-color: #4f46e5;
}

.label-tag.selected {
  background: linear-gradient(135deg, #4f46e5, #06b6d4);
  color: white;
  border-color: transparent;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #4f46e5, #06b6d4);
  color: white;
}

.btn-danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.books-list {
  max-height: 600px;
  overflow-y: auto;
}

.book-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  border: 2px solid #f3f4f6;
  border-radius: 10px;
  margin-bottom: 10px;
  transition: all 0.3s;
}

.book-item:hover {
  border-color: #4f46e5;
  background: #f8fafc;
}

.book-item img {
  width: 50px;
  height: 70px;
  object-fit: cover;
  border-radius: 5px;
}

.book-item-info {
  flex: 1;
}

.book-item-title {
  font-weight: 600;
  color: #1f2937;
}

.book-item-actions {
  display: flex;
  gap: 8px;
}

.message {
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
  max-width: 1400px;
  margin: 0 auto 20px;
  text-align: center;
}

.message.success {
  background: #dcfce7;
  color: #166534;
}

.message.error {
  background: #fee2e2;
  color: #991b1b;
}

@media (max-width: 768px) {
  .main-content {
    grid-template-columns: 1fr;
  }
}
</style>
