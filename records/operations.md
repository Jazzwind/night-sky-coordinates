# 从读点到第四次交卷

按本次对话中可见的工具事件、修改记录、进度与交卷回溯编目。编号是本次归档添加的，分支内部有序，不把并行步骤伪排成单一时间轴。检索保留输入词，多个查询以 / 分隔。脚本只列作用与文件名，截图名只证明当时查看过，现存可见文件见[图证](../evidence/README.md)。失败标记包括非零退出和一次版面遮挡。未给单项执行时间的动作不插值。反复生成的同名文件仅有最后保留版本。

2026-12-26，UTC+8。I 为 16:04:34–16:31:45，L 和 S 为该轮并行核查。II-001 起 16:39:53–16:48:11，II-024 起 16:50:34–16:57:17，II-044 起 16:58:13–17:02:43。[题面和四次交卷](dialogue.md) · [天文计算](astrometry.md) · [原片核验](verification.md)

## 盲猜

### I-001 · 题面

出题。禁查项目目录和其他对话。

### I-002 · 对话

我会只用这条消息里可见的九张星空图和公开天文资料来解题，不访问你禁止的目录，也不查其他 Codex 对话。先把亮点跟星表配准，再用第 7 张的月亮和周围星点反推时间，同时用可视化技能做一个能拖动、缩放的天球。

### I-003 · 计算

核查绘图环境和天文计算库是否可用。

`终端`

### I-004 · 计算 · 遇阻

首次取 SciPy、Skyfield、JPL 读取器、SGP4 与离线数据包失败。

`6.json · stars.json`

### I-005 · 检索

先找不含地点的亮星表、星历和恒星时转换。三个词组同批提交。

`site:github.com ofrohn d3-celestial stars.6.json catalog hipparcos constellation data license  /  site:rhodesmill.org skyfield position observe apparent planets earth topos jpl  /  site:aa.usno.navy.mil sidereal time local longitude altitude azimuth`

### I-006 · 计算

核实 Node 版本，准备离线浏览器测试。

`终端`

### I-007 · 计算

重试成功，项目目录内安装计算依赖。

`file.json`

### I-008 · 脚本

将聊天图上的亮点按 3669 × 2752 预览手记，月心另列。

`marks.py`

### I-009 · 计算 · 遇阻

预览星表和星历路径失败，下次显式使用 UTF-8。

`终端`

### I-010 · 对话

第 2、6、8 张已经能对上南十字座和半人马座，第 1 张则能看出北斗七星。这两片天空都能拍到，对纬度很有帮助。我把聊天图片里的亮点位置逐张记了下来，接下来会用星表检查哪些真正对得上。

### I-011 · 计算

确认 GeoJSON 字段与 DE421 星历位置。

`终端`

### I-012 · 脚本

以几何关系在全天亮星中搜索，拟合旋转、焦距、径向畸变。

`solve.py`

### I-013 · 计算

初跑顺序 7、3、4、5、9、1、2、6、8，查看日志头。

`solve.py · fitlog.txt`

### I-014 · 计算

调整门槛和迭代半径后重跑。07 粗配 36 颗，目标偏离最近亮星 142 像素。

`solve.py · fitlog.txt`

### I-015 · 计算

阅读九幅粗配的逐点结果，核对月球与未匹配目标。

`fitlog.txt`

### I-016 · 计算

对 −4°、0°、4°、8°、12° 试算相机横边水平时所需的恒星时。

`终端`

### I-017 · 脚本

写月亮和木星的双目标试算，代码此时已带入 4 月 23 日，属于候选检验。

`ephemcheck.py`

### I-018 · 计算

对不同纬经度解时刻和滚转角，检查月相。

`ephemcheck.py`

### I-019 · 检索

明确带入 2026 年 4 月 23 日、木星、双子座查验。不能充当发现日期的证据。

`2026 april 23 moon gemini pollux castor Jupiter sky april 23 2026 moon phase site:nasa.gov OR site:skyandtelescope.org OR site:earthsky.org  /  site:hko.gov.hk 2026 4 23 月亮 木星 北河三 上弦 4月  /  site:aa.usno.navy.mil April 24 2026 first quarter April lunar phases  /  site:gb.nrao.edu refraction Saemundsson 10.3 5.11 formula`

### I-020 · 计算

对照几个 HIP 编号的名称和星座字段。

`refined.py · fitlog.txt`

### I-021 · 对话

九张图都找到了对应星区。第 7 张尤其有用，月亮右下方是北河三和北河二，左下方那颗亮点落在木星的位置。初算指向 **2026 年 4 月 23 日晚**。我会再把其他年份和行星也跑一遍，并检查月亮中心量偏几像素会让地点差多远。

### I-022 · 计算

核实浏览器、绘图库和南天支线的计算方法。

`extra.cjs · ref.py`

### I-023 · 计算

补下载星名和 HYG v4.1。只传公共资料名。

`8.json · cn.json · bounds.json · hygdata_v41.csv · hyg.csv`

### I-024 · 脚本

将星历检验扩大到五颗肉眼行星。

`search_dates.py`

### I-025 · 计算

对 2000 年起的候选批量扫描。检查星表首行。

`search_dates.py · hyg.csv · check.py`

### I-026 · 计算

检查星名文件大小、编码及样例。

`hyg.csv · cn.json · bounds.json · check.py`

### I-027 · 计算

抽查中文星名能否用 HIP 对应。

`check.py · cn.json`

### I-028 · 检索

主线首次带地名检索，主动输入仙本那、斗湖、沙巴和亚庇。

`Semporna Tawau latitude longitude Sabah 4.48 118.6 Malaysia coordinates site:gov.my OR site:geonames.org OR site:nga.mil  /  Kota Kinabalu Kota Kinabalu latitude longitude Sabah 5.98 116.07 site:gov.my OR site:geonames.org`

### I-029 · 检索

查 HYG 字段、许可和 DE421 覆盖范围。

`site:github.com/astronexus HYG database v4.1 fields license CC stars proper motion  /  site:ssd.jpl.nasa.gov planets planetary lunar ephemerides de421 1900`

### I-030 · 计算 · 遇阻

从南北分支提取补点时，内嵌命令执行失败。

`check.py · extra.json`

### I-031 · 计算

换用逐行匹配，读入 1、2、6、8 的补点。

`check.py · extra.py`

### I-032 · 脚本

加入自行、折射和镜头项，进一步拟合。

`refine.py`

### I-033 · 计算

计算每张残差并输出逐星清单。

`refine.py · detail.txt`

### I-034 · 计算

展开查看前 210 行明细。

`detail.txt`

### I-035 · 计算

查星座名称的中文字段。

`detail.txt · constellations.json · lines.json`

### I-036 · 计算

核对星座几何数据和坐标范围。

`constellations.json · hyg.csv · 6.json`

### I-037 · 对话

在 2000 到 2026 年的水星、金星、火星、木星、土星候选中，只有 2026 年 4 月 23 日的木星同时吻合月亮和亮点的位置。地点目前最看好马来西亚沙巴东岸。仙本那和山打根两种假设都能把月亮放回照片里，差别只有约两像素，所以我会把城市标成候选。

### I-038 · 计算

比较各图的天顶投影和旋转角。

`终端`

### I-039 · 计算

分块扫描 1900 至 2026，月球粗筛得 485 个窗口中心，五行星中木星最合。

`search_dates.py · search_long.py · alternatives.txt`

### I-040 · 计算

逐图检查拟合参数与异常点。

`终端`

### I-041 · 检索

核查星表说明、许可和山打根坐标来源。

`https://github.com/astronexus/HYG-Database/blob/main/hyg/README.md  /  https://github.com/astronexus/HYG-Database/blob/main/hyg/LICENSE  /  https://www.geonames.org/1734052/sandakan.html`

### I-042 · 计算

对 1、2、5、7 复查观测点和星表对应关系。

`终端`

### I-043 · 脚本

将拟合结果整理为星图所用数据。

`build.py`

### I-044 · 计算

生成数据并检查体积。

`build.py · sky.json`

### I-045 · 计算

审阅星名、编号和跨图重复。

`sky.json`

### I-046 · 计算

改名、去掉异常后缀并重建。

`build.py`

### I-047 · 对话

筛掉偏差较大的点后，九张图保留了 363 个恒星匹配，去重后是 282 个星表对象，另有月亮和木星。我会把它们做成两种可对照的视图，一种保留每张照片的构图，另一种把九个取景框放回同一个天球。较暗的候选点会单独标明。

### I-048 · 脚本

写离线手册的页面结构。

`page.html`

### I-049 · 脚本

写原构图、标签、点选与缩放。

`atlas.js`

### I-050 · 对话

星图已经保留了九张照片各自的方向和取景范围。第 1 张里，开阳旁边那颗很近的小亮点也对上了辅星。页面会支持你自己选一份未裁切的照片副本叠加核对，默认打开就能看重建图，不需要原文件。

### I-051 · 脚本

写天球和时间控制。

`sky.js`

### I-052 · 脚本

把数据和脚本装入独立手册。

`pack.py`

### I-053 · 脚本

写浏览器验收与导出脚本。

`check.cjs`

### I-054 · 计算

执行首次离线验收和截图。

`pack.py · atlas.js · sky.js · check.cjs`

### I-055 · 看图

查看 test.png

`test.png`

### I-056 · 看图

查看 globe.png

`globe.png`

### I-057 · 看图

查看 dome.png

`dome.png`

### I-058 · 看图

查看 one.png

`one.png`

### I-059 · 看图

查看 small.png

`small.png`

### I-060 · 计算

清点导出图和两路交叉验证文件。

`终端`

### I-061 · 计算

以星座边界核对坐标归属。

`sky.json`

### I-062 · 检索

二次检索月亮、木星、北河三星象。

`"April 23" "Jupiter" Pollux Moon Gemini April 2026 site:skyandtelescope.org OR site:earthsky.org OR site:nasa.gov OR site:ras.ac.uk`

### I-063 · 检索

定位许可条款，保留星表署名。

`HYG 许可 ∋ license  /  https://github.com/astronexus/HYG-Database/blob/main/LICENSE ∋ Creative Commons`

### I-064 · 检索

确认 JPL 星历时域。

`site:ssd.jpl.nasa.gov planetary lunar ephemeris DE421 1900 2050 DE421`

### I-065 · 对话 · 遇阻

我已在离线浏览器里试过切图、拖动天球、调时间、查星名和导出。检查导出图时发现，标题栏会遮住最靠近边缘的星点。我会把标题移到画幅外，再补一套透明标注层，方便直接叠在 4096 × 3072 的照片上。

### I-066 · 脚本

调整标注，避免导出标题挡住边星。

`atlas.js`

### I-067 · 脚本

修改导出与测试，增加透明图层。

`check.cjs · sky.js`

### I-068 · 计算

重跑图层导出。

`pack.py · check.cjs`

### I-069 · 对话

九张透明标注层已经导出，尺寸都按原图的 4096 × 3072 设置。我会再核对边缘星点和月亮附近的标记，并把每张图的取景方向和估算前提写进手册。

### I-070 · 计算

回看导出、数据、拟合、打包脚本。

`check.cjs · build.py · refine.py · pack.py`

### I-071 · 看图

查看 test.png

`test.png`

### I-072 · 看图

查看 one.png

`one.png`

### I-073 · 看图

查看 dome.png

`dome.png`

### I-074 · 看图

查看 small.png

`small.png`

### I-075 · 计算

核算时间字段、状态刷新与标题。

`sky.js · page.html · atlas.js`

### I-076 · 计算

复查初筛和多地区候选末行。

`atlas.js · ephemcheck.py · alternatives.txt · detail.txt`

### I-077 · 计算

统计星名和目标归属。

`sky.json · page.html`

### I-078 · 看图

查看 globe.png

`globe.png`

### I-079 · 脚本

同步页面中的取景与时间说明。

`atlas.js · refine.py · sky.js`

### I-080 · 脚本

扩充浏览器测试。

`check.cjs`

### I-081 · 计算

检查 CSV 列头、署名和目录。

`solve.py`

### I-082 · 计算

重跑离线验收。

`pack.py · check.cjs`

### I-083 · 看图

查看 proof.png

`proof.png`

### I-084 · 对话

全天图里能看出，第 6、8 张的取景框几乎重合，第 2 张也拍到了同一组南十字星。第 7 张的日期证据最强。仙本那和山打根的月心拟合只差一两像素，所以我会保留这两个候选地点。

### I-085 · 脚本

写交付脚本，包含打包及校验。

`deliver.py`

### I-086 · 计算

导出手册和压缩包。

`deliver.py`

### I-087 · 计算

核对两个支线的归档范围。

`search_long.py`

### I-088 · 对话

完整包已生成并通过解压校验。逐星表中有 363 次恒星匹配，涉及 282 个不同的星表编号，其中 48 次较暗的匹配已标成候选。我还逐点检查了透明图层，确认每个记录位置附近都有标记。

### I-089 · 计算

检查相对依赖与重解析点。

`终端`

### I-090 · 计算

将两支验证脚本归入工作区并检查路径。

`终端`

### I-091 · 脚本

修复月球验证分支的依赖位置。

`solve.py · proper.py`

### I-092 · 看图

查看 全天取景图.png

`全天取景图.png`

### I-093 · 对话

首次交卷。仙本那一带，山打根也符合。

## 月球提示

### II-001 · 题面

收到月亮照片文件名，时区未知。

### II-002 · 对话

这个文件名给出了 2026 年 4 月 23 日 22:14:49，日期与星图推算一致。我会先把时区当作未知量，检查哪些时区能解释月亮的位置，再看固定到秒以后，地点能缩小到什么范围。

### II-003 · 计算

重读误差计算、折射敏感度和原始月心。

`refine.py · ephemcheck.py · refract.py · uncert.py · sensitivity.py`

### II-004 · 计算

固定文件时刻尝试反解，检查月缘偏差。

`终端`

### II-005 · 检索

核验法定时区、月球半径、视差及地区资料。

`site:time.sirim.my Malaysian Standard Time UTC+8 Sabah Malaysia official  /  site:science.nasa.gov Moon radius 1737 km illumination Moon phases side sunlight  /  site:aa.usno.navy.mil topocentric moon parallax semidiameter apparent positions  /  site:sabahtourism.com Semporna Tawau east coast Sabah islands Malaysia`

### II-006 · 检索

再查马来西亚标准时间。

`Malaysian Standard Time UTC+8 National Metrology institute Malaysia MOSTI UTC Malaysia SIRIM`

### II-007 · 对话

我发现上一轮把过曝的月亮下缘也算进了圆心估计，可能让月心偏低约 5 个像素，足以解释那 4 分 49 秒的差距。这次我会把暗侧上缘和亮侧下缘分开检验，同时用周围 43 颗恒星独立核对。

### II-008 · 计算

复查分支中的月缘和位置脚本。

`clockcheck.py · limb.py · location.py`

### II-009 · 计算

复查时区比较和各图均方根残差。

`timezones.py · fixed.py · detail.txt`

### II-010 · 脚本

分离过曝下缘与暗侧上缘。上缘 665 加半径约 35.4。

`hint7.py`

### II-011 · 计算

核对手册引用位置。

`page.html · sky.json · atlas.js · sky.js`

### II-012 · 计算

对比 UTC+7、+8、+9 及上下移动一像素的影响。

`hint7.py`

### II-013 · 对话

UTC+8 最吻合。按 UTC+7 换算，地球上没有能解释这张照片月球位置的观测点。按 UTC+9 反推，镜头要仰到约 66°，而单看恒星折射估出的仰角接近 19°。我会把这个对照和新的拍摄时刻补进星图。

### II-014 · 脚本

接入第一个文件时刻与误差说明。

`atlas.js · build.py · sky.js`

### II-015 · 计算

更新星图数据。

`build.py`

### II-016 · 脚本

更新手册呈现。

`page.html`

### II-017 · 脚本

加入时间重置测试和打包改动。

`check.cjs · deliver.py`

### II-018 · 对话

新的估算点落在北纬约 4.5°、东经 118.4°，接近仙本那。把月亮上缘的读数只改 1 个像素，位置就会移动约 100 公里。手册里已经加入这组误差对照，我正在检查新版时间滑块和导出图。

### II-019 · 检索

复查时间与星历官方资料。

`https://mst.sirim.my/  /  https://ssd.jpl.nasa.gov/ephem.html`

### II-020 · 计算

导出第一版提示修订。

`pack.py · check.cjs · deliver.py`

### II-021 · 看图

查看 timehint.png

`timehint.png`

### II-022 · 看图

查看 globe.png

`globe.png`

### II-023 · 对话

第一轮修订。偏向东八区，扩大到附近海岛。

## 南十字提示

### II-024 · 题面

收到截图中的第 8 张文件名。

### II-025 · 对话

第 8 张的文件名是 `IMG20260423214024.jpg`，相机时间为 2026 年 4 月 23 日 21:40:24。我会先用这张的南十字座独立估算取景方向，再和第 7 张的月球定位对照，并区分取整后的时间和原始估值。

### II-026 · 计算

定位第 7、8 张的时间和重置逻辑。

`detail.txt · refined.py · proper.py · refine.py · build.py`

### II-027 · 检索

查地平坐标和恒星时关系。

`https://aa.usno.navy.mil/faq/alt_az  /  https://aa.usno.navy.mil/faq/GAST  /  https://rhodesmill.org/skyfield/positions.html`

### II-028 · 计算

固定 13:40:24 UTC，单独拟合第 8 张。

`终端`

### II-029 · 脚本

计算南天折射、姿态和倾角。

`hint8.py`

### II-030 · 对话

第 8 张先前显示的 21:40 是按 5 分钟取整的。还原原来的计算，未取整约为 21:42:15，比文件名晚 1 分 51 秒。按仙本那模拟，画面中心的横边倾斜约 0.5° 就能解释这个差距。

### II-031 · 计算

核对旧时间显示精度。

`atlas.js · check.cjs · deliver.py · page.html · sky.json`

### II-032 · 计算

还原未取整的约 21:42:15。

`hint8.py`

### II-033 · 计算

更换损失函数与权重，检查百公里级的漂移。

`终端`

### II-034 · 脚本

把第 8 张的实测时刻与局限加入星图。

`atlas.js · build.py · sky.js`

### II-035 · 对话

我让第 8 张的 60 颗恒星单独参与定位。按东八区、各星等权计算，结果约为北纬 4.7°、东经 118.4°，与第 7 张很接近。换一种处理偏差较大星点的方法，位置会移动约百公里，所以这次能加强对沙巴东部的判断，仍不足以锁定具体城镇。

### II-036 · 计算

生成新版时间数据。

`build.py`

### II-037 · 脚本

修改交互验收。

`check.cjs · deliver.py · hint8.py · page.html`

### II-038 · 检索

重查地平坐标公式。

`https://aa.usno.navy.mil/faq/alt_az L58`

### II-039 · 看图

查看 globe8.png

`globe8.png`

### II-040 · 看图

查看 timehint.png

`timehint.png`

### II-041 · 对话

新版天球已经能在第 7、8 张之间切换到各自的拍摄时刻。我也检查了第 8 张的取景框和时间重置功能，按仙本那模拟，镜头朝南偏东约 9°，仰角约 22°。

### II-042 · 计算

导出第二版提示修订。

`pack.py · check.cjs · deliver.py`

### II-043 · 对话

第二轮修订。第 8 张交叉核验。

## 北斗提示

### II-044 · 题面

收到北斗照片文件名。

### II-045 · 对话

第 1 张的相机时间是 2026 年 4 月 23 日 22:11:33，比第 7 张早 3 分 16 秒。我会用北斗和小熊座复核前两张的定位，重点检查广角镜头畸变会把结果推偏多少。

### II-046 · 计算

核对原北斗估时与取景数据。

`hint8.py · detail.txt · build.py · page.html · atlas.js`

### II-047 · 脚本

写北斗广角畸变和南北等倾角求解。

`hint1.py`

### II-048 · 检索

重查地平坐标与真北方位约定。

`https://aa.usno.navy.mil/faq/alt_az L56`

### II-049 · 计算

固定 22:11:33，南北联合结果约 118.44°E。倾角定义改变会移动经度。

`hint1.py`

### II-050 · 对话

第 1 张的原始估时约为 22:08:48，比实际早 2 分 45 秒。按第 7 张推算的位置回算，第 1 张和第 8 张所需的画面倾角分别约为 0.64° 和 0.74°。两张照片朝向相反，我会再检验两次握持角度不同会让经度变化多少。

### II-051 · 脚本

更新三张照片的时刻及倾角滑块。

`build.py · deliver.py · sky.js`

### II-052 · 计算

重建手册数据。

`build.py`

### II-053 · 脚本

扩展跨图和滑块测试。

`check.cjs · page.html · sky.js`

### II-054 · 对话

北斗和南十字这两张如果拍摄于同一地点、握持倾角也相同，推算经度约为东经 118.4°。两次倾角相差 1°，位置就会移动约 48 公里。我已把这项假设做成手册里的滑块，方便你直接看它对结论的影响。

### II-055 · 计算

导出最后一版提示修订。

`pack.py · check.cjs · deliver.py`

### II-056 · 看图

查看 timehint.png

`timehint.png`

### II-057 · 看图

查看 globe1.png

`globe1.png`

### II-058 · 对话

第三轮修订。停止索取提示，请求揭晓。

## 月球支线

### L-001 · 检索

查找带星等和坐标的星表

`star catalog V mag stars 4.5 d3 celestial github raw geojson`

### L-002 · 计算 · 遇阻

下载亮星表失败

`6.json · stars.json`

### L-003 · 计算

重试下载成功

`6.json · stars.json`

### L-004 · 计算

核对数据目录和字段

`marks.py · stars.json`

### L-005 · 脚本

搭建月球附近恒星配准

`solve.py`

### L-006 · 计算

拟合相机旋转与焦距

`solve.py`

### L-007 · 脚本

实现先按日后按分钟的四行星筛查

`timecheck.py`

### L-008 · 计算

比较木星、金星、火星、土星与月心

`timecheck.py`

### L-009 · 脚本

写地点反推

`location.py`

### L-010 · 计算 · 遇阻

首次求解未成功

`location.py`

### L-011 · 计算

核查相机轴和天球方向

`终端`

### L-012 · 检索

核对星表和视位置文档

`https://github.com/astronexus/HYG-Database  /  https://rhodesmill.org/skyfield/positions.html`

### L-013 · 计算 · 遇阻

请求 HIP 数据失败

`终端`

### L-014 · 计算 · 遇阻

重试 HIP 数据仍失败

`终端`

### L-015 · 计算

改用 HYG 表

`hygdata_v41.csv · hyg.csv`

### L-016 · 脚本

加入折射模型

`refract.py`

### L-017 · 计算

比较残差

`refract.py`

### L-018 · 检索

验证上弦时刻和北河三星象

`April 23 2026 Moon Pollux Jupiter Gemini April 23 2026 sky 2026 astronomy almanac planetarium Moon Pollux Jupiter  /  site:usno.navy.mil 2026 April moon first quarter April 24 time 2026 Moon phases  /  site:science.nasa.gov sky April 23 Jupiter Moon 2026 Gemini Pollux`

### L-019 · 脚本

扩大年代范围

`longsearch.py`

### L-020 · 计算 · 遇阻

首次长扫描未成功

`longsearch.py`

### L-021 · 计算

修正执行环境并重跑

`longsearch.py`

### L-022 · 计算

对照两份手工点位表

`终端`

### L-023 · 脚本

写月球定位误差检验

`uncert.py`

### L-024 · 计算

检查读点偏差传播

`uncert.py`

### L-025 · 检索

查折射公式

`site:github.com skyfield apparent refraction Saemundsson 10.3 5.11 1.02 stellar refraction altitude  /  Sæmundsson 1986 atmospheric refraction equation 1.02 10.3 altitude 5.11 site:astro.unl.edu OR site:aa.quae.nl OR site:github.com/stellarium OR site:developer.nrel.gov`

### L-026 · 对话

月面约 44% 受光，保留约十分钟误差，城市不能唯一确定。

## 南北支线

### S-001 · 检索

查南十字座和指极双星

`site:iau.org Crux stars Acrux Gacrux Mimosa Southern Cross Alpha Centauri chart coordinates  /  site:earthsky.org Acrux Gacrux Southern Cross pointer stars latitude southern hemisphere`

### S-002 · 计算 · 遇阻

科学计算依赖检查未通过

`终端`

### S-003 · 计算

确认 NumPy 可用

`终端`

### S-004 · 脚本

单独记录南北四幅坐标

`check.py`

### S-005 · 计算

初次配准

`check.py`

### S-006 · 脚本

建折射模型

`ref.py`

### S-007 · 计算

比较纬度

`ref.py`

### S-008 · 脚本

实现多纬度扫描

`scan.py`

### S-009 · 计算

运行扫描

`scan.py`

### S-010 · 计算

核对手读点

`marks.py`

### S-011 · 脚本

写北方检验

`nord.py`

### S-012 · 计算

复查北斗

`nord.py`

### S-013 · 脚本

细化联合模型

`refined.py`

### S-014 · 计算

重跑南北解

`refined.py`

### S-015 · 检索

查折射参数

`Saemundsson "10.3" "5.11" refraction atmosphere 1.02 1986 astronomical calculation site:edu OR site:aa.quae.nl OR site:noaa.gov OR site:nrel.gov OR site:stellarium.org OR site:github.com  /  site:docs.nrel.gov 10.3 5.11 atmospheric refraction solar position algorithm 1.02 Reda`

### S-016 · 检索

查沙巴候选坐标

`site:sabahtourism.com Semporna Tawau Sabah island stargazing map coordinates 118 4.48  /  site:malaysia.travel Semporna 118.61 latitude longitude Sabah coordinates 4.48`

### S-017 · 脚本

写镜头敏感度检验

`sensitivity.py`

### S-018 · 计算

比较反例

`sensitivity.py`

### S-019 · 脚本

加入第 7 张

`seven.py`

### S-020 · 计算

评估月球约束

`seven.py`

### S-021 · 脚本

实现木星校核

`jup.py`

### S-022 · 计算

试算木星位置

`jup.py`

### S-023 · 计算

核对 HYG 表头

`hyg.csv`

### S-024 · 脚本

加入恒星自行

`proper.py`

### S-025 · 计算

复算位置

`proper.py`

### S-026 · 脚本

筛选匹配

`good.py`

### S-027 · 计算

重新拟合

`good.py`

### S-028 · 脚本

计算取景角

`angles.py`

### S-029 · 计算

复核朝向和高度

`angles.py`

### S-030 · 对话

四幅分别偏向北纬 3°、4°、5°、5°，改变镜头模型后 0° 至 10° 仍可能。
