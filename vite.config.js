import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import vistaHandler from './api/vista.js';
export default defineConfig({plugins:[react(),{name:'vista-local-api',configureServer(server){server.middlewares.use('/api/vista',(req,res)=>vistaHandler(req,res))}}]})
