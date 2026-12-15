# PllanaCast CN 0.6.4 车机测试版

仅用于已具备兼容 MGU Store 部署环境的 BMW iDrive 7 MGU。未上车验证。请在车辆停稳、供电稳定时安装和测试。不得在行驶中操作视频。保留上游显示、焦点、音频及系统限制，未验证具体车辆的行驶锁止表现。

## 安装前

- 本地分支 pllanacast-cn 基于 pllanaio/bmw-airplay v0.6.3（4604be3b62909201d39de30c23bcba3081887b7b）。0.6.4 是本地版本号。保留原组件 ID，会覆盖同名版本，不能并排安装。请用本次 SHA256SUMS 区分同号文件。
- 保留原版两个 v0.6.3 安装包与设置备份。先查看部署状态，确认机型、可用空间、系统可用的 SDK 来源和旧版回滚条件。按原目录依赖核对 mgu-deploy 0.7.17、mgu-render 0.6.11、mgu-uplink 0.7.3 或兼容新版。没有兼容部署环境时请勿直接解压到车机或当作宝马 USB 固件刷入。
- 特别注意，原版接收器启动时会处理网络与 DNS 配置，并可自动卸载更早的 mgu-airplay 私有接收器。若状态中有该旧组件，请先保存对应旧安装源和备份；下面的双包回滚不会重建该旧组件。未改动无关系统服务。

## MGU Store 在线安装

1. 停车并备份原版。先确认能从原来源恢复应用和接收器。若没有可用备份，请先保留原版。
2. 打开 MGU Store 的软件源管理，添加 GitHub 来源 `15345654384/PllanaCast-CN`，选择 **Releases**，刷新。请保留原来源。若看不到两个 CN 组件，先不要卸载原版。
3. 核对来源、版本和依赖。应用为 PllanaCast CN，运行时为 PllanaCast CN 接收器。商店若提供配套安装，检查安装清单包含同源的两项。若需手动选择，先接收器后应用。
4. 若显示同一 ID 已从其他来源安装，单纯移除软件源不能解除组件占用。确认备份和原版恢复途径后，才在商店依次卸载旧应用 `pllana_airplay` 和旧接收器 `pllana-airplay-receiver`。若有其他应用依赖该接收器，请停止并检查，勿强制删除。按提示完成重启后，刷新并选择 CN 来源安装两项。勿卸载共享工具。
5. 按商店提示重启，确认两项均来自 CN 来源且版本一致。启动应用选择“连接”。使用手机夸克的 DLNA 投屏，发现名称沿用 PllanaCast for BMW。

通过商店恢复时，先断开投屏，再依次卸载 CN 应用和接收器，回到 `pllanaio/bmw-airplay` 的 Releases 安装配套原版。商店可能只提供原作者最新版本，若必须回到 v0.6.3 请使用事先备份的原包。跨源卸载重装可能清空配置和历史回滚包。

## 本地双包安装

在电脑将两份 tgz 和 SHA256SUMS 放到同一空目录，执行 `sha256sum -c SHA256SUMS`。两份都应为 OK。通过已有的授权维护通道将两个原封不动的 tgz 传到车机同一临时目录。以下命令按固定版本 MGU Store 的部署帮助编写，需要已有车机部署权限，未在实车执行。进入该目录，先只读检查。

```sh
D=/var/opt/mgu-deploy/mgu-deploy.sh
R="$PWD/pllana-airplay-receiver@0.6.4.tgz"
A="$PWD/pllana_airplay@0.6.4.tgz"
sh "$D" status
sh "$D" check --artifact "$R" --artifact "$A"
```

有错误、未知覆盖或缺少依赖时停止。检查通过后，在同一会话一次提交接收器和应用。

```sh
sh "$D" install --artifact "$R" --artifact "$A" --yes
sh "$D" status
```

按部署状态提示完成必要的车机重启，确认两项均为 0.6.4。运行 PllanaCast CN 并选择“连接”。手机接入同一网络，在夸克中选择 DLNA 投屏，接收端发现名沿用 PllanaCast for BMW。勿用系统屏幕镜像代替 DLNA 测试。原应用设置列表为空。

## 回滚或卸载

先断开投屏，关闭应用。两种操作只选一种。在新终端重新设置 D。若安装过程只成功了一项，仅回滚实际变更的组件。

回滚前确认两个组件各自保留的前一版均为目标版本。执行时如第一步报错，请停止并检查状态。

```sh
D=/var/opt/mgu-deploy/mgu-deploy.sh
sh "$D" rollback pllana_airplay --yes && sh "$D" rollback pllana-airplay-receiver --yes
sh "$D" status
```

没有匹配的保留版本时，用已备份的原版两个包替换上方 R、A 路径，重新执行 check 和 install。确认两项均已恢复 v0.6.3，再启动应用。若部署工具拒绝降级，先核实备份，按下面流程卸载本版后重新安装原版。卸载可能清除本地配置。

```sh
D=/var/opt/mgu-deploy/mgu-deploy.sh
sh "$D" uninstall pllana_airplay --yes && sh "$D" uninstall pllana-airplay-receiver --yes
sh "$D" status
```

只卸载上述两个组件，保留共享部署、联网与渲染工具。

## 锁屏问题的判别与复测

安卓夸克在宝马可续播，说明宝马并非对所有 DLNA 会话都要求手机亮屏。苹果夸克在电视可续播，说明 iOS 锁屏并非必然停止投屏。手机可能按接收端能力、网络和内容选择不同的媒体地址或代理路径。现有三个结果无法区分以下原因。

1. 收到 dlna_remote_pause 或 dlna_remote_stop 表示有控制端发出指令。UPnP 没有标明它是锁屏还是用户主动操作，应尊重该指令。
2. dlna_source_controller 表示媒体 URL 的 IPv4 地址与控制请求来源相同。若锁屏后只有 dlna_state_buffering 和 player_network_failed，手机代理被挂起或网络不可达值得优先排查。dlna_source_other_or_unknown 也包括域名，不能据此断定为公网直链。授权、解码和不支持的格式须分别排查。
3. 只有控制端不再轮询时，原版不会因此自动暂停。对于中断，DLNA 缓冲目标从 5 秒、8 MiB 调为 12 秒、12 MiB，实际时长取决于码率、源及插件。已知时长、已有进度且离片尾超过一秒的点播遇到网络错误时，每次设置地址最多按进度重载一次，记录 dlna_resume_network。持续断供、鉴权失效、直播和不可跳转的源不保证恢复。不会绕过 DRM。

请用同一部 iPhone、同一夸克版本、相同视频和清晰度，在相同网络下分别测电视和宝马，另用安卓作对照。先亮屏 30 秒，记录位置和锁屏时间，再锁屏至少 5 分钟，观察声音、画面、进度及解锁后跳转。单独测手动暂停和停止。请记录机型、iOS、夸克版本、MGU 软件版本和失败秒数。失败后尽快从应用数据目录 data/airplay/diagnostic.json 导出锁屏前后事件，仅分享时间及 dlna_、player_ 事件代码，不要分享链接、令牌或配对码。最近 60 条事件会滚动覆盖。

## 画面复测

原版 mgu_hls_output.h 固定目标宽高和方形像素，同时关闭补边，导致源先被非等比缩放。现在由 GStreamer 按源分辨率和像素宽高比等比缩放并补黑，跟随车机当前显示区域，复用原有 OP19 渲染。以 1920×720 显示 16:9 为例，有效画面为 1280×720，左右各 320 像素。请实车检查横屏、竖屏、超宽片源四角与圆形图案，以及控制栏出现、消失后的比例。源自带黑边会保留，暂停时尺寸切换可能等下一帧才生效。
