<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const scrollY = ref(0)

const features = [
  {
    icon: '🎬',
    title: 'Огромная коллекция',
    description: 'Более 50,000 фильмов и сериалов в HD качестве',
  },
  {
    icon: '⭐',
    title: 'Персональные рекомендации',
    description: 'ИИ подберет контент специально для вас',
  },
  {
    icon: '🌍',
    title: 'Мультиязычность',
    description: 'Субтитры и озвучка на 25+ языках',
  },
  {
    icon: '⚡',
    title: 'Молниеносная загрузка',
    description: 'Технология CDN для мгновенного стриминга',
  },
]

const stats = [
  { number: '50K+', label: 'Фильмов' },
  { number: '10M+', label: 'Пользователей' },
  { number: '150+', label: 'Стран' },
  { number: '4.9★', label: 'Рейтинг' },
]

const goMore = () => {
  window.scrollTo({
    top: document.getElementById('features')?.offsetTop || 0,
    behavior: 'smooth',
  })
}

const handleScroll = () => {
  scrollY.value = window.scrollY
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <div class="min-h-screen bg-black text-white overflow-hidden">
    <!-- Navigation -->

    <!-- Hero Section -->
    <section class="relative min-h-screen flex items-center justify-center overflow-hidden">
      <!-- Background Effects -->
      <div class="absolute inset-0">
        <div
          class="absolute inset-0 bg-gradient-to-br from-red-500/20 via-purple-500/20 to-pink-500/20"
        ></div>
        <div
          class="absolute top-20 left-20 w-72 h-72 bg-red-500/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse"
        ></div>
        <div
          class="absolute top-40 right-20 w-96 h-96 bg-purple-500/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"
        ></div>
        <div
          class="absolute bottom-20 left-1/2 w-80 h-80 bg-pink-500/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-2000"
        ></div>
      </div>

      <div class="relative z-10 text-center px-6 max-w-6xl mx-auto">
        <h1 class="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight">
          <span
            class="bg-gradient-to-r from-red-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
          >
            Твой мир
          </span>
          <br />
          <span class="text-white">кинематографа</span>
        </h1>

        <p class="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
          Погрузись в безграничный мир фильмов и сериалов. Открывай новые истории каждый день.
        </p>

        <div class="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
          <button
            @click="router.push('/home')"
            class="group bg-gradient-to-r from-red-500 to-purple-600 px-8 py-4 rounded-full text-lg font-semibold hover:from-red-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
          >
            <svg
              class="w-6 h-6 group-hover:translate-x-1 transition-transform"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                clip-rule="evenodd"
              />
            </svg>
            <span>Смотреть сейчас</span>
          </button>

          <button
            @click="goMore"
            class="group bg-white/10 backdrop-blur-sm border border-white/20 px-8 py-4 rounded-full text-lg font-semibold hover:bg-white/20 transition-all duration-300 flex items-center space-x-2"
          >
            <span>Узнать больше</span>
            <svg
              class="w-5 h-5 group-hover:translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
          <div v-for="stat in stats" :key="stat.label" class="text-center">
            <div
              class="text-3xl md:text-4xl font-bold bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent mb-2"
            >
              {{ stat.number }}
            </div>
            <div class="text-gray-400 text-sm md:text-base">{{ stat.label }}</div>
          </div>
        </div>
      </div>

      <!-- Scroll Indicator -->
      <div class="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <svg class="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </div>
    </section>

    <!-- Features Section -->
    <section id="features" class="py-20 px-6 relative">
      <div class="container mx-auto max-w-7xl">
        <div class="text-center mb-16">
          <h2 class="text-4xl md:text-5xl font-bold mb-6">
            <span class="bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent">
              Почему выбирают нас?
            </span>
          </h2>
          <p class="text-xl text-gray-300 max-w-3xl mx-auto">
            Мы создали идеальный сервис для настоящих ценителей качественного контента
          </p>
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div v-for="feature in features" :key="feature.title" class="group">
            <div
              class="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700 hover:border-red-500/50 transition-all duration-300 hover:transform hover:scale-105 h-full"
            >
              <div class="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {{ feature.icon }}
              </div>
              <h3
                class="text-xl font-semibold mb-4 text-white group-hover:text-red-400 transition-colors"
              >
                {{ feature.title }}
              </h3>
              <p class="text-gray-400 leading-relaxed">
                {{ feature.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="py-20 px-6 relative">
      <div class="container mx-auto max-w-4xl text-center">
        <div
          class="bg-gradient-to-r from-red-500/20 to-purple-500/20 backdrop-blur-sm border border-white/10 rounded-3xl p-12"
        >
          <h2 class="text-4xl md:text-5xl font-bold mb-6">Готов начать путешествие?</h2>
          <p class="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Присоединяйся к миллионам зрителей по всему миру и открой для себя мир безграничных
            возможностей
          </p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              @click="router.push('/home')"
              class="bg-gradient-to-r from-red-500 to-purple-600 px-8 py-4 rounded-full text-lg font-semibold hover:from-red-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
            >
              Начать бесплатно
            </button>
            <button
              @click="router.push('/auth')"
              class="bg-white/10 backdrop-blur-sm border border-white/20 px-8 py-4 rounded-full text-lg font-semibold hover:bg-white/20 transition-all duration-300"
            >
              Регистрируйся
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="bg-gray-900 border-t border-gray-800 py-12 px-6">
      <div class="container mx-auto max-w-6xl">
        <div class="grid md:grid-cols-4 gap-8 mb-8">
          <div class="col-span-2">
            <div class="flex items-center space-x-2 mb-4">
              <span
                class="text-xl font-bold bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent"
              >
                MovieCenter
              </span>
            </div>
            <p class="text-gray-400 mb-4 max-w-md">
              Твой персональный гид в мире кинематографа. Открывай, смотри, наслаждайся.
            </p>
            <div class="flex space-x-4">
              <a
                href="#"
                class="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-red-500 transition-colors"
              >
                <span class="text-sm">f</span>
              </a>
              <a
                href="#"
                class="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-red-500 transition-colors"
              >
                <span class="text-sm">t</span>
              </a>
              <a
                href="#"
                class="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-red-500 transition-colors"
              >
                <span class="text-sm">i</span>
              </a>
            </div>
          </div>

          <div>
            <h3 class="font-semibold mb-4 text-white">Продукт</h3>
            <ul class="space-y-2 text-gray-400">
              <li><a href="#" class="hover:text-white transition-colors">Возможности</a></li>
              <li><a href="#" class="hover:text-white transition-colors">Цены</a></li>
              <li><a href="#" class="hover:text-white transition-colors">API</a></li>
              <li>
                <a href="#" class="hover:text-white transition-colors">Мобильное приложение</a>
              </li>
            </ul>
          </div>

          <div>
            <h3 class="font-semibold mb-4 text-white">Поддержка</h3>
            <ul class="space-y-2 text-gray-400">
              <li><a href="#" class="hover:text-white transition-colors">Помощь</a></li>
              <li><a href="#" class="hover:text-white transition-colors">Контакты</a></li>
              <li><a href="#" class="hover:text-white transition-colors">Статус</a></li>
              <li><a href="#" class="hover:text-white transition-colors">Блог</a></li>
            </ul>
          </div>
        </div>

        <div
          class="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center"
        >
          <p class="text-gray-400 text-sm">© 2025 MovieCenter. Все права защищены.</p>
          <div class="flex space-x-6 mt-4 md:mt-0">
            <a href="#" class="text-gray-400 hover:text-white text-sm transition-colors"
              >Политика конфиденциальности</a
            >
            <a href="#" class="text-gray-400 hover:text-white text-sm transition-colors"
              >Условия использования</a
            >
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* Дополнительные стили для анимаций */
@keyframes float {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

/* Плавная прокрутка */
html {
  scroll-behavior: smooth;
}

/* Скрытие скроллбара */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #111;
}

::-webkit-scrollbar-thumb {
  background: #333;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style>
