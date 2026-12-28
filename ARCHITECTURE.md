# Sector Rotation v1.5.16 — 開発管理

## 変更管理
L1/L2のみの変更は通常報告不要。L3以降への直接・間接影響は実装前に報告し、予定外の影響が判明したら停止して承認を得る。計算条件の変更は別途承認。保護ファイルの差分と固定データ回帰を確認する。UIの都合で計算式を修正しない。

|階層|ファイル・責務|
|---|---|
|L1|index.html, style*.css, icons: 表示|
|L2|ui.js, fold.js, menu.js, buttons.js, app.js, export.js: 操作・起動・出力|
|L3|database.js, sync.js, master-core.js, master.js, quality.js, snapshot.js, backup.js: DB・マスタ・補正・通信・復元|
|L4|rasr-engine.js: 運用計算（保護）|
|L5|arrg-engine.js, rsom-engine.js, backtest-engine.js: 分析計算（保護）|
|接続層|arrg.js, sector.js, rsom.js, backtest.js, rasr.js, simulator.js, signal.js, core.js: UIとエンジン・データの接続。混在箇所は関数単位で影響判定|
|配布|service-worker.js, manifest.json: キャッシュ・配布|

依存: UI → 接続層 → L3のデータ取得・補正 → L4/L5の計算。L4はL5の予測関数を使用。L5のバックテストはRSOMを使用。エンジンにはDOM/IndexedDB/localStorageへの直接アクセスを置かない。US始値と代表銘柄解決、JP補正済行の準備と代表銘柄解決は引数・コールバック経由。既存の関数名を接続層で維持。RSOMのWeakMapキャッシュは従来通りで、入力データの同一性を前提とする。ES module化は今回行わない。表示用統計や接続層には一部計算が残るため、保護ファイルだけで影響を判断しない。

## 回帰検証
Node.js 22で実施。ユーザーの backup-1228-163521.zip をローカル展開したディレクトリを fixture とする（データは配布しない）。旧版と新版のソース展開先を指定する。

```
node regression.cjs /path/to/v1515 old.json /path/to/fixture
node regression.cjs /path/to/v1516 new.json /path/to/fixture
cmp old.json new.json
```

US/JP順位7–10、2023-01-04開始、コスト0、初期US10000/JP1000000。日次推移・保有履歴・成績・月次、ARRG星評価、RSOM 21/63/126、バックテスト（XLK/XLC、2026-10-01〜12-24、1/5/21日）を比較。今回の結果は完全一致。出力SHA256: 5a98d7b6b3607e44a85e7039dbfea7ff550fb3e84824d699209f52b3af2543e3。環境差による浮動小数差は原因確認する。ブラウザUIと実機PWAは別途確認が必要。GitHub Actionsへの自動登録は未実施。

## 保護ファイルの確認
`sha256sum -c ENGINE.sha256` を実行。承認済みのエンジン変更時のみ基準を更新する。固定デモgzipは従来の配布先に残す。
