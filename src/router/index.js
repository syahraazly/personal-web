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
    }
]

const router = createRouter({
    history: createWebHistory(process.env.BASE_URL),
    routes
})

export default router
