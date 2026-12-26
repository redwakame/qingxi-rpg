# 《天機渡》人物美術

本目錄保存第一至二十版角色美術。第十九版為十二人暫定稿，第二十版已核准沈長風的十五張對話、五張全身和葉秋霜的半束長髮。只歸檔美術，未套用到遊戲。

## 先讀這三份資料

- [第二十版核准清單](Tianjidu-Changfeng-20/approved-v20.md) · [精確檔名及取景座標](Tianjidu-Changfeng-20/approved-v20.json) · [長風總覽](Tianjidu-Changfeng-20-both.jpg) · [秋霜髮型](Tianjidu-Qiushuang-20-hair.jpg)
- [第十九版十二人總覽](Tianjidu-Cast-19-both.jpg) · [全身](Tianjidu-Cast-19-body.jpg) · [對話](Tianjidu-Cast-19-dialogue.jpg) · [五官](Tianjidu-Cast-19-face.jpg) · [原稿與取景](Tianjidu-Cast-19/sources.json)
- [長風、雲舒頭像校準](Tianjidu-Changfeng-20-framing.jpg) · 後續五官對照，髮頂約在畫面高度 7%，下巴約在 77%，保持俯仰和原比例。

## 十二人取圖索引

下表列出目前使用的來源。第十九版保留原本的秋霜造型，取用時以第二十版修訂稿優先。相同檔名的對話與全身有時共用一張透明原稿，使用對應取景。長風的標準對話參考 D00 另計，F01 已包含在五張全身內。

| 人物 | 對話來源 | 全身來源 | 版本 |
| --- | --- | --- | --- |
| 沈長風 | [D00.png](Tianjidu-Changfeng-20/art/D00.png) | [F01.png](Tianjidu-Changfeng-20/art/F01.png) | 二十 · 動作通過 |
| 唐紫鈴 | [ziling.png](Tianjidu-Cast-14/art/ziling.png) | [ziling.png](Tianjidu-Cast-14/art/ziling.png) | 十九 · 暫定 |
| 蘇晚晴 | [wanqing.png](Tianjidu-Cast-15/art/wanqing.png) | [wanqing.png](Tianjidu-Cast-15/art/wanqing.png) | 十九 · 暫定 |
| 葉秋霜 | [Qiushuang.png](Tianjidu-Changfeng-20/art/Qiushuang.png) | [Qiushuang.png](Tianjidu-Changfeng-20/art/Qiushuang.png) | 二十 · 髮型通過 |
| 沈知夏 | [zhixia.png](Tianjidu-Cast-13/art/zhixia.png) | [zhixia.png](Tianjidu-Cast-13/art/zhixia.png) | 十九 · 暫定 |
| 沈雲舒 | [yunshu.png](Tianjidu-Cast-19/art/yunshu.png) | [yunshu.png](Tianjidu-Cast-19/art/yunshu.png) | 十九 · 暫定 |
| 監正 | [jianzheng.png](Tianjidu-Cast-13/ink/jianzheng.png) | [jianzheng.png](Tianjidu-Cast-13/ink/jianzheng.png) | 十九 · 暫定 |
| 顧衡 | [04-guheng.png](Tianjidu-Cast-07/art/04-guheng.png) | [04-guheng.png](Tianjidu-Cast-12-Review/candidates/04-guheng.png) | 十九 · 暫定 |
| 沈玄策 | [05-xuance.png](Tianjidu-Cast-07/art/05-xuance.png) | [05-xuance.png](Tianjidu-Cast-12-Review/candidates/05-xuance.png) | 十九 · 暫定 |
| 溫如蘭 | [rulan.png](Tianjidu-Cast-19/art/rulan.png) | [rulan.png](Tianjidu-Cast-19/art/rulan.png) | 十九 · 暫定 |
| 沈玄朗 | [xuanlang-dialogue.png](Tianjidu-Cast-19/art/xuanlang-dialogue.png) | [xuanlang.png](Tianjidu-Cast-19/art/xuanlang.png) | 十九 · 暫定 |
| 方芸娘 | [yunniang.png](Tianjidu-Cast-19/art/yunniang.png) | [yunniang.png](Tianjidu-Cast-19/art/yunniang.png) | 十九 · 暫定 |

## 離線對照與原檔

- [十二人互動頁](Tianjidu-Cast-19.html) 和 [沈長風互動頁](Tianjidu-Changfeng-20.html) 已內嵌圖檔。下載原始 HTML 後可離線開啟。早期版本與核准稿分開保存。
- [歷版索引](ARCHIVE.md) · [檔案校驗](SHA256SUMS) · [取圖索引 JSON](portraits.json)
- [臨海城試走說明](../maps/linhai/README.md) · [沈長風 Q 版候選](../changfeng/chibi/README.md) · [四人原始參考](../reference/)。既有目錄均保留，試走仍用早期人物。

第二十版的 D13 至 D15 是驗看銅錢、示意噤聲、遞出白花。Q 版 Q13 至 Q16 是招手、抱拳、指路、蹲下察看，不可按尾碼直接配對。

## 重建與核對

在本目錄執行 `sha256sum -c SHA256SUMS`。如需重建兩個內嵌頁，可用 Node.js 18 以上版本執行以下指令。建議先在副本中操作。

```sh
node Tianjidu-Cast-19/gallery/build.cjs --release
node Tianjidu-Changfeng-20/gallery/build.cjs --release
```

[交接與試走結果](HANDOFF.md) · [臨海城逐格差異](linhai-cells.csv)
