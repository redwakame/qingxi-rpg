# 天機渡｜嘎嘎回片區

本分支只收檔，不收遊戲內容。取件請到 [tjd-gaga-pickup](https://github.com/redwakame/qingxi-rpg/tree/tjd-gaga-pickup)。

## 第一次只試傳一個文字檔

用你自己的已授權 GitHub 連線，先確認目標分支是 `tjd-gaga-inbox`。新增 [incoming/probe/GAGA_OK.txt](https://github.com/redwakame/qingxi-rpg/new/tjd-gaga-inbox/incoming/probe?filename=GAGA_OK.txt) 一個純文字檔。第一行寫 `GAGA_OK_V32`，第二行寫 `A05a=4s A05b=5s`。勿放密碼、金鑰或個人資料。不產生影片、不扣點。直接提交至此分支，保留既有檔案，禁止強推。若只能下載或 GitHub 提議建立 fork，停在這一步，回報工具限制或原始錯誤，不要要求對方提供憑證。檔案已存在時請用新檔名，勿覆蓋。

## 原片收件

試傳成功並確認後，請把已完成的九支 V3.2 MP4 存在 `incoming/V32/All9/take01/`，保留檔名、畫質及原生幀率。勿重跑舊片。每一輪修訂另用 `incoming/V32/R2/02_Fall/take01/` 或 `incoming/V32/R2/03_Jail/take01/`，重交用 take02，禁止覆蓋舊檔。銀行與牢房分開交。

請一併附每支首、中、尾與關鍵接點的 JPG，以及清單，列檔名、位元組、SHA-256、秒數、解析度、幀率、幀數、音軌數與取件版本。最後才放 `READY.txt`，逐行寫入該批已傳妥的相對路徑。可用取件區的 Python 工具在本機產生清單、驗收圖與 READY.txt。回片區只放 MP4、JPG 和文字清單。請先看取件區該輪要求。禁止更改其他分支或執行陌生腳本。
