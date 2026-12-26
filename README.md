# 大鹏展翅 II · Neon Break II

[**▶ 在线试玩**](https://r414999895-source.github.io/neon-fist/)　·　[版本下载](https://github.com/r414999895-source/neon-fist/releases)　·　[武器与闯关指南](docs/guide.md)　·　[反馈问题](https://github.com/r414999895-source/neon-fist/issues/new?template=bug_report.md)

![持剑主角与战锤首领在天台对峙](assets/images/cover.jpg)

单人横版格斗 · 电脑键盘 · HTML5 · 支持离线

<!-- release:start -->
**[最新版本 V0.1.0](https://github.com/r414999895-source/neon-fist/releases/tag/V0.1.0)** · [下载离线 ZIP](https://github.com/r414999895-source/neon-fist/releases/download/V0.1.0/neon-fist-offline.zip)

完整历史 · 25 次提交
- [f73a698](https://github.com/r414999895-source/neon-fist/commit/f73a698674c976598abfea0b88f33e5214c08031) docs: 发布 V0.1.0，整理游戏玩法、离线下载与版本记录
- [704124f](https://github.com/r414999895-source/neon-fist/commit/704124f96eb8c169a38825b84bafab0053a6a2d0) ci: 推送新标签后自动发布离线游戏、汇总变更并同步 README
- [3e2fa23](https://github.com/r414999895-source/neon-fist/commit/3e2fa239ad4dff0e5c804936024939bc3897beeb) ci: 在 Node 22/24 验证离线构建和游戏测试，通过后保存主分支游戏包
<!-- release:end -->

## 八关，八种武器

从落日天台一路打到极夜之巅，击败 40 名敌人。捡起敌人掉落的武器，你的必杀技也会随之改变。

- **近战突围**　长枪能直线穿刺，战锤适合在被包围时震开敌人。
- **远程压制**　用猎弓锁定落箭位置，或用机枪连续扫射。弹药耗尽后自动换回拳套。
- **首领换招**　第四关和第八关的首领会在半血时换武器。留意地上的红色预警，跳出攻击范围再反击。
- **雨夜战场**　蓝湾码头、霓光街市和极夜之巅会下雨，第六关雷暴高架还有闪电。

## 第一局怎么玩

1. 用电脑浏览器打开[在线版](https://r414999895-source.github.io/neon-fist/)，切到英文输入法，点击游戏画面或按回车。
2. 开局按 **E** 捡起长剑。用 **W / S** 和敌人站到同一排，靠近后按住 **J** 连击。
3. 留意左上角的能量条。等敌人排成一线，按 **L** 释放「裂光斩」。

**离线游玩**　在 [Releases](https://github.com/r414999895-source/neon-fist/releases) 的 Assets 中下载 `neon-fist-offline.zip`，解压后双击 `index.html`。无需安装 Node.js。想研究代码可以[下载完整源码](https://github.com/r414999895-source/neon-fist/archive/refs/heads/main.zip)。

![月影花园战斗画面，主角使用双刃，翼弓手的箭雨即将落在红圈内](assets/images/battle.jpg)

*第五关 · 月影花园。红圈是翼弓手的箭雨落点，看到预警就往圈外走。*

## 键盘操作

| 按键 | 动作 | 按键 | 动作 |
| --- | --- | --- | --- |
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | 移动 | <kbd>J</kbd> | 攻击，按住连击 |
| <kbd>K</kbd> | 跳跃躲避 | <kbd>L</kbd> | 满能量释放必杀 |
| <kbd>E</kbd> | 拾取或交换武器 | <kbd>P</kbd> | 暂停或继续 |
| <kbd>Enter</kbd> | 开始或战败后重试本关 | <kbd>R</kbd> | 从第一关重开 |

> 进度只在当前页面保留。临时离开请按 **P**，刷新或关闭页面会清空进度。

## 想了解更多？

- [八种武器与首领打法](docs/guide.md) · 查看耐久、弹药和各关补给。
- [版本记录](CHANGELOG.md) · 查看各版本的玩法与工程变更。
- [提出玩法建议](https://github.com/r414999895-source/neon-fist/issues/new?template=feature_request.md) · 说说你希望下一关加入什么。

## 开发与协作

游戏源码在 [src](src/)，根目录的 [index.html](index.html) 是可独立运行的成品。开发使用 Node.js 22 或 24，无需安装依赖。

```sh
node scripts/build.mjs
node scripts/build.mjs --check
node --test
```

[目录说明](docs/development.md) · [贡献指南](CONTRIBUTING.md) · [行为准则](CODE_OF_CONDUCT.md) · [安全报告](SECURITY.md) · [MIT 许可证](LICENSE)

## 发布新版本

将新标签推送到 GitHub 后，[发布工作流](https://github.com/r414999895-source/neon-fist/actions/workflows/release.yml) 会先运行检查，再上传离线 ZIP 和完整提交记录 `RELEASE_NOTES.md`，最后更新首页的版本链接。建议使用附注标签，把面向玩家的更新说明写入标签正文。
