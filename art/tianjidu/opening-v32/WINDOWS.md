# 本機 Codex 接手 · Windows

將以下整段交給可讀取下載資料夾的本機 Codex。需要 Windows PowerShell 或 PowerShell 7、GitHub CLI，以及具有 redwakame/qingxi-rpg 寫入權限的現有 GitHub 登入。無需把密碼、金鑰或授權碼貼到對話裡。

> 請接手《天機渡》V3.2 公開發布。本人已授權將本版完整動畫包與五個既有分組包公開下載。來源為 C:\Users\User\Downloads，僅處理本資料夾內符合校驗值的指定 ZIP。先讀同目錄的 Publish-V32.ps1，核對執行內容與六個 SHA-256。預設只檢查，通過後再用 -Publish 正式發布。使用現有 gh 的 GitHub 授權，建立獨立的 GitHub Release，名稱為 tjd-opening-v3.2。保留原檔，勿提交 ZIP 進 Git，勿覆蓋舊版，勿改遊戲。目標倉庫為 redwakame/qingxi-rpg。主檔唯一指定 TJD-V32-Full.zip，另有五個原有工作包，找到且符合校驗的才一併上傳。若有 Chrome 自動加上的 (1) 副檔名，先用 SHA-256 確認內容，再將匹配檔案以原名複製至獨立暫存資料夾並指定 -Downloads。不要改動下載資料夾的原件。完成後以未登入的請求驗證公開 Release 和完整包直接下載網址，核對檔案大小及 SHA-256。回報一個能直接貼給嘎嘎的網址和一個公開下載頁。遇到帳號、檔案或連線問題立即回報，不要反覆重試、不要自行關閉安全設定，也不要寄送任何訊息。

## 執行方式

從 [發布腳本](Publish-V32.ps1) 選 Raw 或下載原始檔，先檢視內容。以下指令適用於腳本和 ZIP 都在下載資料夾時。

```powershell
Set-Location -LiteralPath 'C:\Users\User\Downloads'
.\Publish-V32.ps1
# 只有上一步驗證成功後，才執行發布
.\Publish-V32.ps1 -Publish
```

預設只做本機驗證。發布使用獨立標籤，已存在同名檔案時不覆寫。若權限限制腳本執行，請本機 Codex 依腳本逐項執行檢查及 gh 操作，不要調低系統安全設定。只拿到五組 ZIP、缺少完整包時，不得假冒原始完整包。

## 原始檔案核對

| 文件 | 位元組 | SHA-256 |
|---|---:|---|
| TJD-V32-Full.zip | 370604761 | `881bf286b4858f1dd5175bdf7a5b77e7d80d74a3255e46ccfdc5b37fa358e36b` |
| Gaga-01_Bank.zip | 30375760 | `f4de8858318c445e264b72068f2c1c08b5b42b8960b034cfd0bc321e7dd78c0b` |
| Gaga-02_Fall.zip | 31888680 | `37d5cf2fba5cc623e9c60f8b5e95caaf287aa82ed88e8a1ce661762fed5149a6` |
| Gaga-03_Jail.zip | 22397135 | `4381c3dfe805a9889f91018a2e2b40739e31aea364eadb713bd3ae786dbf7fa7` |
| Gaga-04_Board.zip | 20677882 | `1547df823e9938c808f3e32b9c7b8afe853f5b960a81d58862b63d781c53f888` |
| Gaga-05_White.zip | 9698937 | `f50340704a99e9a3e0fc35e0aee052bda7e6d65badcea5a162a74c5eb778a740` |

ZIP 內的 48 張分鏡維持原封。後補的 R1 候選可從 [候選圖](candidates/) 另行檢視，不自動覆蓋已核准的對應圖。