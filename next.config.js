/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';
const repoName = process.env.GITHUB_REPOSITORY 
  ? `/${process.env.GITHUB_REPOSITORY.split('/')[1]}` 
  : '';

const nextConfig = {
  // output: 'export' is set via --export flag for GitHub Pages deploys only
  // In normal dev/build, API routes need a server runtime
  basePath: isProd ? repoName : '',
  assetPrefix: isProd ? repoName : '',
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx'],
}

module.exports = nextConfig
