#!/bin/bash

echo "🧹 Cleaning Next.js build cache..."

# Xóa .next directory
if [ -d ".next" ]; then
  rm -rf .next
  echo "✅ Removed .next directory"
fi

# Xóa out directory (nếu có)
if [ -d "out" ]; then
  rm -rf out
  echo "✅ Removed out directory"
fi

# Xóa node_modules cache
if [ -d "node_modules/.cache" ]; then
  rm -rf node_modules/.cache
  echo "✅ Removed node_modules/.cache"
fi

# Xóa ESLint cache
if [ -f ".eslintcache" ]; then
  rm .eslintcache
  echo "✅ Removed .eslintcache"
fi

# Xóa TypeScript cache
if [ -f "tsconfig.tsbuildinfo" ]; then
  rm tsconfig.tsbuildinfo
  echo "✅ Removed tsconfig.tsbuildinfo"
fi

echo "🚀 Build cache cleaned! Ready for fresh build."
echo "💡 Run 'npm run build' for optimized production build"
echo "💡 Run 'npm run build:analyze' to analyze bundle size" 