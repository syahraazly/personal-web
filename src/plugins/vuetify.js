// Styles
import '@mdi/font/css/materialdesignicons.css'
// import fs from './fs'
// import 'tailwindcss'
import 'vuetify/styles'

// Vuetify
import { createVuetify } from 'vuetify'

export default createVuetify({
    icons: {
        iconfont: 'fa' || 'md' || 'mdi'
    },
    theme: {
        themes: {
            dark: false
        }
    }


    // https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
});
