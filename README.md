# learn-v8

V8を読むための前提知識を、自分用にHTMLでまとめた学習ノートです。
各ページは単一のHTMLファイルで、ブラウザで開くだけで読めます。

## ページ

「Road to V8」Day 1（プログラムはどう実行されるのか）の各章です。
章ごとにページが分かれ、各ページは節ごとのタブになっています。
命令の動きが中心になる箇所には、1命令ずつ進めてレジスタとスタックの変化を追える図があります。

| ページ | 内容 |
|---|---|
| [Day 1の一覧](https://mik-kom4.github.io/learn-v8/) | 章の一覧と、この日に答えられるようになる問い |
| [Chapter 0 環境構築](https://mik-kom4.github.io/learn-v8/day1/ch0-setup/) | 開発ツールとV8のビルド |
| [Chapter 1 CPUは何をしているのか](https://mik-kom4.github.io/learn-v8/day1/ch1-cpu/) | 機械語、レジスタ、Program Counter、キャッシュ |
| [Chapter 2 メモリの基本](https://mik-kom4.github.io/learn-v8/day1/ch2-memory/) | 仮想メモリ、メモリレイアウト、StackとHeap、Alignment |
| [Chapter 3 関数呼び出しの正体](https://mik-kom4.github.io/learn-v8/function-call/) | ABI、Stack Pointer、CALLとRET、Stack Frame、レジスタの保存、Stack Overflow、Goのスタック移動 |
| [Chapter 4 V8を読むためのC++](https://mik-kom4.github.io/learn-v8/day1/ch4-cpp/) | ポインタと参照、const、RAII、Smart Pointer、Template、constexpr、キャスト、ビット演算、マクロ |
| [Chapter 5 アセンブリを読む](https://mik-kom4.github.io/learn-v8/day1/ch5-asm/) | 最適化あり・なしのアセンブリの比較、デバッガでの観察 |
| [Chapter 6 初めてのV8コードリーディング](https://mik-kom4.github.io/learn-v8/day1/ch6-v8-reading/) | d8の実行、MicrotaskQueueのリングバッファ |
| [Chapter 7 Contribution Research](https://mik-kom4.github.io/learn-v8/day1/ch7-contribution/) | V8の開発プロセス、実際のCL 5件、調査記録テンプレート |
| [Chapter 8 修了試験](https://mik-kom4.github.io/learn-v8/day1/ch8-exam/) | 12問の試験、補助教材、成果物チェックリスト |
| [Stack Pointer](https://mik-kom4.github.io/learn-v8/stack-pointer/explainer.html) | プロセスのメモリ配置、rsp、pushとpop。Chapter 3の3.3を単独で読める形にしたもの |

## ローカルで読む

```bash
git clone https://github.com/MiK-Kom4/learn-v8.git
open learn-v8/index.html
```

フォント（Iosevka）だけCDNから読み込みます。
届かない場合は等幅フォントに置き換わり、内容はそのまま読めます。

## 編集する

Day 1の各ページは`src/`から生成しています。
本文は`src/pages/<章>/content.html`、動く図の定義は同じフォルダの`figs.js`、静止図は`src/figs.py`にあります。
直したあと、次のコマンドでHTMLを作り直します。

```bash
python3 src/build.py            # 全ページ
python3 src/build.py ch5-asm    # 1ページだけ
```

`stack-pointer/explainer.html`だけは手で作ったファイルで、生成の対象外です。

## 作り方

ページは[html-annotate](https://github.com/MiK-Kom4/html-annotate)のテンプレートから作っています。
見た目はDilum Sanjaya氏の[Protocol Explorer](https://protocol-explorer-alpha.vercel.app/)を参考にした非公式の実装です。
