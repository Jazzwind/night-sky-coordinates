# 从九组手录星点复算

项目把星空照片上看得见的亮点记成横纵坐标。复算从这些读数开始，全程无需照片、元数据、网络账户或图形界面。结论和误差分析见[星场解算记录](../records/astrometry.md)，数值见[结果摘要](../records/planets.json)。

## 运行

在本目录下使用 Python 3.12。建议先建虚拟环境，下面给出 Windows PowerShell 的命令。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -B solve.py --download
```

在 macOS 或 Linux 上将解释器换为 `.venv/bin/python`。第一次加 `--download` 会下载 HYG 4.1 到 `../scratch/lunar/hyg.csv` 并校验 SHA-256。脚本不会覆盖同名星表。以后可省略这个参数。断网环境可用 `--catalog 路径` 指向已经备好的原始 CSV。DE421 星历来自已安装的 skyfield-data。程序使用 Skyfield 自带时标表，不请求在线地球自转数据。

完整结果写入 `../scratch/lunar/replay.json`。每张图的 `hip`、`pixels` 和 `errors_px` 数组逐项对应。扫描起止年份均包含在内，可选 1900 至 2050 年。改变年份只影响历史搜索，三张已知时刻的交叉检查始终固定在 2026 年 4 月 23 日。

```powershell
.\.venv\Scripts\python.exe -B solve.py --start 2026 --end 2026 --out ../scratch/lunar/one-year.json
```

## 从零搜索相机朝向

默认使用 `seeds.json` 保存的九组初解，加快重跑。以下命令独立重建这些初解，再用重建结果跑完全部检验。第一步只读星点和公开星表，无需事先知道日期、地点或任何一颗星的身份。

```powershell
.\.venv\Scripts\python.exe -B blind.py --download
.\.venv\Scripts\python.exe -B solve.py --download --seeds ../scratch/lunar/blind-seeds.json --summary ../scratch/lunar/planets.json
```

`blind.py --stars 路径` 可直接指定 stars.6.json。加 `--images 3 4 7` 可单独检查三个视场。主程序的 `--seeds` 需要九组完整初解。摘要默认不写入版本库。如需复核，比较生成的摘要与[存档](../records/planets.json)，不同平台上浮点末位可能变化。

## 数据、版本与授权

- `marks.py` 保存九组初读数和含光晕的月心近似值。`extra.py` 保存第 1、2、6、8 张的补充读数。画面大小为 3669 × 2752，原点在左上角，横坐标向右、纵坐标向下。
- `blind.py` 读取 Olaf Frohn 的 [d3-celestial](https://github.com/ofrohn/d3-celestial) 的 [stars.6.json](https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/stars.6.json)，项目采用 BSD 3-Clause。文件摘要为 `0297b8fa3adfbce1dc26566f61c4abcc1df4f29c6a28729ca06b56d1c6d25602`。
- `plate.py` 读取 David Nash 的 [HYG 4.1 原始 CSV](https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv)。[字段与来源](https://github.com/astronexus/HYG-Database/blob/main/hyg/README.md)及[授权说明](https://github.com/astronexus/HYG-Database/blob/main/hyg/CURRENT/LICENSE)可查。文件摘要为 `d9f69fd86bbf90a4e4d52b4c5c53eacfa6dfc0bfdef85bfd94f095e0bebe4ebd`。结果中取自 HYG 并经筛选、配对和坐标换算的星表数据沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。
- `solve.py` 使用 [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html)、[Skyfield](https://rhodesmill.org/skyfield/planets.html) 和 [skyfield-data](https://pypi.org/project/skyfield-data/)。[依赖版本](requirements.txt)记录了复算时使用的 NumPy、SciPy 和 Skyfield 版本。Python 包及星历的授权条款见各自发行版。这里不附带它们的二进制文件。
- 校验值按字节计算。手动下载请保存原始内容，避免用表格软件重新导出。上游文件若更新，程序会停止并提示版本差异。
