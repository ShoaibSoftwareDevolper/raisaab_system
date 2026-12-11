import type {NextConfig} from 'next';
const config: NextConfig = {serverExternalPackages: ['playwright', 'sharp'], experimental: {cpus: 2}, poweredByHeader: false};
export default config;
