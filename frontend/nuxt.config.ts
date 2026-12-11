// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: { enabled: true },
    devServer: {
        port: 3001,
    },
    routeRules: {
        '/api/**': {
            proxy: `${process.env.API_URL ?? 'http://localhost:3000'}/api/**`,
        },
    },
    ssr: false,
    modules: ['@tresjs/nuxt'],
    tres: {
        renderer: 'webgpu',
    },
});
