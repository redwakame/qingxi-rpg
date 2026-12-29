# 《天機渡》監正棋篇 · R88

**TEST 動作確認稿**　｜　ABCD01　｜　6.75 秒　｜　24 fps　｜　162 格

[完整試片 MP4](https://raw.githubusercontent.com/redwakame/qingxi-rpg/TEST/R88-Full.mp4) · [順鬚至定黑](https://raw.githubusercontent.com/redwakame/qingxi-rpg/TEST/R88-Beard-to-Stone.mp4) · [順鬚半速特寫](https://raw.githubusercontent.com/redwakame/qingxi-rpg/TEST/R88-Beard-Detail-0.5x.mp4) · [下載全套 ZIP](https://github.com/redwakame/qingxi-rpg/archive/refs/heads/TEST.zip)

右手從白鬚中段順至尾端，鬆開後伸向天機盤，定住晃動的黑子再提起。最高點停手，黑子轉白。前伸時的袖褶與月紋仍待精修。

[30 張關鍵圖總覽](Review.jpg) · [原尺寸 PNG](Keys/) · [逐格時間表](Timing.csv) · [製作指令](Gaga.txt) · [檔案校驗](SHA256SUMS)

![從順鬚到黑轉白的 12 個動作](Flow.jpg)

## 動作與時間

| 段落 | 全片秒數 | 幀號 | 動作 |
| --- | --- | --- | --- |
| A | 0.00–1.50 | 000–035 | 右手攏鬚，黑子左右微晃 |
| B | 1.50–4.50 | 036–107 | 順鬚、鬆手、翻腕伸手，中指定黑 |
| C | 4.50–5.75 | 108–137 | 收拇指，斜起黑子，轉腕提至高點 |
| D | 5.75–6.75 | 138–161 | 姿勢停住，黑子轉白 |

![順鬚、鬆手的六張局部圖](Beard.jpg)

## 還原無損母片

直接看動作用上方 MP4 即可。剪輯用母片為 1672 × 941 的 RGB 無損 MOV，分為四個檔案。下載全套 ZIP 並解壓後，在 Master 目錄執行對應的指令。所需空間約 195 MB，請選用尚無同名母片的目錄。

**Windows 命令提示字元（cmd.exe）**

```bat
copy /-Y /b R88-Full-Master.mov.part00+R88-Full-Master.mov.part01+R88-Full-Master.mov.part02+R88-Full-Master.mov.part03 R88-Full-Master.mov
certutil -hashfile R88-Full-Master.mov SHA256
```

**macOS 或 Linux**

```sh
(set -C && cat R88-Full-Master.mov.part0[0-3] > R88-Full-Master.mov)
shasum -a 256 -c Master.sha256
```

母片 SHA-256 應與 [Master.sha256](Master/Master.sha256) 相同。分卷按原始位元組順序串接，無須轉碼。
