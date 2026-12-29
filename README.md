# 英语单词记忆

<p align="center"><img src="icons/icon-192.png" width="144" height="144" alt="英语单词记忆图标"></p>

一个只供个人使用的英语单词记忆工具：记录 **英语缩写 → 中文释义 → 英文全称** 与 **英语单词 → 中文释义**，通过「英语缩写 / 英语单词 / 混搭」三个模块浏览、回忆和朗读。

浏览器直接可用，可安装到手机主屏幕；**首次联网加载后，核心功能完全离线可用**。词库只保存在当前设备的浏览器里，没有账号、没有服务器数据库、不会上传学习数据。

## 功能

- **英语缩写**：三列表格（缩写 / 中文释义 / 英文原文），按缩写栏宽 25% / 35% / 40%。
- **英语单词**：两列表格（英文原文 / 中文释义），列宽 45% / 55%。
- **混搭**：缩写与单词合并展示；长按缩写行进入聚焦模式（只留这一行并展开英文全称），再次长按恢复。
- **增删改**：批量新增、批量删除（二次确认）、长按 500ms 编辑任意单元格；内容过长最多三行省略。
- **排序**：正序按第一列字典序；乱序每次洗牌；排序只在本次会话内保持。
- **朗读**：点击选中起始行（不选则从第一行开始），按当前显示顺序逐行朗读；英文用英语语音、中文用中文语音；支持暂停 / 继续，行间停顿 0.75 秒。缩写逐字母读（如 NASA 读作 N-A-S-A）→ 中文释义 → 英文全称。朗读开始后当前行固定在列表可视区约中上位置（约 38% 高度）并自动跟随；播放中锁定列表滑动；暂停后可自由滑动并点选其他行作为新起点。
- **数据管理**：导入 .xlsx / .csv（识别类型、预览前 5 行、列映射、重复逐条处理），导出 JSON 完整备份、分别导出 CSV、下载模板、从 JSON 恢复（二次确认）。
- **本地持久化**：`localStorage` 单键 `wordmem.v1`，每次写操作立即保存。

完整需求见 [docs/PRD.md](docs/PRD.md)，交互细节见 [docs/页面结构与交互设计.md](docs/页面结构与交互设计.md)，使用步骤见 [docs/使用说明.md](docs/使用说明.md)。

## 文件结构

| 路径 | 说明 |
|---|---|
| `index.html` | **PWA 版本入口**（GitHub Pages 首页），与 `word-memory.html` 功能相同，多了 manifest 引用与 Service Worker 注册 |
| `manifest.webmanifest` | Web App Manifest：名称、图标、`standalone` 独立窗口、`start_url` / `scope` 均用相对路径 |
| `sw.js` | Service Worker：预缓存应用外壳，缓存优先，断网可启动；带版本号以便更新 |
| `icons/` | 自绘图标：192 / 512（any）及 192 / 512（maskable） |
| `word-memory.html` | 原始单文件离线版（仍然可用，双击即可在 Chrome / Edge 打开） |
| `docs/` | PRD、交互设计、使用说明 |
| `.nojekyll` | 告诉 GitHub Pages 原样发布静态文件，不做 Jekyll 处理 |

## 在线使用

### 从 GitHub Pages 安装（当前线上版本）

GitHub Pages 已开启，访问地址：<https://hmdsj31.github.io/word-memory/>

用手机 Chrome 打开后，菜单 `⋮` →「安装应用 / 安装并创建快捷方式」。如果桌面没有出现图标，请检查手机的「桌面快捷方式」权限和 Chrome 的「安装应用」网站权限。

### 从单文件离线使用

下载 `word-memory.html`，用电脑或安卓 Chrome / Edge 打开即可，不需要网络、不需要安装。原始单文件版不包含 PWA 图标与离线缓存外壳。

### 本地预览

在仓库根目录执行：

```bash
python -m http.server 8080
```

然后访问 `http://localhost:8080/`。Service Worker 只在 `https://` 或 `localhost / 127.0.0.1` 下注册；直接双击 `index.html` 仍可按单文件方式使用，但不会启用离线缓存外壳。

## 数据与隐私

- 词库保存在当前浏览器的 `localStorage`（键名 `wordmem.v1`）；应用没有后端，没有自动同步，没有第三方统计或外部请求。
- 托管平台只存放应用外壳（HTML、manifest、Service Worker、图标、文档）；本仓库**不包含**任何个人词表、Excel 文件、JSON 备份或密码。
- **不同网址的数据互相独立**：例如 Cloudflare Pages 的地址和 GitHub Pages 的 `github.io` 地址各有一份词库。换地址前请在旧页面「导出备份」为 JSON，再到新页面的「恢复备份」。
- 清除浏览器站点数据、卸载浏览器或更换设备可能丢失词库。请定期在首页「导出备份」保存 JSON；不同设备之间用该 JSON 手动迁移。
- 朗读使用浏览器自带的 `speechSynthesis`（Web Speech API），不联网、不打包音频；中文发音取决于设备是否安装中文语音。Android 系统 WebView 不支持 `speechSynthesis`，请使用 Chrome / Edge 等完整浏览器或安装为 PWA。

## 更新提示

修改了应用文件（尤其是 `index.html`、`manifest.webmanifest` 或图标）时，需要把 `sw.js` 里的 `CACHE_NAME` 版本号加一，再部署。浏览器联网时会后台检查新的 `sw.js`，更新通常需要重新打开应用一次生效。只修改文档、README 不需要改版本号。

## 技术形态

- 纯原生 HTML + CSS + JavaScript，零第三方依赖、零构建步骤。
- 移动优先：桌面最大内容宽度 900px 居中，触控目标不小于 44px，控制栏吸顶、工具栏吸底。
- PWA 文件均使用相对路径，可部署在站点根目录或子路径（如 `https://<user>.github.io/word-memory/`）。
- 原单文件版内嵌 92 项开发自测，可用 `word-memory.html?selftest` 打开查看（仅供开发回归，不影响正常使用）。
