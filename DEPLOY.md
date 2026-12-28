# 腾讯云轻量应用服务器部署指南（支持线上后台增删改查 & 文件上传）

本项目已内置生产级零依赖 Node 服务（`server.mjs`），在 2 核 2G 的腾讯云轻量应用服务器上只需占用约 40MB 内存，且完整支持：
* 线上 `#admin` 后台实时增删改查（自动持久化写入服务器磁盘 `storage/site-content.json`）
* 线上直接上传头像图片、论文 PDF、个人简历等文件（自动保存到 `storage/uploads/`，单文件上限 25MB）
* 服务端后台口令鉴权（防未授权篡改）

---

## 第一步：选购腾讯云轻量应用服务器（避坑建议）

1. **配置**：**2 核 2G / 4M 带宽 / 40G 系统盘**（约 75 元/年）完全足够跑个人主页 + 后台 + 其他小工具。
2. **地域**：你在天津，首选 **北京** 节点（延迟最低）。
3. **系统镜像**：选 **Ubuntu 22.04 LTS** 或 **Ubuntu 24.04 LTS**（或直接选应用镜像里的 **Docker** 镜像）。
4. **放行防火墙端口**：买完后进入腾讯云控制台 → 轻量应用服务器 → **防火墙**，添加规则放行：
   * `80`（HTTP）
   * `443`（HTTPS）
   * `3000`（首次用公网 IP 测试时临时放行，配好 Nginx 80/443 后可关闭）

---

## 第二步：把代码传到服务器

在腾讯云控制台点击「登录」（或用本地终端 `ssh ubuntu@你的公网IP`），先把项目拉到服务器（也可以先推到你的私有/公开 GitHub 仓库再 `git clone`，或用 `scp` 直接上传）：

```bash
git clone https://github.com/pagehh/你的仓库名.git personal-site
cd personal-site
```

---

## 第三步：一键启动（任选方式 A 或方式 B）

### 方式 A：Node.js + PM2（最轻量，推荐）

```bash
# 1. 安装 Node.js 22 与 PM2（如未安装）
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2

# 2. 安装依赖并打包前端
npm install
npm run build

# 3. 设置后台管理口令并启动持久化守护进程（请把密码改成你自己的）
ADMIN_PASSCODE="你的安全口令" pm2 start server.mjs --name personal-site
pm2 save
pm2 startup
```

启动后，浏览器直接访问 `http://你的服务器公网IP:3000` 即可看到完整网站！
后台地址：`http://你的服务器公网IP:3000/#admin`

### 方式 B：Docker Compose（一行启动）

先编辑 `docker-compose.yml` 里的 `ADMIN_PASSCODE`，再执行：

```bash
docker compose up -d --build
```

---

## 第四步：绑定域名与免费 HTTPS（推荐）

1. **买域名并备案**：在腾讯云/阿里云买域名（`.com` / `.cn` / `.me`），在腾讯云 App 里免费提交 ICP 备案（大陆节点必做，约 1~2 周）。
2. **配置 Nginx 反向代理**：
   ```bash
   sudo apt-get install -y nginx certbot python3-certbot-nginx
   sudo cp deploy/nginx.conf.example /etc/nginx/sites-available/personal-site
   # 把文件里的 your-domain.com 改成你的域名
   sudo nano /etc/nginx/sites-available/personal-site
   sudo ln -s /etc/nginx/sites-available/personal-site /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   ```
3. **申请免费自动续期 HTTPS 证书**：
   ```bash
   sudo certbot --nginx -d your-domain.com -d www.your-domain.com
   ```

---

## 日常维护与备份

* **数据位置**：线上所有的内容与上传文件都存放在服务器目录 `storage/` 下（`storage/site-content.json` 与 `storage/uploads/`）。
* **更新代码不丢数据**：以后你更新页面样式代码，只需 `git pull && npm run build && pm2 restart personal-site`，`storage/` 里的数据和文件**完全不会被覆盖**。
* **定期备份**：随时可以在 `#admin` →「备份与安全」一键导出 `site-content.json`。
