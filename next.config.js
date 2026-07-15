/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';
const repoName = process.env.GITHUB_REPOSITORY 
  ? `/${process.env.GITHUB_REPOSITORY.split('/')[1]}` 
  : '';

const nextConfig = {
  output: 'export',
  // Automatically configure subpath hosting on GitHub Pages
  basePath: isProd ? repoName : '',
  assetPrefix: isProd ? repoName : '',
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx'],
}

module.exports = nextConfig
