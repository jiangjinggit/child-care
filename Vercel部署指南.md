# Vercel 部署指南 - 幼儿成长助手

## 🎯 为什么选择 Vercel？

✅ **完全免费** - 个人项目免费使用，无需信用卡  
✅ **零配置** - 自动检测 Vite/React 项目  
✅ **自动 HTTPS** - 免费 SSL 证书  
✅ **全球 CDN** - 访问速度快  
✅ **环境变量** - 安全存储 API 密钥  
✅ **自动部署** - 连接 GitHub 后，每次推送自动部署  
✅ **无需备案** - 无需域名备案  
✅ **免费域名** - 提供 `xxx.vercel.app` 免费域名  

---

## 📋 部署前准备

### 1. 确保项目已构建成功

```bash
# 安装依赖
npm install

# 测试构建
npm run build
```

如果构建成功，会生成 `dist` 目录。

### 2. 准备 API 密钥

确保你有 Google Gemini API 密钥，部署时需要配置到 Vercel 的环境变量中。

---

## 🚀 部署方法一：通过 Vercel 网站（推荐）

### 步骤 1：注册/登录 Vercel

1. 访问：https://vercel.com/
2. 点击 "Sign Up" 注册（可以使用 GitHub 账号直接登录，推荐）
3. 或点击 "Log In" 登录已有账号

### 步骤 2：导入项目

1. 登录后，点击右上角的 **"Add New..."** → **"Project"**
2. 选择 **"Import Git Repository"**
3. 如果项目在 GitHub：
   - 点击 **"Import"** 连接你的 GitHub 仓库
   - 选择你的项目仓库
4. 如果项目不在 GitHub：
   - 先将项目推送到 GitHub（见下方"首次推送到 GitHub"）

### 步骤 3：配置项目

Vercel 会自动检测到这是一个 Vite 项目，配置如下：

- **Framework Preset**: Vite（自动检测）
- **Root Directory**: `./`（默认）
- **Build Command**: `npm run build`（自动）
- **Output Directory**: `dist`（自动）
- **Install Command**: `npm install`（自动）

**无需修改，直接使用默认配置即可！**

### 步骤 4：配置环境变量

**重要：这是最关键的一步！**

1. 在项目配置页面，找到 **"Environment Variables"** 部分
2. 点击 **"Add"** 添加环境变量
3. 添加以下变量：

   | 变量名 | 值 | 环境 |
   |--------|-----|------|
   | `GEMINI_API_KEY` | 你的Google Gemini API密钥 | Production, Preview, Development |

   ⚠️ **注意**：确保勾选所有三个环境（Production、Preview、Development）

4. 点击 **"Save"**

### 步骤 5：部署

1. 点击页面底部的 **"Deploy"** 按钮
2. 等待构建完成（通常 1-3 分钟）
3. 部署成功后，会显示你的网站链接：
   - 格式：`https://你的项目名-xxx.vercel.app`
   - 例如：`https://baby-helper-abc123.vercel.app`

### 步骤 6：访问网站

点击部署成功后的链接，即可访问你的网站！

---

## 🚀 部署方法二：使用 Vercel CLI（命令行）

适合喜欢使用命令行的开发者。

### 步骤 1：安装 Vercel CLI

```bash
npm install -g vercel
```

### 步骤 2：登录 Vercel

```bash
vercel login
```

会打开浏览器进行登录。

### 步骤 3：部署项目

在项目根目录执行：

```bash
vercel
```

首次部署会询问一些问题：

```
? Set up and deploy "~/aiProject/幼儿成长助手"? [Y/n] y
? Which scope do you want to deploy to? [选择你的账号]
? Link to existing project? [N/y] n
? What's your project's name? [回车使用默认名称]
? In which directory is your code located? [回车使用 ./]
```

### 步骤 4：配置环境变量

```bash
vercel env add GEMINI_API_KEY
```

按提示输入：
- **Environment**: 选择 `Production`, `Preview`, `Development`（可以多次运行添加不同环境）
- **Value**: 输入你的 API 密钥

### 步骤 5：重新部署

```bash
vercel --prod
```

部署完成后会显示网站链接。

---

## 🔄 自动部署（连接 GitHub）

### 设置自动部署

1. 在 Vercel 项目页面，进入 **"Settings"** → **"Git"**
2. 确保已连接 GitHub 仓库
3. 每次你向 GitHub 推送代码时，Vercel 会自动：
   - 检测代码变更
   - 自动构建
   - 自动部署到生产环境

### 分支部署

- **主分支（main/master）** → 自动部署到生产环境
- **其他分支** → 自动创建预览环境（Preview URL）

---

## 🔧 配置说明

### vercel.json 文件

项目根目录已包含 `vercel.json` 配置文件：

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

**作用**：
- `rewrites`: 支持 SPA 路由，所有请求都重定向到 `index.html`（React Router 需要）

### 环境变量配置

Vercel 支持三种环境：

1. **Production** - 生产环境（主分支部署）
2. **Preview** - 预览环境（其他分支/PR）
3. **Development** - 本地开发（`vercel dev`）

建议在所有三种环境中都配置 `GEMINI_API_KEY`。

---

## 🔐 安全建议

### ⚠️ API 密钥安全

虽然 Vercel 的环境变量是安全的（不会暴露在前端代码中），但你的代码中仍然有：

```typescript
const apiKey = process.env.API_KEY;
```

**问题**：Vite 在构建时会将环境变量注入到前端代码中，这意味着 API 密钥仍然会暴露在浏览器中。

### 解决方案

#### 方案 A：在 Google Cloud Console 设置限制（快速）

1. 登录 Google Cloud Console
2. 进入 API 密钥设置
3. 设置 **HTTP 引用限制**：
   - 只允许你的 Vercel 域名：`*.vercel.app` 或你的自定义域名
4. 设置 **API 配额限制**：
   - 限制每日/每月使用量

#### 方案 B：使用 Vercel Serverless Functions（推荐，但需要修改代码）

创建后端 API 路由来代理 Gemini API 请求，API 密钥只存储在服务器端。

---

## 📝 常用命令

### 查看部署列表

```bash
vercel ls
```

### 查看部署日志

```bash
vercel logs [部署URL]
```

### 本地预览生产构建

```bash
vercel dev
```

### 删除部署

```bash
vercel remove [项目名]
```

---

## 🌐 自定义域名（可选）

### 添加自定义域名

1. 在 Vercel 项目页面，进入 **"Settings"** → **"Domains"**
2. 点击 **"Add"** 添加你的域名
3. 按照提示配置 DNS 记录：
   - 添加 CNAME 记录指向 `cname.vercel-dns.com`
   - 或添加 A 记录指向 Vercel 的 IP
4. 等待 DNS 生效（通常几分钟到几小时）
5. Vercel 会自动配置 HTTPS 证书

### 免费域名推荐

如果还没有域名，可以考虑：
- **Freenom** - 提供免费 `.tk`, `.ml`, `.ga` 域名
- **GitHub Student Pack** - 学生可免费获得域名

---

## 🐛 常见问题

### 1. 构建失败

**问题**：部署时构建失败

**解决**：
- 检查 `package.json` 中的构建脚本是否正确
- 查看 Vercel 构建日志，找到具体错误
- 确保所有依赖都在 `package.json` 中

### 2. 环境变量未生效

**问题**：部署后 API 调用失败

**解决**：
- 检查环境变量是否在所有环境中都配置了
- 确保变量名是 `GEMINI_API_KEY`（与代码中一致）
- 重新部署项目（环境变量修改后需要重新部署）

### 3. 路由 404 错误

**问题**：刷新页面或直接访问路由时出现 404

**解决**：
- 确保 `vercel.json` 中的 `rewrites` 配置正确
- 检查 `outputDirectory` 是否为 `dist`

### 4. API 密钥暴露警告

**问题**：Vercel 提示环境变量可能暴露

**解决**：
- 这是正常的，因为 Vite 会在构建时注入环境变量
- 按照上面的"安全建议"设置 API 密钥限制

---

## 📊 部署检查清单

- [ ] Vercel 账号已注册/登录
- [ ] 项目已推送到 GitHub（如使用 Git 部署）
- [ ] 本地构建成功（`npm run build`）
- [ ] 环境变量 `GEMINI_API_KEY` 已配置
- [ ] 环境变量在所有环境（Production/Preview/Development）中都设置了
- [ ] `vercel.json` 文件已创建
- [ ] 首次部署成功
- [ ] 网站可以正常访问
- [ ] API 功能测试通过
- [ ] （可选）自定义域名已配置

---

## 🎉 部署完成！

部署成功后，你会获得：

- ✅ 一个免费的 HTTPS 网站
- ✅ 全球 CDN 加速
- ✅ 自动部署（每次 Git 推送）
- ✅ 预览环境（每个分支/PR）
- ✅ 部署历史记录
- ✅ 实时日志查看

**恭喜！你的应用已经上线了！** 🚀

---

## 📞 需要帮助？

- **Vercel 文档**: https://vercel.com/docs
- **Vite 部署指南**: https://vitejs.dev/guide/static-deploy.html#vercel
- **Vercel 社区**: https://github.com/vercel/vercel/discussions

---

## 🔄 首次推送到 GitHub（如果还没有）

如果项目还没有在 GitHub 上，可以按以下步骤操作：

```bash
# 1. 在 GitHub 创建新仓库（通过网页）

# 2. 在本地项目目录执行
git init
git add .
git commit -m "Initial commit"

# 3. 连接远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/你的用户名/仓库名.git
git branch -M main
git push -u origin main
```

---

**祝部署顺利！** 🎊
