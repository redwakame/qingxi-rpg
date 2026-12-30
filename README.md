# 青溪渡 · 網頁遊戲與接手資料

這個分支獨立保存網頁遊戲和製作資料。沒有改動既有發布分支或線上網站。

## 先開哪一版

- [百家燈](web/journey/index.html) 是十二章遊戲，使用第五版立繪。同目錄還有 [演武](web/journey/battle.html)。[長風過橋](web/index.html) 是另一個可獨立試玩的場景。
- [五十三圖路書](maps-53/index.html) 是探索校樣，與百家燈分開保留。進入 [地圖試走](maps-53/journey/index.html?inspect=1d) 可看路線、地標和互動事件。試走進度與正篇分開。

## 在本機遊玩

在分支根目錄執行以下指令，瀏覽器開啟 http://127.0.0.1:8765/web/journey/ 或 http://127.0.0.1:8765/maps-53/ 。存檔跟隨瀏覽器和網址，切換前先匯出進度。

    python3 -m http.server 8765 --bind 127.0.0.1

請保留各版旁邊的 willow 資料夾。聲音署名見 [音效說明](web/journey/sounds/CREDITS.md) 與 [路書音效說明](maps-53/journey/sounds/CREDITS.md)。第三方程式授權隨原檔提供。

## 製作資料

- [地圖清單](guides/Qingxi-Maps-53.csv) 與 [事件清單](guides/Qingxi-Story-324.csv) 供查找章節。路書的檢查程式在 maps-53 目錄。
- [設計與劇本](guides/output/) 收錄地圖、人物、移動和製作稿。[河道、劇情、結局](guides/rpg00-review/) 及 [燈話](guides/lantern-edit/) 是不同階段的文稿。
- [角色與分鏡](studio/) 收錄《青溪渡》歷次造型、姿勢、劇情和校樣。部分畫面是比較用的舊版。
- [舊版場景與程式](edition/) 供對照。各版有不同的資源路徑與依賴，玩遊戲請從 web 開始。

本分支供接手《青溪渡》使用。請勿用本分支的舊造型、原型程式或測試圖覆蓋其他作品。

## 驗證接手版本

請在獨立工作副本執行。地圖工具會更新 checked.json 和 results 目錄，劇情測試輸出在 audit。重新編譯會更新該副本的 stories.js。

    (cd maps-53 && node check.cjs && node chain.cjs)
    (cd web/journey && node story-continuity-test.cjs && node story-test.cjs && node stage-test.cjs && node evidence-test.cjs)
    (cd web/journey && node compile-stories.cjs)

測試工具使用 Node.js，物證檢查另用 ImageMagick。兩份地圖檢查表可逐一與 guides 的同名 CSV 比對。
