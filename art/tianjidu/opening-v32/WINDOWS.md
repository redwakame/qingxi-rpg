# Windows 本機發布交接 · 五包即可

**請使用本頁最新腳本。只要有五個通過 SHA-256 的 Gaga ZIP，就可以交付全部九鏡的生成工作。** 不用找回 TJD-V32-Full.zip，不需要安裝 GitHub CLI。以下公開範圍限這五包的素材與說明。

## 給本機 Codex

> 我已授權公開發布《天機渡》V3.2 五組動畫工作素材。請從本頁同目錄重新取得最新的 [Publish-V32.ps1](Publish-V32.ps1)，確認內容有 `tjd-opening-v32-gaga` 且沒有要求 Full。將新版另存到本機獨立工作資料夾，保留舊檔。來源為 `C:\Users\User\Downloads`，已經有五個通過校驗的 ZIP。先閱讀腳本與核對下表，執行預檢。預檢通過後，用既有 Git for Windows 與正常 GitHub 授權執行 -Publish。不要以登入紀錄當作已取得推送權，不要顯示或索取任何金鑰。資料發布在 redwakame/qingxi-rpg 專用新分支 tjd-opening-v32-gaga，不改 main、art 或原有遊戲。完成後回報驗證過的單一 ZIP 直連、瀏覽頁和提交 SHA。若已成功推送但下載驗證失敗，保留提交，用 -VerifyCommit 核對一次即可。遇到其他錯誤停止，提供原因和已完成的本機工作包位置，不循環重試。

## 步驟

以下指令在新版腳本所在目錄執行。預檢不建立檔案、不上傳。發布會再核對五份來源。

```powershell
.\Publish-V32.ps1 -Downloads 'C:\Users\User\Downloads'
# 確認全部通過後才執行下一行
.\Publish-V32.ps1 -Downloads 'C:\Users\User\Downloads' -Publish
```

- 若只需建立本機單檔，使用 `-Build`。該模式不需要 Git。發布模式已包含建立本機檔案的步驟，無須先建兩次。
- 下載目錄下會建立獨立的 `V32-隨機碼` 資料夾，原始五包保持不變。驗證過的外層壓縮檔名為 `TJD-V32-Gaga.zip`。五組內部目錄均保留，只合併內容完全相同的 START.txt，加入一份 README，解壓一次即可工作。
- 僅將核對過的檔案逐一推送至一條獨立、無父提交的新分支，使用工作包專用的提交署名 TJD V32 Kit。不提交大型 ZIP，不需要建立 Release。匿名 ZIP 由 GitHub 依固定的提交 SHA 提供。下載核驗逐一檢查檔名和檔案雜湊，ZIP 外層封裝方式可不同。
- 若本機沒有 Git 或無法使用既有推送權，保留已驗證的 `TJD-V32-Gaga.zip`，可將此單檔作為 GitHub Release 附件上傳。若原分支已存在，禁止覆寫。請確認分支內為本工作包後，用 `-VerifyCommit` 搭配該分支的 40 位提交 SHA 驗證。勿關閉安全設定。
- [完整典藏包專用舊腳本](Publish-Full-V32.ps1) 只供持有原始完整包的情況。這次請勿執行它。

## 五個原始分組包

| 檔案 | 位元組 | SHA-256 |
|---|---:|---|
| Gaga-01_Bank.zip | 30375760 | `f4de8858318c445e264b72068f2c1c08b5b42b8960b034cfd0bc321e7dd78c0b` |
| Gaga-02_Fall.zip | 31888680 | `37d5cf2fba5cc623e9c60f8b5e95caaf287aa82ed88e8a1ce661762fed5149a6` |
| Gaga-03_Jail.zip | 22397135 | `4381c3dfe805a9889f91018a2e2b40739e31aea364eadb713bd3ae786dbf7fa7` |
| Gaga-04_Board.zip | 20677882 | `1547df823e9938c808f3e32b9c7b8afe853f5b960a81d58862b63d781c53f888` |
| Gaga-05_White.zip | 9698937 | `f50340704a99e9a3e0fc35e0aee052bda7e6d65badcea5a162a74c5eb778a740` |

## 交付範圍

Gaga 工作包提供九支無聲原片的原畫、動作提示詞、負面提示詞和組內參考。音樂、擬音、試剪、原片封存與後補的 R1 候選圖另行管理，不混入這版。若需要校對時間，參見 [Locks.csv](Locks.csv) 與 [75 秒分鏡](STORYBOARD.md)。