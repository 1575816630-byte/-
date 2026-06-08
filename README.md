# AFTERS Truth or Dare

AFTERS 的真心话大冒险小程序原型。

## 当前版本

- 首次进入状态：选择模式和强度后开始抽题
- 核心抽题页：真心话 / 大冒险 / 混合，轻松 / 熟络 / 深入
- 真实题库：从飞书多维表格同步生成 `src/questions.generated.js`
- 反馈入口：根据现场效果选择「真不错」或「一般般」，直接进入下一题
- 结束本局：目前有一版局后报告草稿，后续会继续设计成更有传播感的聚会报告

## 本地启动

```bash
npm install
npm run dev
```

默认会启动 Vite 开发服务，终端里会显示本地预览地址。

## 同步题库

如果已经安装并登录 `lark-cli`，可以运行：

```bash
npm run sync:questions
```

脚本会从飞书多维表格同步题库，并覆盖生成 `src/questions.generated.js`。如果只是修改界面，不需要同步题库。
