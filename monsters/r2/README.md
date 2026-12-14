# 雾谷异兽录 · 引灯魈 / 驮月蟾

这是一套原创的低多边形怪物外观与动作模块，面向「风铃岬」V6 的双足角色。美术围绕纸灯、蓝织带、石莲台与月纹展开。没有调用在线服务，不含影片、外部角色模型或付费素材。

## 先看成品

- 设定板见 `引灯魈.png`、`驮月蟾.png`。上方是本项目自行绘制的三向设计简图，下方是同一模型在中性光下的正、侧、背视图。它们不是外部原画。
- `plate.html?id=lantern` 与 `plate.html?id=moon` 是可编辑设计板；PNG 三视图取自实际游戏网格，位于 `proof/study-*.png`。
- 完整离线工程版可直接打开 `release/index.html`。开场点选对手，再开始战斗。默认引灯魈；可在 URL 后加 `?monster=moon` 直接预选驮月蟾。刷新页面可以重新选。电脑：WASD / 方向键移动、J 连击、K 格挡、空格翻滚。手机：左摇杆与右侧三个动作按钮。
- 模块精简版仅含动作、网格、接入脚本、设定及测试。没有离线游戏入口时，用下方动作代码即可不依赖渲染器单独运行。

## 模块怎么改

| 文件 | 职责 |
|---|---|
| `motion.js` | 已展开的纯 JavaScript 动作模块。使用秒、弧度和场景单位。无需 Three.js、浏览器或音频。 |
| `curves.js` | 完整工程中用于生成动作模块的曲线源。修改曲线后重生成，切勿同时改生成文件。 |
| `creatures.js` | 可见造型、耳尖、眼睛、颊鳍、纸穗、织带、月盘的运动与局部压地约束。不作碰撞或伤害判定。 |
| `select.js`、`picker.html`、`picker.css` | 开场选择。战斗中禁止切换，避免可见模型和攻击预告错位。 |
| `apply.py` | 将网格和动作模块接入带有 V6 锚点的未打包页面。输入、输出路径必须不同；不修改源文件。 |
| `test-motion.js` | 在 Node.js 中检查动作过渡、时钟、分支和有限数值。 |
| `compile_clips.py` | 从 V6 基础页提取本项目已有的关键帧，与曲线合成 `motion.js`。 |

### 单独读取动作

Node.js 18+ 可在解压目录运行：

```js
const motion = require('./motion.js');
const timing = motion.schedule('heavy', {result:'block'});
const impact = motion.at('heavy', timing.contact, {result:'block'});
console.log(timing, impact.pose, impact.ornaments);
const leap = motion.at('lunge', 1.05);
console.log(leap.pose, leap.hocks);
```

- `heavy` 对应 `slam`，`sweep` 对应 `quake`，`lunge` 对应 `rush`。另有 `at('idle', t)`、`at('stagger', t, {attack:'rush'})`。浏览器普通脚本可在后续脚本中直接使用 `SnowMonsterMotion`。
- `schedule(move, {angry:false, result:'miss'})` 的 result 取 `miss`、`block`、`hit` 或 `parry`。返回预备、推进、命中时点、接触后的状态、随动段结束点（相对接触）、总恢复时长与总结束时间。随动段属于恢复段，**不要重复相加**。命中时点是相对本轮起势的仿真秒数，不包含停帧、暂停和渲染开销。
- 普通状态：重击 0.94 + 0.108 = 1.048 秒，双手砸地 1.17 + 0.108 = 1.278 秒，跃扑 0.68 + 0.72 = 1.4 秒。跃扑落地后的伏地、起身共 2.18 秒，精准格挡后失衡 2.08 秒。受击或其他条件导致的状态切换以战斗逻辑为准。
- 实时接入优先用 `motion.sample({attack:'rush', phase:'recover', time:0.4, span:2.18})`；`phase` 为 `watch / approach / wind / lunge / recover / stun / fall / still`。死亡转场可传第二参数 `{fallKeys}`，从最后姿态接入倒下轨迹。
- `pose` 顺序见 `motion.anatomy`：髋高、俯仰、扭转、身体横纵位移、主手 XYZ、副手 XYZ。左右由运行时 `B.side` 镜像。抬脚、脚跟角、后撤、张幅及髋部补偿在 `hocks`，非跃扑时为 null。`ornaments` 是次级动画权重。`atContact` 是接触附近 75 毫秒的表现窗口，**并非发伤事件**；不要按帧重复伤害。重力、实际移动、格挡、生命值和碰撞仍由主游戏计算。

### 完整离线工程重建

若为精简版，先提供自己的同版 V6 基础页，向 `compile_clips.py` 显式传入页路径。完整版已附 `moon-source.txt` 和 MIT 授权的 Three.js 本地引擎，无需 npm 安装。

```sh
python3 compile_clips.py moon-source.txt
node test-motion.js
python3 apply.py moon-source.txt prototype.txt
python3 build.py
```

在原型中需要新增造型时，参考 `make(id)`：在胸部、头部、双臂、双腿的挂点上构造网格，保存可见根节点，提供装卸、复位、每帧更新，并在选择器登记相同的 id。这是共用骨架的程序化外观，不是任意 GLB/FBX 的自动绑定器。整合其他带有角色选择界面的版本时，需要另外为人物和怪物选择器预留互不遮挡的位置。

## 美术检查与边界

引灯魈用淡色戏面、斜耳与前突的面部形成尖轮廓；游戏中把宽袖做成斜口，让出前臂弯折空间。初版眉饰侧看悬空，已改成沿曲面贴合的折线；背部从简单圆章换成弯月嵌漆与浅蓝编带。驮月蟾的概念简图强调圆形，模型用立体月球配薄金环，严格侧视时圆环呈细线。已增加石莲台承托与背带，月纹随球面曲率贴合。

压地时只柔性收束可见网格最下方的 0.056 个单位，不移动角色根节点或更改命中判定。共享几何首次受压时才复制，避免改变同场其他网格。动画曲线与游戏命中相互独立；两只怪物的身体动作共用，不是两套 AI。不同配件会有不同延迟。软件渲染在重叠薄片处可能有小面积三角面排序差异，实机性能还需按目标设备验证。
