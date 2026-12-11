# dsh-paper-themes

极简轻量的 **DeepSeek Harness (DSH)** 主题包插件：主打素雅耐看的**旧书页**质感，并内置**自定义背景图**接口。

> **零性能负担**：全程 **0 `MutationObserver`、0 `setInterval`、0 DOM 轮询**。纯靠覆写 DSH 原生 CSS 令牌（`--dsw-alias-*` / `--dsw-specific-*` / `--dsw-menu-surface-fill`）与单次挂载的悬浮面板工作，超长对话也不卡顿。

## 效果预览

### 旧书页（默认）
![旧书页](./assets/parchment.png)

### 雨夜松烟
![雨夜松烟](./assets/pine.png)

### 青瓷雾白
![青瓷雾白](./assets/celadon.png)

### 悬浮设置面板（`Alt + T`）
<img src="./assets/panel.png" alt="纸韵主题设置面板" width="340" />

## 内置主题

| 主题 | ID | 风格说明 |
|---|---|---|
| **旧书页**（默认） | `parchment` | 温润泛黄古纸底色（`#F3EBD8`）、古书脊侧边栏、浅米白笺纸输入框、极淡内联 SVG 纸纤维噪点与四周暗角、朱砂印泥红点缀（`#9E4731`） |
| **雨夜松烟** | `pine` | 深夜护眼暗青底色，松烟墨灰层次与柔光苔青点缀 |
| **青瓷雾白** | `celadon` | 清透天青浅雾感，适合白天长时间阅读 |
| **原版默认** | `off` | 一键还原 DSH 原生配色（自定义背景图仍可独立保留） |

自动同步 `body[data-ds-dark-theme]`，无论 DSH 原先处于深色还是浅色模式，切换主题后侧边栏、输入框、弹出菜单和代码高亮都不会串色。

## 安装

在 DSH 插件管理器中直接安装 GitHub 仓库：

```
github:lqy39284610-hub/dsh-paper-themes
```

重启 DSH（或 `Ctrl + R` 刷新窗口）即可生效。

## 使用方法

- 点击窗口右上角半透明的「**主题**」小胶囊，或按快捷键 **`Alt + T`** 唤出设置面板。
- **自定义背景图**：
  - 点击「**选择本地图片**」直接选取本机图片（通过浏览器 IndexedDB 持久化，重启不丢）；
  - 或粘贴图片 URL / `data:URI`；
  - 实时调节**背景显影（透明度）**、**背景模糊**、**纸面纱罩（文字可读性遮罩）**三个滑杆。

## 开发者 JS 接口

插件在浏览器端暴露了 `window.dshPaperTheme`，方便其他脚本或控制台直接联动：

```js
// 切换主题
window.dshPaperTheme.setTheme("parchment") // "parchment" | "pine" | "celadon" | "off"

// 设置背景图与参数
window.dshPaperTheme.setBackground("[https://example.com/bg.jpg](https://example.com/bg.jpg)", {
  opacity: 38,
  blur: 2,
  veil: 74,
})

// 清除背景图
await window.dshPaperTheme.clearBackground()

// 读取当前状态 / 打开或关闭面板
window.dshPaperTheme.getState()
window.dshPaperTheme.openPanel()
window.dshPaperTheme.closePanel()
```

## License

MIT
