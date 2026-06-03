# ARITHMETIC 基本設計書

| 項目 | 内容 |
|------|------|
| ドキュメント種別 | 基本設計書 |
| プロジェクト名 | ARITHMETIC |
| 作成日 | 2026-06-03 |
| バージョン | 1.0.0 |

---

## 1. システム構成

### 1.1 技術スタック

| レイヤー | 技術 | バージョン |
|---------|------|-----------|
| フレームワーク | Next.js (App Router) | 16.2.7 |
| UI ライブラリ | React | 19.2.4 |
| スタイリング | Tailwind CSS | v4 |
| 言語 | TypeScript | 5.x |
| フォント | Geist / Geist Mono (Google Fonts) | — |

### 1.2 アーキテクチャ概要

本アプリはサーバーサイドの処理を持たない **フルクライアントサイド SPA** である。
Next.js App Router を採用しているが、全コンポーネントに `"use client"` ディレクティブを付与し、状態管理とゲームロジックをブラウザ上で完結させる。

```
ブラウザ
  └── Next.js App Router
        └── app/layout.tsx          (ルートレイアウト: フォント・メタデータ)
              └── app/page.tsx      (メインページ: Client Component)
                    ├── useArithmetic (カスタムフック: ゲームロジック全体)
                    ├── StartOverlay  (オーバーレイ: スタート画面)
                    ├── AnswerOverlay (オーバーレイ: 解答結果)
                    ├── ResultScreen  (オーバーレイ: 結果画面)
                    ├── TimerDisplay  (表示: タイマー)
                    └── NumPad        (入力: テンキー)
```

---

## 2. ディレクトリ構成

```
arithmetic/
├── app/
│   ├── layout.tsx              # ルートレイアウト (メタデータ・フォント設定)
│   ├── page.tsx                # メインページ (ゲーム全体の組み立て)
│   ├── globals.css             # グローバルCSS (Tailwind import)
│   ├── types.ts                # 型定義
│   ├── hooks/
│   │   └── useArithmetic.ts    # ゲームロジックカスタムフック
│   ├── components/
│   │   ├── StartOverlay.tsx    # スタート画面オーバーレイ
│   │   ├── AnswerOverlay.tsx   # 解答結果オーバーレイ
│   │   ├── ResultScreen.tsx    # 結果画面オーバーレイ
│   │   ├── NumPad.tsx          # テンキーコンポーネント
│   │   └── TimerDisplay.tsx    # タイマー表示コンポーネント
│   └── utils/
│       └── format.ts           # 表示フォーマットユーティリティ
├── docs/
│   ├── 01_requirements.md      # 要件定義書
│   └── 02_basic_design.md      # 基本設計書（本書）
└── public/                     # 静的ファイル
```

---

## 3. 型定義

`app/types.ts` で定義するすべての型を示す。

### 3.1 Operation

```ts
type Operation = "addition" | "subtraction" | "multiplication";
```

| 値 | 意味 | 表示記号 |
|----|------|---------|
| `"addition"` | 足し算 | `+` |
| `"subtraction"` | 引き算 | `−` |
| `"multiplication"` | 掛け算 | `×` |

### 3.2 QuestionRecord

1問の回答記録を表す。

```ts
interface QuestionRecord {
  id:            number;           // 問題番号 (1-origin)
  num1:          number;           // 左辺の数値 (1〜99)
  num2:          number;           // 右辺の数値 (1〜99)
  operation:     Operation;        // 演算種類
  correctAnswer: number;           // 正解値
  userAnswer:    number | null;    // ユーザー回答 (未入力時 null)
  isCorrect:     boolean | null;   // 正誤 (未回答時 null)
  elapsedMs:     number;           // 個別所要時間 (ms)
}
```

### 3.3 GameConfig

ゲーム設定を表す。スタート画面で変更可能。

```ts
interface GameConfig {
  operations:     Operation[];  // 有効な演算種類 (1個以上)
  totalQuestions: number;       // 出題数 (1〜99, デフォルト 10)
}
```

### 3.4 GamePhase

ゲームの進行フェーズを表す状態機械の状態。

```ts
type GamePhase =
  | "start"      // スタート画面
  | "question"   // 出題中（タイマー計測中）
  | "answer"     // 解答結果表示中（最終問題以外）
  | "result";    // 結果画面（全問終了後）
```

---

## 4. 状態管理設計

### 4.1 useArithmetic フック

`app/hooks/useArithmetic.ts` に実装するカスタムフック。ゲームの全状態とロジックを一元管理する。

#### 管理する State

| State 名 | 型 | 初期値 | 説明 |
|---------|---|--------|------|
| `config` | `GameConfig` | 全演算ON、10問 | ゲーム設定 |
| `phase` | `GamePhase` | `"start"` | 現在のフェーズ |
| `isPaused` | `boolean` | `false` | 一時停止フラグ |
| `currentQuestion` | `Omit<QuestionRecord, "userAnswer" \| "isCorrect" \| "elapsedMs"> \| null` | `null` | 現在表示中の問題 |
| `currentInput` | `string` | `""` | 入力中の回答文字列 |
| `records` | `QuestionRecord[]` | `[]` | 全回答履歴 |
| `lastRecord` | `QuestionRecord \| null` | `null` | 直前の回答記録（解答画面表示用） |
| `questionStartTime` | `number` | `0` | 現問題の開始時刻 (Unix ms)。再開時に調整される |
| `totalStartTime` | `number` | `0` | ゲーム全体の開始時刻 (Unix ms)。再開時に調整される |
| `currentElapsed` | `number` | `0` | 現問題の経過時間 (ms) |
| `totalElapsed` | `number` | `0` | ゲーム全体の経過時間 (ms) |

#### Ref

| Ref 名 | 型 | 説明 |
|-------|---|------|
| `timerRef` | `ReturnType<typeof setInterval> \| null` | タイマー ID（50ms 間隔） |

#### 公開する関数

| 関数名 | 説明 |
|-------|------|
| `startGame()` | ゲーム開始。state をリセットし第1問を生成してタイマー開始 |
| `submitAnswer(inputStr)` | 回答確定。タイマー停止・採点・`records` 追記。最終問なら `"result"` へ、それ以外は `"answer"` へ |
| `nextQuestion()` | 次問へ進む。`records.length >= config.totalQuestions` なら `"result"` へ遷移。それ以外は新問題を生成してタイマー再開し `"question"` へ |
| `abort()` | ゲームを中断。タイマー停止後、現在の問題を記録せず即座に `"result"` へ遷移 |
| `togglePause()` | 一時停止と再開を切り替える。停止時: タイマー停止・`isPaused=true`。再開時: 停止期間を除いた仮想開始時刻を再計算してタイマー再開・`isPaused=false` |
| `retry()` | リトライ。全 state をリセットして `"start"` へ |
| `appendDigit(digit)` | テンキー数字入力。先頭ゼロ防止・最大6文字制限 |
| `toggleMinus()` | 符号切り替え（先頭 `-` の付け外し） |
| `clearInput()` | 入力欄を空文字にリセット |
| `updateConfig(partial)` | 設定を部分更新 |

### 4.2 フェーズ遷移図

```mermaid
stateDiagram-v2
    [*] --> start

    start --> question : startGame()

    question --> answer : submitAnswer()
    question --> result : abort()

    state question {
        [*] --> running
        running --> paused : togglePause()
        paused --> running : togglePause()
    }

    answer --> question : nextQuestion()<br />[records.length < totalQuestions]
    answer --> result   : nextQuestion()<br />[records.length >= totalQuestions]

    result --> start : retry()
```

---

## 5. コンポーネント設計

### 5.1 app/layout.tsx

**種別:** Server Component（デフォルト）

| 役割 | 内容 |
|------|------|
| メタデータ設定 | title: `"ARITHMETIC"`, description: `"算数練習アプリ"` |
| フォント設定 | Geist（本文）、Geist Mono（数値表示）を CSS 変数として注入 |
| HTML 骨格 | `<html>`, `<body>` タグ。`body` は `min-h-full flex flex-col` |

### 5.2 app/page.tsx

**種別:** Client Component (`"use client"`)

**責務:**
- `useArithmetic` フックからゲーム状態と操作関数を取得
- `phase` に応じてオーバーレイコンポーネントを条件レンダリング
- `window.addEventListener("keydown", ...)` でキーボードイベントを処理

**キーボードイベントマッピング:**

| フェーズ | キー | 一時停止状態 | 処理 |
|---------|-----|------------|------|
| `question` | `0`〜`9` | 有効時のみ | `appendDigit(key)` |
| `question` | `-` / `−` | 有効時のみ | `toggleMinus()` |
| `question` | `Backspace` | 有効時のみ | `setCurrentInput(prev => prev.slice(0, -1))` |
| `question` | `Enter` | 有効時のみ | `submitAnswer(currentInput)` |
| `question` | `Space` | 常に | `togglePause()` |
| `answer` | `Enter` | — | `nextQuestion()` |
| `result` | `Enter` | — | `retry()` |
| `start` | （全て無視） | — | — |

> **Enterキー二重発火防止:** オーバーレイのボタンから `autoFocus` を除去し、キーイベントは `window` リスナーで一元管理する。`e.preventDefault()` で Enter のデフォルト動作（フォーカス要素のクリック）を抑制する。

**レイアウト構造:**

```
<div> (relative flex flex-col min-h-screen 背景グラデーション)
  <header>  タイトル "ARITHMETIC"
  <main>
    <TimerDisplay>   (question/answer フェーズのみ表示)
    <div>            計算エリア (問題式)
    <div>            入力エリア (readOnly テキストボックス)
    <NumPad>
  [StartOverlay]     (phase === "start")
  [AnswerOverlay]    (phase === "answer" && lastRecord)
  [ResultScreen]     (phase === "result")
```

### 5.3 StartOverlay

**種別:** Client Component  
**表示条件:** `phase === "start"`  
**表示形態:** `position: absolute; inset: 0` のオーバーレイ（`z-20`、半透明黒背景）

| UI 要素 | 説明 |
|--------|------|
| チェックボックス ×3 | 足し算 / 引き算 / 掛け算。最低1つ選択を強制 |
| NumericUpDown | 出題数入力（1〜99）。−/＋ボタン＋数値 input |
| START ボタン | `onStart()` を呼び出してゲーム開始 |

**Props:**

```ts
interface Props {
  config: GameConfig;
  onConfigChange: (partial: Partial<GameConfig>) => void;
  onStart: () => void;
}
```

### 5.4 AnswerOverlay

**種別:** Client Component  
**表示条件:** `phase === "answer" && lastRecord !== null`  
**表示形態:** StartOverlay と同様のオーバーレイ

| UI 要素 | 説明 |
|--------|------|
| 正誤表示 | 正解: 「〇　正解」（`text-green-500`）/ 不正解: 「×　不正解」（`text-red-500`）+ 「正解: XXX」 |
| 問題式の振り返り | `num1 演算子 num2 = userAnswer` を表示 |
| 次へ ボタン | `onNext()` を呼び出して次問題へ（`autoFocus` なし — Enterキー二重発火を防ぐため） |

**Props:**

```ts
interface Props {
  record: QuestionRecord;
  onNext: () => void;
}
```

### 5.5 ResultScreen

**種別:** Client Component  
**表示条件:** `phase === "result"`  
**表示形態:** スクロール可能なオーバーレイ（縦長の結果一覧に対応）

| UI 要素 | 説明 |
|--------|------|
| 正解率 | `scorePercent(正解数, 総問題数)` を % で表示 |
| 合計時間 | `formatMs(totalElapsedMs)` を表示 |
| 問題一覧テーブル | #・問題・正答・回答・時間・結果の列 |
| リトライ ボタン | `onRetry()` を呼び出してスタート画面に戻る（`autoFocus` なし — Enterキー二重発火を防ぐため） |

**Props:**

```ts
interface Props {
  records: QuestionRecord[];
  totalElapsedMs: number;
  onRetry: () => void;
}
```

### 5.6 NumPad

**種別:** Client Component

| UI 要素 | 配置 | 説明 |
|--------|------|------|
| `1`〜`9` | 3×3 グリッド | 数字ボタン。クリックで `onDigit(digit)` |
| `±` | 最下段左 | 符号切り替え。`onToggleMinus()` |
| `0` | 最下段中央 | 数字 0 ボタン |
| クリア | アクション行左 | 入力全消去。`onClear()` |
| 解答 | アクション行右 | 回答確定。`onSubmit()` |

**Props:**

```ts
interface Props {
  onDigit: (digit: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  allowMinus?: boolean;       // デフォルト true
  onToggleMinus?: () => void;
}
```

### 5.7 TimerDisplay

**種別:** Client Component  
**表示条件:** `phase === "question" || phase === "answer"`

| UI 要素 | 説明 |
|--------|------|
| 問題番号 | `現在問題番号 / 総問題数` |
| 個別時間 | 現問題の経過時間（`HH:MM:SS.mmm` 固定幅表示） |
| 合計時間 | ゲーム開始からの経過時間（`HH:MM:SS.mmm` 固定幅表示） |
| 一時停止 / 再開ボタン | `isPaused=false` のとき「一時停止」（黄）、`true` のとき「再開」（緑）。`onTogglePause()` を呼び出す。`aria-pressed` で状態を伝える |
| 中断ボタン | `onAbort()` を呼び出し。一時停止中は `disabled` |

**Props:**

```ts
interface Props {
  currentMs: number;
  totalMs: number;
  questionNumber: number;
  totalQuestions: number;
  isPaused: boolean;
  onTogglePause: () => void;
  onAbort: () => void;
}
```

---

## 6. ユーティリティ設計

### 6.1 app/utils/format.ts

| 関数 | シグネチャ | 説明 |
|------|-----------|------|
| `operationSymbol` | `(op: Operation) => string` | `"addition"` → `"+"`, `"subtraction"` → `"−"`, `"multiplication"` → `"×"` |
| `formatMs` | `(ms: number) => string` | `HH:MM:SS.mmm` 形式でフォーマット（例: `"00:01:23.456"`）。ms < 0 は 0 にクランプ |

**formatMs 変換ロジック:**

```
totalMs      = max(0, floor(ms))
milliseconds = totalMs % 1000
seconds      = floor(totalMs / 1000) % 60
minutes      = floor(totalMs / 60000) % 60
hours        = floor(totalMs / 3600000)
→ "HH:MM:SS.mmm"（各桁ゼロ埋め）
例: 83456 ms → "00:01:23.456"
```
| `scorePercent` | `(correct: number, total: number) => number` | `round(correct / total * 100)`。total=0 のとき 0 を返す |

### 6.2 useArithmetic 内部関数

| 関数 | シグネチャ | 説明 |
|------|-----------|------|
| `randomInt` | `(min, max) => number` | min〜max の整数を一様ランダム生成 |
| `computeAnswer` | `(num1, num2, op) => number` | 演算を実行して正解を返す |
| `pickOperation` | `(ops: Operation[]) => Operation` | 有効演算リストからランダムに1つ選ぶ |
| `generateQuestion` | `(id, ops) => Omit<QuestionRecord, ...>` | 問題データを生成して返す |

---

## 7. UI / スタイリング設計

### 7.1 カラーパレット（Tailwind CSS）

| 用途 | クラス | 色 |
|------|-------|---|
| ヘッダー背景 / ボタン主色 | `bg-indigo-600` | インディゴ |
| ボタンホバー | `bg-indigo-700` | 濃インディゴ |
| ページ背景 | `bg-gradient-to-br from-indigo-50 to-blue-100` | 薄いグラデーション |
| カード・入力エリア | `bg-white` | 白 |
| 正解表示 | `text-green-500` | 緑 |
| 不正解表示 | `text-red-500` | 赤 |
| テンキーボタン | `bg-white border-gray-200` | 白 + 薄グレー枠 |
| クリアボタン | `bg-gray-200` | 薄グレー |

### 7.2 レスポンシブ対応

- メインコンテンツは `max-w-md`（448px）で中央揃え。スマートフォン幅に最適化
- テンキーボタンは `w-16 h-14`（64×56px）でタップしやすいサイズを確保
- 結果画面は `overflow-y-auto` でスクロール可能にし、多問表示に対応

### 7.3 アクセシビリティ

| 要素 | 対応 |
|------|------|
| オーバーレイ | `role="dialog"`, `aria-modal="true"`, `aria-label` を付与 |
| テンキーグループ | `role="group"`, `aria-label="テンキー"` |
| 各テンキーボタン | `aria-label` に数字/機能名を設定 |
| 回答入力欄 | `aria-label="回答入力"`, `id`/`htmlFor` でラベルと紐付け |
| フォーカス管理 | 「次へ」「リトライ」ボタンに `autoFocus` を設定 |

---

## 8. データフロー

```mermaid
flowchart TD
    subgraph 入力操作
        A1[テンキー数字 / キーボード数字]
        A2[±ボタン / - キー]
        A3[クリアボタン / Backspace]
        A4[一時停止ボタン / Space<br />question フェーズ]
        A5[解答ボタン / Enter<br />question・非停止時のみ]
        A6[中断ボタン\nquestion フェーズ]
        A7[次へボタン / Enter\nanswer フェーズ]
        A8[リトライ / Enter\nresult フェーズ]
    end

    subgraph フック関数
        F1[appendDigit]
        F2[toggleMinus]
        F3[clearInput / setCurrentInput]
        F4[togglePause]
        F5[submitAnswer]
        F6[abort]
        F7[nextQuestion]
        F8[retry]
    end

    subgraph State
        S1[currentInput]
        S2[isPaused / タイマー]
        S3[records / lastRecord<br />phase = answer]
        S4[phase = result]
        S5[phase = question<br />新問題生成]
        S6[全 state リセット<br />phase = start]
    end

    A1 --> F1 --> S1
    A2 --> F2 --> S1
    A3 --> F3 --> S1
    A4 --> F4 --> S2
    A5 --> F5 --> S3
    A6 --> F6 --> S4
    A7 --> F7
    F7 -->|残問あり| S5
    F7 -->|全問終了| S4
    A8 --> F8 --> S6
```

---

## 9. ゲームロジック詳細

### 9.1 問題生成

```
1. config.operations から pickOperation() でランダムに1演算を選択
2. randomInt(1, 99) で num1, num2 を独立に生成
3. computeAnswer(num1, num2, operation) で正解を計算
4. { id, num1, num2, operation, correctAnswer } を返す
```

### 9.2 採点ロジック

```
1. parseInt(inputStr, 10) で入力を数値に変換
2. NaN の場合は userAnswer = null、isCorrect = false
3. userAnswer === correctAnswer の場合 isCorrect = true
4. QuestionRecord を生成して records に追加
5. records.length >= config.totalQuestions → phase = "result"
   それ以外 → phase = "answer"
```

### 9.3 タイマー管理

```
startTimer(questionStart, totalStart):
  50ms ごとに setInterval が起動
  → setCurrentElapsed(Date.now() - questionStart)
  → setTotalElapsed(Date.now() - totalStart)

stopTimer():
  clearInterval(timerRef.current)

タイマー開始: startGame() / nextQuestion() / togglePause()（再開時）
タイマー停止: submitAnswer() / abort() / togglePause()（停止時）
タイマーリセット: retry()
```

**一時停止・再開のタイマー再計算:**

```
[一時停止時]
  stopTimer()
  isPaused = true
  (currentElapsed, totalElapsed は停止時点の値のまま保持)

[再開時]
  now = Date.now()
  newQuestionStart = now - currentElapsed   // 仮想的な開始時刻を後退させる
  newTotalStart    = now - totalElapsed
  questionStartTime = newQuestionStart      // state を更新
  totalStartTime    = newTotalStart
  startTimer(newQuestionStart, newTotalStart)
  isPaused = false
  → 以降のタイマーが停止前の経過時間から継続される
```

### 9.4 入力バリデーション

| ルール | 処理 |
|-------|------|
| 先頭ゼロ禁止 | `prev === "0"` のとき新しい桁で上書き |
| 最大6文字 | `prev.length >= 6` のとき appendDigit を無視 |
| 符号切り替え | 先頭 `-` があれば除去、なければ付加 |
| 数字以外入力禁止 | `readOnly` input + `/^\d$/` キーフィルター |
