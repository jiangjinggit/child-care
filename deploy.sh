#!/bin/bash

# 幼儿成长助手 - 部署脚本
# 用于快速构建和部署到阿里云OSS

set -e  # 遇到错误立即退出

echo "🚀 开始部署流程..."

# 颜色输出
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ 未检测到Node.js，请先安装Node.js${NC}"
    exit 1
fi

# 检查npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ 未检测到npm，请先安装npm${NC}"
    exit 1
fi

# 检查环境变量文件
if [ ! -f ".env.production" ]; then
    echo -e "${YELLOW}⚠️  未找到 .env.production 文件${NC}"
    read -p "是否创建 .env.production 文件？(y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "请输入 GEMINI_API_KEY: " api_key
        echo "GEMINI_API_KEY=$api_key" > .env.production
        echo -e "${GREEN}✅ 已创建 .env.production 文件${NC}"
    else
        echo -e "${YELLOW}⚠️  将使用 .env.local 或默认配置${NC}"
    fi
fi

# 安装依赖
echo -e "${GREEN}📦 安装依赖...${NC}"
npm install

# 构建项目
echo -e "${GREEN}🔨 构建生产版本...${NC}"
npm run build

# 检查构建结果
if [ ! -d "dist" ]; then
    echo -e "${RED}❌ 构建失败，未找到 dist 目录${NC}"
    exit 1
fi

echo -e "${GREEN}✅ 构建完成！${NC}"
echo ""
echo "📁 构建文件位于: dist/ 目录"
echo ""
echo "下一步操作："
echo "1. 如果使用OSS部署："
echo "   - 将 dist/ 目录中的文件上传到OSS Bucket"
echo "   - 在OSS控制台开启静态网站托管"
echo ""
echo "2. 如果使用ECS部署："
echo "   - 将 dist/ 目录上传到服务器"
echo "   - 配置Nginx指向 dist/ 目录"
echo ""
echo "详细步骤请查看: 部署指南.md"

