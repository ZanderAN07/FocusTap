# FocusTap

用一个全局快捷键记录一次专注能持续多久。支持 macOS 和 Windows，记录时不弹窗、不响铃、不切换窗口。

<img src="preview.png" width="350" alt="FocusTap 菜单栏面板，使用演示数据">

[下载桌面版](https://github.com/ZanderAN07/FocusTap/releases) · [自动构建](https://github.com/ZanderAN07/FocusTap/actions)

Mac 解压后打开 FocusTap.app，Windows x64 直接运行便携版 exe。当前版本没有开发者证书或公证，系统可能提示无法验证开发者。

## 侧栏与语言

主屏右边缘有一条窄状态条，悬停展开，移开自动收起。状态条不拦截点击，展开时不会抢走键盘焦点。在「设置」中选择左侧、右侧或仅托盘，以及靠上、居中或靠下。菜单栏和托盘入口始终保留。

语言默认跟随系统，可选简体中文或 English。预设原因会随语言切换，自定义备注原样保留。

## English

FocusTap records uninterrupted work on macOS and Windows. Hover over the thin strip on the right edge of your primary display to check the timer without switching apps. Move away to collapse it. In **Settings**, pick English or Simplified Chinese, move the strip to either edge, or choose **Tray only**.

Hold Control + Option (Mac) or Ctrl + Alt (Windows) and tap Space to start, mark a distraction, or resume. Use the same modifiers with 1–5 to log a reason immediately, or Enter to end a session. Edit reasons in the history list. All records stay on your device.

<img src="preview-en.png" width="350" alt="FocusTap in English"> <img src="settings-en.png" width="350" alt="Language and edge settings">

## 操作

按住 Mac 的 Control + Option 或 Windows 的 Ctrl + Alt，再按下表中的键。首次打开可点右上角「设置」更换组合键或关闭数字键。

| 按键 | 动作 |
| --- | --- |
| 空格 | 开始 → 标记走神 → 恢复专注，循环使用 |
| 1 / 2 / 3 / 4 / 5 | 专注时直接标记走神，分别为临时念头、手机、消息或他人、任务卡住、疲劳发呆 |
| Enter | 结束，正常结束不算走神 |

灰色表示待开始，绿色表示专注，橙色表示走神。点击托盘图标查看历史，点右侧的原因可改写，回车保存。Esc 收起，右键托盘图标可退出。全局快捷键会占用相应组合，若与其他应用冲突请在设置中调整。

## 统计和隐私

- 按下走神键时结束本段。按空格恢复后才开始下一段。恢复时间单列。计时反映你察觉走神的时刻。
- 时长采用 分:秒 或 时:分:秒。每日总计按当地午夜切分，包含当前专注时间。中位数按当天结束的完整时段计算。锁屏、休眠或正常退出会结束计时。异常退出时丢弃未结束的时段。
- 不需要账号。记录为本机明文 history.json，保存在 macOS 的 `~/Library/Application Support/FocusTap/` 或 Windows 的 `%APPDATA%\FocusTap\`。两台设备独立记录。

## 开发

使用 Node.js 24。在项目目录运行 `npm ci`、`npm test`、`npm start`。运行 `npm start -- --smoke-test` 可用临时数据验证界面和保存功能。运行 `npm run build` 构建本机版本。GitHub Actions 负责构建 Mac Apple Silicon、Intel 和 Windows x64。

MIT License
