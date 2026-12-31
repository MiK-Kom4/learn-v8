# learn-v8

V8を読むための前提知識を、自分用にHTMLでまとめた学習ノートです。
各ページは単一のHTMLファイルで、ブラウザで開くだけで読めます。

## ページ

| ページ | 内容 |
|---|---|
| [関数呼び出しの正体](https://mik-kom4.github.io/learn-v8/function-call/) | Calling ConventionとABI、Stack Pointer、CALLとRET、Stack Frame、Caller-savedとCallee-saved、Stack Overflow、Goのスタック移動。節ごとにタブで分かれ、命令を1つずつ進めてレジスタとスタックの変化を追える図がある |
| [Stack Pointer](https://mik-kom4.github.io/learn-v8/stack-pointer/explainer.html) | プロセスのメモリ配置、rsp、pushとpop。上のページの3.3を単独で読める形にしたもの |

## ローカルで読む

```bash
git clone https://github.com/MiK-Kom4/learn-v8.git
open learn-v8/function-call/index.html
```

フォント（Iosevka）だけCDNから読み込みます。
届かない場合は等幅フォントに置き換わり、内容はそのまま読めます。

## 作り方

ページは[html-annotate](https://github.com/MiK-Kom4/html-annotate)のテンプレートから作っています。
見た目はDilum Sanjaya氏の[Protocol Explorer](https://protocol-explorer-alpha.vercel.app/)を参考にした非公式の実装です。
