# 辦桌大作戰

1–4 人合作的辦桌廚房：切菜、下鍋、端到對的那一桌，同時應付停電、淹水、野貓和議員拜票。18 關加無限流水席、18 道菜、可以升級的家私，可以連線、同鍵盤兩人，也可以叫電腦幫手。

規則與設計在 [docs/SPEC.md](docs/SPEC.md)，美術規範在 [docs/ART.md](docs/ART.md)。

## 開發

純靜態網頁，沒有建置步驟。

    npm start          # http://localhost:8141
    npm test           # 地圖與規則測試
    npm run balance    # 電腦幫手把每關打很多次；加 -- 14 --write 會重算星星門檻

改了地圖、菜色或速度之後，要重跑 `node tools/balance.mjs 14 --write`。

| 要改什麼 | 檔案 |
|---|---|
| 菜色、地圖、事件、家私、成就 | `js/data.js` |
| 廚房規則 | `js/sim.js` |
| 電腦幫手 | `js/bot.js` |
| 連線 | `js/net.js` |
| 繪圖 | `js/render.js` |
| 美術 | `tools/art-a.mjs`、`tools/art-b.mjs`、`tools/art-c.mjs`（重跑會覆寫 `assets/`） |
