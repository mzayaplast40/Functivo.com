/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  onDemandEntries: {
    maxInactiveAge: 10 * 1000,
    pagesBufferLength: 1,
  },
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      config.cache = false;
      config.parallelism = 1;
      config.experiments = {
        ...config.experiments,
        lazyCompilation: false,
      };
      if (!isServer) {
        config.optimization = {
          ...config.optimization,
          splitChunks: {
            chunks: "async",
            minChunks: 2,
            minSize: 20000,
            maxAsyncRequests: 200,
            cacheGroups: {
              default: {
                minChunks: 2,
                priority: -20,
                reuseExistingChunk: true,
              },
              defaultVendors: false,
            },
          },
        };
      }
    }
    return config;
  },
};

export default nextConfig;
