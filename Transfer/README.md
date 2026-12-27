# 交接方式

先完成 [回片區的小檔試傳](https://github.com/redwakame/qingxi-rpg/tree/tjd-gaga-inbox)。取件和回片兩個分支採工作分工，不代表 GitHub 已對帳號限制寫入權限。只寫回片分支，禁止強推。請勿傳送密碼、權杖、個人資料或其他專案檔案。本交付流程沒有排程。

## 試傳成功後

1. 先交既有的 V32 九支影片，勿重新生成。未核對本批成片前，A04a、A04b、A08、A09 保留待驗。先前已單獨檢視的 A11 可先保留。原始回片存 incoming/V32/All9/take01。
2. 經確認進行修訂時，先做 02_Fall 的 A05a、A05b，再做 03_Jail 的 A07、A12。不同 take 開新目錄，切勿併入主程式分支。每次寫入只允許在回片分支的 incoming/ 目錄下新增當批檔案。
3. 請附 manifest.json 或文字清單、首中尾及接觸點 JPG，最後才傳 READY.txt。如無法輸出驗收圖，先傳原片並在文字清單註明。完成後不必轉寄影片，從倉庫依提交查收。

## 本機整理選項

可直接上傳原片和自行編製的清單。亦可使用 [prepare.py](prepare.py) 產生新目錄，需 Python 3.9 以上與 ffmpeg、ffprobe。僅供整理可信的本機影片，未在這次雲端環境實跑。程式不會推送、不修改原始檔。請以未用過的目錄名稱測試，執行前先閱讀程式碼。從取件區複製 prepare.py 到回片倉庫之外，以下範例需在回片分支專用的全新工作目錄下執行，路徑按實際位置替換。不要提交工具或來源 ZIP。

```text
python ../prepare.py ../Tianjidu_V32_All9_Clips.zip All9 incoming/V32/All9/take01 --source-ref V32
python ../prepare.py ../bank 02_Fall incoming/V32/R2/02_Fall/take01 --source-ref R2
python ../prepare.py ../jail 03_Jail incoming/V32/R2/03_Jail/take01 --source-ref R2
```

第一組檔名用 V32_A04a.mp4 等，修正組用 V32R2_A05a.mp4 等。工具按表查音軌、尺寸、秒數和檔名，產出 SHA-256、幀數、幀率及 JPG。異常時不建立 READY.txt，先看錯誤。原始檔不得改名冒充修訂版。只提交該批次目錄並在 push 前核對分支與差異。