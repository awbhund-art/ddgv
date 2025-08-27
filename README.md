# Cloudflare R2 一体化图床上传工具

这是一个轻量、无服务器、安全且高性能的个人图床解决方案，完全构建于 Cloudflare 的免费生态之上。它利用 Cloudflare Pages 托管前端界面，并通过 Cloudflare Functions 提供后端上传接口，两者部署在同一个域名下，从根本上解决了跨域问题。

[![Deploy to Cloudflare Pages](https://static.cloudflareinsights.com/pages/media/deploy-with-cloudflare-pages.svg)](https://deploy.workers.cloudflare.com/?url=https://github.com/your-username/your-repo)
> 将上面的 `your-username/your-repo` 替换为您 Fork 后的仓库地址，即可一键部署！

---

## ✨ 功能特性

* **前后端一体化**: 前端 UI 和后端 API 部署在同一域名，无 CORS 烦恼。
* **无服务器架构**: 无需购买或管理任何服务器，完全依赖 Cloudflare 的边缘网络。
* **安全上传**: 通过预设的 Bearer Token 进行身份验证，防止未授权的访问。
* **自动重命名**: 文件上传后按 `[yyyymmdd]/[32位随机字符串].[扩展名]` 的格式自动分类和重命名，避免文件名冲突。
* **高性能**: 所有资产和接口都通过 Cloudflare 的全球 CDN 进行加速。
* **高性价比**: 在 Cloudflare 的免费额度内，您可以享受几乎零成本的图片存储和访问。
* **GitOps 工作流**: 通过 Git 推送即可自动完成部署和更新。

## 🛠️ 技术栈

* **前端**: HTML, CSS, Vanilla JavaScript
* **后端**: Cloudflare Functions (运行于 Cloudflare Workers)
* **存储**: Cloudflare R2
* **部署与托管**: Cloudflare Pages

## 📂 项目结构

```
.
├── public/
│   └── index.html         # 前端 UI 界面
└── functions/
    └── api/
        └── upload.js      # 后端上传接口逻辑
```

---

## 🚀 部署指南

按照以下步骤，您可以在 5 分钟内搭建起属于自己的图床。

### 第〇步：准备工作

1.  拥有一个 **Cloudflare 账户**。
2.  拥有一个 **GitHub** 或 **GitLab** 账户。
3.  (推荐) 拥有一个由 Cloudflare 解析的**个人域名**，用于公开访问图片。

### 第一步：Fork 本项目

点击本仓库右上角的 **Fork** 按钮，将此项目复刻到您自己的 GitHub 账户下。

### 第二步：配置 Cloudflare R2 存储桶

这是我们存放图片的“仓库”。

1.  登录 Cloudflare 控制台，在左侧菜单进入 **R2**。
2.  点击 **创建存储桶 (Create bucket)**，输入一个全局唯一的**存储桶名称**（例如 `my-image-host`）。**请记下这个名称**。
3.  **（重要）连接并公开您的 R2 域名**：
    * 进入您刚创建的 R2 存储桶的**设置 (Settings)** 页面。
    * 在“公共访问 (Public access)”部分，点击 **连接域 (Connect Domain)**。
    * 输入您想用来访问图片的子域名，例如 `images.yourdomain.com`。Cloudflare 会自动为您处理 DNS。
    * **请记下这个完整的公开 URL** (例如 `https://images.yourdomain.com`)，这是您图片的最终访问地址。

### 第三步：部署到 Cloudflare Pages

1.  在 Cloudflare 控制台，进入 **Workers & Pages** -> **创建应用程序 (Create Application)** -> **Pages** 选项卡。
2.  点击 **连接到 Git (Connect to Git)**，授权并选择您刚刚 Fork 的仓库。
3.  在“设置构建和部署”页面：
    * **项目名称**: 可自定义，例如 `my-uploader`。
    * **生产分支**: 选择 `main` (或 `master`)。
    * **构建设置**:
        * **框架预设 (Framework preset)**: 选择 `None`。
        * **构建输出目录 (Build output directory)**: 填写 `public`。
    * 点击 **保存并部署**。

### 第四步：配置项目环境变量和 R2 绑定

首次部署会很快完成。接下来，我们需要为 Pages 函数注入必要的配置信息。

1.  进入您刚刚部署的 Pages 项目，点击 **设置 (Settings)** -> **函数 (Functions)**。
2.  在此页面完成以下三项配置，**每添加一项后，Cloudflare 都会自动为您触发一次新的部署**。

    #### 1. R2 存储桶绑定 (R2 Bucket Bindings)
    * 点击 **添加绑定 (Add binding)**。
    * **变量名称 (Variable name)**: `R2_BUCKET`
    * **R2 存储桶 (R2 bucket)**: 从下拉列表中选择您在第二步创建的 R2 存储桶。

    #### 2. 环境变量 (Environment Variables) - R2 公开域名
    * 点击 **添加变量 (Add variable)**。
    * **变量名称**: `R2_PUBLIC_DOMAIN`
    * **值 (Value)**: `https://images.yourdomain.com` (您在第二步中记下的 R2 公开 URL)。

    #### 3. 密钥 (Secrets) - 上传凭证
    * 点击 **添加密钥 (Add secret)**。
    * **密钥名称**: `AUTH_TOKEN`
    * **密钥值**: 输入一个**您自己设定的复杂密码**，作为上传接口的凭证。

等待最后的部署完成后，您的图床就完全可用了！

---

## 🎮 如何使用

1.  访问您的 Cloudflare Pages 应用域名（例如 `my-uploader.pages.dev` 或您绑定的自定义域名）。
2.  在 **Auth Token** 输入框中，填入您在第四步中设置的 `AUTH_TOKEN` 的值。
3.  选择一张图片，点击上传。
4.  上传成功后，下方会显示图片预览和多种格式的分享链接，点击“复制”即可使用。

## 📄 许可证

本项目采用 [LGPL License](./LICENSE) 授权。