# 胡安格和弦小工具｜Hunag Chord Tool

**做音樂的人，做城市的人** · 胡安格 HUNAG

把街景剪進節拍，把音樂靈感做成能用的工具。  
[合作私訊 @hunagsing](https://www.instagram.com/hunagsing/) · 互動音樂網頁、品牌體驗、工作流程原型。歡迎附上使用情境、預計交付日和預算範圍。請勿傳送機密資料。

### City Cuts · 從和弦到剪接表

[下載單檔工具](public/city-cuts.html)（開啟檔案頁，下載原始檔後用瀏覽器打開），或執行下方開發指令後前往 `/city-cuts.html`。無須上傳音檔。

1. 在和弦工具用 Tap Tempo 量速度，輸入影片秒數、BPM 和每小節拍數。
2. 試剪 15 秒城市片。128 BPM、每小節 4 拍，剛好 8 個小節，每 1.875 秒換景。改成 120 BPM，剩 7 個完整小節和 1 秒尾段。
3. 下載 CSV 對照剪輯時間軸。第一拍從零開始，固定拍速，秒數取至毫秒，非逐格剪輯檔。變速或有前奏偏移時需自行校準。

**City Cuts** converts a constant tempo into a CSV shot list. Open the standalone HTML offline. Check 15 seconds at 128 BPM in 4/4 for eight full bars. No audio analysis or frame snapping.

### 精選開發作品 · Selected work

| 需求 | 實作 | 可檢查的成果 |
|---|---|---|
| 寫歌與剪輯 | 本專案 | 和弦試聽、速度估算、CSV 分鏡時間 |
| 製作會議交接 | [Meeting Action Extractor](https://github.com/cibbbbbbbbbbbbbb/meeting-action-extractor) | 逐字稿整理成可核對的負責人與期限 |
| 文件檢索 | [RAG Doc QA](https://github.com/cibbbbbbbbbbbbbb/rag-doc-qa) | 回答附來源與檢索片段 |
| 客服分流 | [AI Support Agent](https://github.com/cibbbbbbbbbbbbbb/ai-support-agent) | 信心不足時整理人工交接摘要 |



## 中文說明

### 做了什麼
給寫歌的人的和弦進行產生器：選調性（12 種，含大小調）與情緒（療癒、憂鬱、熱血、夢幻、爵士），立即產生一組四和弦進行，可以逐個試聽、整組播放、換一組、複製、收藏，還有 Tap Tempo 測 BPM。

### 為什麼做
寫歌最常卡在「下一組和弦是什麼」。這個工具把樂理的情緒和弦模板（maj7、m7、add9、ii–V–I 等）做成一鍵體驗，也是胡安格「唱歌的人 × 做軟體的人」的招牌展示作品。

### 技術架構
- **前端**：React 19 + TypeScript + Vite，響應式設計（手機可用）
- **樂理引擎**：以主音為基準的音程模板，依調性即時移調生成和弦名稱與組成音
- **音訊**：Web Audio API 合成（三角波 + ADSR 包絡），無需任何音檔
- **狀態**：收藏存 localStorage；播放時和弦卡片同步高亮；Tap Tempo 以最近點擊間隔即時估算 BPM

### 功能
12 調性 × 5 情緒 × 每情緒多組模板、單和弦試聽、整組依 BPM 播放、複製進行（含調性/情緒/BPM）、收藏清單、Tap Tempo 與 BPM 滑桿。

### 啟動方式
```bash
npm install
npm run dev     # 開發
npm run build   # 建置
```

### 展示說明
開啟後預設 C 調療癒進行，按「播放進行」即可聽到 Am7 風格的慵懶進行；切換情緒到爵士可聽到 ii–V–I。

---

## English

A chord-progression generator for songwriters: pick a key (12 options) and a mood (healing, melancholy, energetic, dreamy, jazz) to instantly get a four-chord progression. Preview each chord, play the full loop at your BPM, shuffle variants, copy, save favorites, and measure tempo with Tap Tempo.

**Stack:** React 19 + TypeScript + Vite; interval-template music-theory engine with real-time transposition; Web Audio API synthesis (no audio files); localStorage favorites; synchronized playback highlighting.

**Run:** `npm install && npm run dev`

Author: 胡安格 HUNAG（唱歌的人 × 做軟體的人）× 布丁・IG [@hunagsing](https://www.instagram.com/hunagsing/)
