# FocusTap

**English** · [简体中文](#简体中文)

FocusTap tracks uninterrupted focus on macOS and Windows. Marking a distraction with a global shortcut does not open a window, play a sound, or take focus from your work.

<img src="preview-en.png" width="350" alt="FocusTap in English with sample data"> <img src="settings-en.png" width="350" alt="Language and edge settings">

[Download](https://github.com/ZanderAN07/FocusTap/releases) · [Build status](https://github.com/ZanderAN07/FocusTap/actions)

Unzip and open `FocusTap.app` on macOS. On Windows x64, run the portable `.exe`. These builds have no developer certificate or notarization, so the operating system may show a security warning.

## Screen edge and language

A narrow status strip sits on the right edge of the primary display. Hover to expand the panel and move away to collapse it. The collapsed strip lets clicks pass through. The expanded panel does not take keyboard focus. Settings lets you choose the left or right edge, a vertical position, or **Tray only**. The menu bar or system tray icon remains available.

The interface follows the system language by default. You can choose English or Simplified Chinese. Preset distraction reasons follow the selected language, while edited notes keep their original text.

## Customization

- **Display** lets you choose a light, dark or system theme and hide individual stats or recovery times.
- **Edge** controls strip width (3–16 px), hover delay (0–1000 ms), and separate colors for focus and distraction.
- **Keys** lets you change both action keys and edit up to nine numbered reasons. Rename, move up or remove entries. Blank entries are dropped on save and remaining entries are numbered in order.
- **Reset** loads defaults. Choose Save to apply them or Cancel to discard your changes. Your history keeps its original reasons.

## Shortcuts

Hold **Control + Option** on a Mac or **Ctrl + Alt** on Windows, then press a key below. Change the modifier combination or disable the number shortcuts in Settings.

| Key | Action |
| --- | --- |
| Space | Start focus → mark a distraction → resume focus |
| 1 / 2 / 3 / 4 / 5 | Log a reason: stray thought, phone, interruption, stuck, or tired |
| Enter | End the session without counting a distraction |

Gray means ready, green means focusing, and orange means distracted. Click the menu bar or tray icon to view history. Click a reason to edit it, then press Enter to save. Press Esc to hide the panel. If a shortcut conflicts with another app, change its modifier combination in Settings.

Click the trash icon beside an interval and choose **Delete entry** to remove that interval and its reason. Cancel or press Esc to keep it. Totals update immediately.

## Statistics and privacy

- Marking a distraction ends the current focus interval. The next interval starts when you resume. Recovery time is shown separately. The timestamp reflects when you *noticed* the distraction.
- Durations use `mm:ss` or `hh:mm:ss`. Daily totals follow local midnight and include the active interval. The median uses completed intervals ending that day. Locking the screen, suspending the computer, or quitting normally ends the interval. An unfinished interval is discarded after an unexpected exit.
- No account is required. History is stored as plain-text `history.json` in `~/Library/Application Support/FocusTap/` on macOS or `%APPDATA%\FocusTap\` on Windows. Records stay on each device.

## Development

Use Node.js 24. Run `npm ci`, `npm test`, and `npm start` from the project directory. `npm start -- --smoke-test` checks the interface and saving with temporary data. `npm run build` builds for the current platform. GitHub Actions builds for Apple Silicon Macs, Intel Macs, and Windows x64.

## 简体中文

FocusTap 使用全局快捷键记录每次连续专注的时长，支持 macOS 和 Windows。记录走神时不弹窗、不响铃，也不会切换正在使用的窗口。

<img src="preview.png" width="350" alt="FocusTap 中文界面，使用演示数据">

[下载桌面版](https://github.com/ZanderAN07/FocusTap/releases) · [自动构建](https://github.com/ZanderAN07/FocusTap/actions)

Mac 解压后打开 `FocusTap.app`，Windows x64 直接运行便携版 `.exe`。构建版本尚无开发者证书或公证，系统可能显示安全提示。

### 侧栏与语言

主屏右边缘有一条窄状态条，悬停展开，移开自动收起。收起时点击可穿透，展开时不会抢走键盘焦点。在「设置」中可选择左侧、右侧或仅托盘，以及靠上、居中或靠下。菜单栏或系统托盘入口始终可用。

语言默认跟随系统，也可选择简体中文或英语。预设走神原因会随语言切换，自定义备注保持原文。

### 自定义

- **显示**可选浅色、深色或跟随系统，各项统计与恢复用时可单独隐藏。
- **侧边栏**可设置宽度（3–16 像素）、悬停延迟（0–1000 毫秒）、专注和走神颜色。
- **快捷键**可改用字母键，数字键对应的原因最多 9 个，可改名、上移或删除。保存时会跳过空白项并按顺序重新编号。
- **恢复默认**后点保存才会生效。取消可放弃本次修改。历史记录保留当时的原因。

<img src="edge-zh.png" width="350" alt="侧边栏设置"> <img src="keys-zh.png" width="350" alt="自定义快捷键和原因">

### 快捷键

按住 Mac 的 **Control + Option** 或 Windows 的 **Ctrl + Alt**，再按下表中的键。可在「设置」中更换组合键或关闭数字快捷键。

| 按键 | 动作 |
| --- | --- |
| 空格 | 开始专注 → 标记走神 → 恢复专注 |
| 1 / 2 / 3 / 4 / 5 | 直接记录走神原因，依次为临时念头、手机、消息或他人、任务卡住、疲劳发呆 |
| Enter | 结束，正常结束不算走神 |

灰色表示待开始，绿色表示专注，橙色表示走神。点击菜单栏或托盘图标查看历史。点击原因可修改，按 Enter 保存。按 Esc 收起面板。若快捷键与其他应用冲突，可在「设置」中更换组合键。

点击一条记录右侧的垃圾桶，再点「删除记录」即可删除该时段和对应原因。点「取消」或按 Esc 可保留记录。统计会立即更新。

### 统计与隐私

- 按下走神键时结束当前专注时段，恢复后才开始下一段。恢复用时单独显示。记录的是你**察觉**走神的时间。
- 时长使用 `分:秒` 或 `时:分:秒`。每日总计按当地午夜切分，包含当前专注时间。中位数按当天结束的完整时段计算。锁屏、休眠或正常退出会结束计时，异常退出后丢弃未结束的时段。
- 无需账号。记录以明文 `history.json` 保存在 macOS 的 `~/Library/Application Support/FocusTap/` 或 Windows 的 `%APPDATA%\FocusTap\`。两台设备分别保存记录。

### 开发

使用 Node.js 24。在项目目录运行 `npm ci`、`npm test`、`npm start`。运行 `npm start -- --smoke-test` 可用临时数据验证界面和保存功能。运行 `npm run build` 构建当前平台版本。GitHub Actions 负责构建 Apple Silicon、Intel Mac 和 Windows x64 版本。

## License / 许可证

MIT License
