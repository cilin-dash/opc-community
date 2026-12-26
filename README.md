# 北京高校 OPC 社区 · 社区网站（首期 FDE 公益实训课第 1 组）

> 在线看：https://cilin-dash.github.io/opc-community/  
> 北京高校 OPC 社区首期 FDE 公益实训课第 1 组 · 2026 年 12 月

这份包保留了从调研、产品设计、网站开发到 FastGPT 问答迭代的过程，以及可以在自己电脑上运行和修改的教学版本。组员可以先看成品，再挑一块换成自己的数据。

## 先打开网站

1. 把整个 ZIP 解压到普通文件夹。进入 [website/dist](website/dist)，双击 [index.html](website/dist/index.html) 预览。
2. 想完整体验搜索、点赞和双端工作台，建议按下面步骤开启本地服务。首页顶部可以分别进入「个人体验」和「企业体验」。使用样例身份即可。
3. 想体验问答，点击右下角「问问 OPC」。网页里的这个窗口用本地数据回答，可以离线运行。想调试大模型和节点连线，再导入包内的 FastGPT 工作流。

## 从源码运行

电脑安装 Node.js 18 或以上版本。在终端进入解压后的 website 文件夹。这里没有第三方运行依赖。

    npm run build
    npm start

浏览器打开 [本机预览](http://127.0.0.1:8066/)。测试完在终端按 Ctrl+C 结束服务。Windows 如果无法运行 npm，可以依次用 node build.cjs、node serve.cjs。

若 8066 端口被占用，可先停止旧预览，也可以选择其他端口。

    # macOS / Linux
    OPC_DEMO_PORT=8067 npm start

    # Windows PowerShell
    $env:OPC_DEMO_PORT = '8067'
    node serve.cjs

## 包内材料

| 文件或目录 | 用途 |
| --- | --- |
| [完整开发过程](docs/01_开发过程.md) | 看项目怎样从需求和访谈走到上线，包含取舍、问题和验收结果 |
| [模块复用指南](docs/02_模块复用.md) | 挑一条业务线换数据，并把修改同步给网站和工作流 |
| [测试题与预期结果](docs/03_测试与验收.md) | 可直接用来做网页、工作流和模拟业务验收 |
| [网站源码](website/) 与 [离线预览](website/dist/) | 用源码构建，也可以先看本次预制的 21 个页面 |
| [样例数据](website/src/data/catalog.json) | 统一维护人物、单位、岗位、作品和活动 |
| [FastGPT 工作流](fastgpt/opc-training.workflow.json) | 在自己的工作区导入，配置模型后调试。四条资料分支共用样例数据 |
| [来源与使用范围](docs/04_来源与使用范围.md) | 说明保留、替换和复用的材料 |
| [交付验收记录](docs/05_交付验收记录.md) | 本次教学包的实际核查范围 |

## 改一条就能验证

打开 website/src/data/catalog.json。找到 jobs 里的 op-ai，把其 title 改成「机器人应用开发实习生」，在 skills 里加入「机器人」。重新执行 npm run build，在岗位查询中搜「机器人」。让问答也使用新数据时，在 website 中再执行 npm run export:workflow，并把更新后的 JSON 导入自己的 FastGPT 副本。

个人与企业工作台用于本机演练，同一浏览器内可以来回切换身份。请用虚构资料测试。正式注册、跨设备同步、简历原件管理及真实投递需要独立的服务端与权限机制。
