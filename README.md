# Pixel Studio

**v0.1.0 · Orca Desktop ≥ 1.4.260 · [MIT](LICENSE)**

![Pixel Studio preview at dusk / 黄昏工作室预览](studio.png)

## 中文

把 Orca 右侧栏变成像素工作室。窗边是编码与思考区，机柜显示测试状态，前台铃铛提示需要你处理的请求或失败，咖啡角留给休息或已完成任务的成员。

- **Auto** 在没有活跃成员时展示六位示例角色；**Live** 始终显示真实列表；**Preview** 仅展示示例，不会跳转到真实工作区。
- 点击角色或下方名单，查看工作区、分支和最近的任务信息，切换造型或跳转。位置不足时，选中名单中的成员可让其出现在场景中。
- 灯光随本地时间变化，也可手动选择清晨、午后、黄昏或夜晚。角色、模式和灯光偏好保存在插件私有存储。
- 仅显示 Orca 的 `agents.list` 返回的成员。工作中的细分状态来自标题关键词，进度动画并非实际百分比；失败依赖实时事件。插件不读取终端输出。

**本地加载**：在 Orca 设置中开启插件，在仓库根目录执行下方命令。检查权限后，把 `FINGERPRINT` 替换为第一次加载返回的指纹。无需安装依赖或构建。

```sh
orca plugin dev load .
orca plugin dev load . --approve FINGERPRINT
orca plugin open local.pixel-studio
```

**权限**：可信工作进程以当前用户身份运行。`workspace:read`、`agent:read` 用于列表和事件；`workspace:write` 仅用于点击跳转；`storage:own` 保存偏好。计划：v0.2 增加工作区筛选和更多座位，v0.3 增加自定义房间和角色包。

## English

Watch the team in Orca’s right sidebar. Coding and thinking share the window desks, testing lights up the rack, requests and failures go to the bell, and idle or finished agents relax in the cafe.

**Local install:** enable plugins in Orca Settings, then run the three commands above from this checkout. Review the permissions and replace `FINGERPRINT` with the first command’s approval fingerprint. No build or package install is needed. Remove with `orca plugin dev unload .`.

**Auto** shows six samples when nobody is active. **Live** always shows the real roster, including completed agents. **Preview** shows samples only, with navigation disabled. Select a character or roster entry to see the workspace, branch and activity, change appearance or focus a live terminal or workspace. Selecting an offstage member brings them into the room. Lighting follows local time or a manual setting. Hidden panels stop animating; unfocused panels slow down.

Only agents and bots exposed by `agents.list` appear. Coding, thinking and testing are inferred from working titles and task names. The build indicator is animated, not measured progress. Failure and interrupted outcomes depend on status events received during this worker’s lifetime.

**Access:** the isolated HTML canvas talks to a trusted Node worker running as your OS user. `workspace:read` and `agent:read` supply lists and events; `workspace:write` is used only for user-initiated `terminal.focus` and `workspace.open`; `storage:own` saves appearance, source mode and lighting. No terminal output or transcripts are read.

```sh
orca plugin types .
orca plugin validate .
orca plugin check .
orca plugin test .
```

`check` validates the manifest but does not render HTML panels. Inspect a loaded panel with `orca plugin shot .`. See [Orca plugin authoring](https://github.com/stablyai/orca/blob/main/docs/reference/plugin-authoring.md).

**Roadmap:** v0.2 workspace filters and additional seats; v0.3 customizable rooms and character packs. [Lucide icons](src/icons/LICENSE) are distributed under their own license.
