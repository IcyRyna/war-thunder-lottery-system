# 中文界面字体

`noto-sans-sc-ui.woff2` 由 Google Fonts 的 Noto Sans SC 可变字体生成，覆盖 GB2312 常用汉字、当前 public/server 文案、拉丁扩展字母、西里尔字母与常用标点，保留 400–700 字重。站点自行提供字体，不依赖 Google Fonts 在线服务；系统字体为缺字和加载期间的回退。

原始文件：https://github.com/google/fonts/blob/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf

源文件 SHA-256：`a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da`。

许可证及原始版权说明见 `OFL-NotoSansSC.txt`，字体不单独售卖。

如需重建，使用 Python 3 与 `fonttools[woff]==4.66.0`，将原始 TTF 下载到项目外，执行 `python scripts/build-ui-font.py C:/path/NotoSansSC.ttf`，再运行 `npm run version:stamp`。Python 只用于维护字体，主站运行仍只需要 Node.js。
