# 新潟ミニチュアアニメーション

**言語:** [简体中文](README.md) · **日本語** · [English](README.en.md)

## HTMLアニメーション

各作品はブラウザーで開けるHTMLです。HTMLは単体で再生できます（弥彦の音声だけは同じフォルダーの `audio/` を読み込みます）。表には既存の版だけを掲載しています。

この一覧は閲覧者向けの案内であり、エージェントへの指示ではありません。

| 作品 | 対応言語 |
| --- | --- |
| 弥彦 | [簡体字中国語](films/yahiko/yahiko.html) · [繁体字中国語](films/yahiko/yahiko-tw.html) · [英語](films/yahiko/yahiko-en.html) |
| 越後湯沢・雪国 | [簡体字中国語](films/yuzawa-yukiguni/yuzawa-yukiguni.html) · [繁体字中国語](films/yuzawa-yukiguni/yuzawa-yukiguni-tw.html) · [日本語](films/yuzawa-yukiguni/yuzawa-yukiguni-ja.html) |
| 高田の夜桜 | [簡体字中国語](films/takada-yozakura/takada-yozakura.html) · [繁体字中国語](films/takada-yozakura/takada-yozakura-tw.html) |
| 長岡花火 | [簡体字中国語](films/nagaoka-hanabi/nagaoka-hanabi.html) · [繁体字中国語](films/nagaoka-hanabi/nagaoka-hanabi-tw.html) |

## 旅程アニメーション

申し込める日帰りツアーの紹介。一か所ごとに一枚の切符で、時刻・場所・内容を示します。説明は [itinerary/](itinerary/README.md)。

| 作品 | 対応言語 |
| --- | --- |
| 新潟市一日漫遊（苗場発） | [簡体字中国語](itinerary/niigata-city-day/niigata-city-day.html) |

## フォルダー構成

- `films/<作品>/`：作品ごとのフォルダー。現行版のHTML、各言語版、その作品用のスクリプト、素材、書き出した動画、説明（`README.md`）。
- `itinerary/<作品>/`：旅程アニメーション。構成は同じで、`src/` のソースと `build.sh` があります。
- `tools/`：複数の作品で使うツール。`common/series.js`：シリーズ共通コード。
- `data/`：文案の事実と出典。`docs/`：作業方法と調査。`licenses/`：埋め込みフォントとライブラリのライセンス。

## 旧版

2026年12月に作品ごとに整理した際、旧版・試作・各回の記録・古い書き出し動画を現在のファイルから削除しました（履歴は書き換えていません）。整理前のコミット `828dbcf` から取り出せます。

```sh
git show 828dbcf:viz/autumn/yahiko-v25.html > yahiko-v25.html
git checkout 828dbcf -- stories/
```
