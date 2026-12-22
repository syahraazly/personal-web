import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ProjectDetail from '../views/ProjectDetail.vue'

const routes = [{
        path: '/',
        name: 'home',
        component: HomeView
    },
    {
        path: '/projects/:category/:slug',
        name: 'project-detail',
        component: ProjectDetail
    },
    {
        path: '/about',
        name: 'about',
        redirect: { path: '/', hash: '#experience' }
    },
    {
        path: '/drawboard',
        name: 'drawboard',
        component: () => import('../views/DrawboardView.vue')
    },
    {
        path: '/drawboard/gallery',
        name: 'drawboard-gallery',
        component: () => import('../views/DrawboardGallery.vue')
    }
]

const router = createRouter({
    history: createWebHistory(process.env.BASE_URL),
    routes
})

export default router
