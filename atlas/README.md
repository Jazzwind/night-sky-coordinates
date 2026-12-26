# 那晚的星空 · 九幅观星手册

[打开交互星图](index.html?id=7) · [查看九幅总览](overview.png) · [查看全天取景](dome.png) · [返回档案](../README.md)

解压整个项目后，用浏览器打开本目录的 `index.html` 即可离线查看。GitHub 的源码预览不会执行交互脚本。网页嵌入了 6,644 条恒星记录、星座连线和星历采样。拍摄照片从相邻的 `../assets/sky/` 目录按需载入。脱离照片目录时，仍可使用重建星图。

## 从一颗星出发

1. [第 7 张的木星](index.html?id=7&hip=-2)在月亮左下。它左上方的天樽二是单独的星点。放大看两个标记，再切到[天球漫游](index.html?id=7&mode=globe)，搜索“金星”并点选，查看同一时刻、同一模拟地点的地平高度。
2. [第 3 张的梗河一](index.html?id=3&hip=72105)在大角星左下。点资料框的“看第 01 张”，试试能否在北斗照片的右上边缘找到它。
3. [第 4 张的平一](index.html?id=4&hip=64962)在角宿一右侧，靠近画面边缘。切到第 5 张，平一移到左侧。这样的重叠能帮助核对两张构图，独立辨认还要检验周围所有能匹配的恒星。
4. [第 8 张的十字架二](index.html?id=8&hip=60718)在第 2、6、8 张里都有。点不同图号对照南十字的朝向。再看[全天取景框](index.html?id=8&mode=dome)，第 6、8 张几乎重合。

## 三种视图

- **照片视场**按四边对齐完整的 4∶3 照片和测得的星点。关闭“照片”可查看重建示意。点选星名或星点查看 HIP 编号、视星等、坐标和残差。箭头指向天球北极。连线辅助认星，不能据此划分星座边界。
- **天球漫游**从当前取景方向出发。滚轮或双指缩放，拖动转向。选中画布后也可用方向键、加减键和数字 0 操作。搜索范围覆盖嵌入星表，包含照片之外的星体。“回到快门”将模拟时钟调回本图记录并恢复朝向。
- **全天概览**以天顶为圆心，外缘为地平线，北上东左。九个框都按当前模拟时刻投影，便于比较取景范围。实际快门有先后。点空白天空可从这一方向进入漫游。
- **推断依据**保留了三次文件名提示后的分析，包括时区假设、月缘一个像素造成的定位变化、候选地对照，以及可手动调节的两次拍摄倾角差。

**离线导出**　直接打开本地网页时，部分浏览器禁止把相邻目录的照片合成到导出文件中。此时会提示并改为导出重建星图。可先点“导入副本”并选择一张对应的未裁切 4∶3 照片，再导出合成图。副本只在当前页面内存中使用。批量导入需使用表中六位代号作为文件名。照片视场导出完整画幅，天球和全天导出当前视图。

## 两套时刻各自说明什么

下表按快门顺序排列，统一用 2026 年 4 月 23 日 UTC+8。毫米级焦距、原始曝光秒数等公开参数见[核验记录](../records/photos.json)。时刻显示至整秒，手机时钟本身未经独立校准。

| 图号与代号 | 早期条件估时 | 原片时间 | 匹配恒星 | 透明层 | 重建图 |
| --- | --- | --- | ---: | --- | --- |
| [08 · LTZGDB](index.html?id=08) | 约 21:42:15 | 21:40:24 | 60 | [PNG](layers/08.png) | [PNG](plates/08.png) |
| [06 · GUVUBA](index.html?id=06) | 约 21:40 | 21:41:17 | 38 | [PNG](layers/06.png) | [PNG](plates/06.png) |
| [05 · FJNHAR](index.html?id=05) | 约 22:05 | 21:57:52 | 18 | [PNG](layers/05.png) | [PNG](plates/05.png) |
| [01 · SMJTZX](index.html?id=01) | 约 22:08:48 | 22:11:33 | 63 | [PNG](layers/01.png) | [PNG](plates/01.png) |
| [07 · HAPGTA](index.html?id=07) | 约 22:10 | 22:14:49 | 43 | [PNG](layers/07.png) | [PNG](plates/07.png) |
| [03 · DKLLHB](index.html?id=03) | 约 22:30 | 22:16:43 | 34 | [PNG](layers/03.png) | [PNG](plates/03.png) |
| [04 · FCCKAG](index.html?id=04) | 约 21:45 | 22:16:53 | 21 | [PNG](layers/04.png) | [PNG](plates/04.png) |
| [09 · MQTEWX](index.html?id=09) | 约 22:50 | 22:21:59 | 26 | [PNG](layers/09.png) | [PNG](plates/09.png) |
| [02 · BFCXBV](index.html?id=02) | 约 22:50 | 22:47:38 | 60 | [PNG](layers/02.png) | [PNG](plates/02.png) |

- 第 1、8 张在表中列出给出文件名之前未按五分钟取整的估计值，第 7 张为早期约值。其余六张沿用当时按相机横边水平给出的五分钟近似值。第 4 张早期估时与原片相差约 32 分钟，说明即使认准星座，手持倾斜仍会明显改变时间推算。
- [取景方向表](directions.csv)和静态示意图保留核验前的版本。此时已经知道第 1、7、8 张的文件名时刻，其余六张仍用条件估时。表中的方位、仰角和地点都属于模拟结果。方位从正北顺时针起算，仰角从地平线向上起算。
- 交互手册默认用**各张的原片时刻**驱动模拟时钟，地点仍为仙本那。其他地点及“反推点”只用于比较，实际拍摄定位未写入手册。天球采用几何地平线、近似投影与星历插值，未逐星加入折射修正。数值拟合请参阅[天体测量记录](../records/astrometry.md)。

## 怎样读星点表

[逐星坐标表](stars.csv)有 365 条记录。363 次恒星匹配涉及 282 个不同的 HIP 编号。其中有 48 次对应暗于 5.5 等的恒星，保留为候选。月球与木星另占两行。这里统计的是各次星点匹配，有些双星在照片上只合成一个光点。

最初读图尺寸为 3669 × 2752 像素。左上角为原点，横坐标向右，纵坐标向下。表中 4096 × 3072 两列按宽高比例换算，透明层也已放到这一尺寸。透明层与照片对齐四边即可，不需要再次裁剪。匹配残差仍用最初显示尺度的像素表示。小圆环和最亮像素有时会错开，尤其在手抖拖影、月面过曝或读图缩放处。

## 数据与许可

手册中的筛选星表源自 [HYG v4.1 · David Nash / Astronexus](https://github.com/astronexus/HYG-Database/tree/main/hyg)，经过字段转换与近似自行修正，衍生星表按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。中文星名、星座和连线参考 [D3-Celestial · Olaf Frohn](https://github.com/ofrohn/d3-celestial)，其许可全文保留如下。星历依据 [Skyfield](https://rhodesmill.org/skyfield/positions.html) 与 [JPL DE421](https://ssd.jpl.nasa.gov/ephem.html)。这些数据许可分别适用于对应的数据及代码。

<details>
<summary>D3-Celestial 许可原文</summary>

```text
Copyright (c) 2015, Olaf Frohn
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

</details>
