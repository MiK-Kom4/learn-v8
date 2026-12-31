  // 3.3 push と pop
  fig('mc-pushpop', {
    code: [{ t: 'push rax' }, { t: 'push rbx' }, { t: 'mov rax, 0' }, { t: 'mov rbx, 0' }, { t: 'pop rbx' }, { t: 'pop rax' }],
    cells: ['0x0FE8', '0x0FF0', '0x0FF8', '0x1000'],
    init: { regs: { rax: '42', rbx: '7', rsp: '0x1000' }, mem: { '0x1000': '既存のデータ' }, note: 'raxに42、rbxに7が入っている。rspは0x1000を指している。' },
    steps: [
      { title: 'push rax', line: 0, pre: { rsp: '0x0FF8' }, regs: { rsp: '0x0FF8' }, mem: { '0x0FF8': '42' }, fly: ['reg:rax', 'mem:0x0FF8', '42'],
        note: 'rspを8減らして0x0FF8にし、その番地にraxの値42のコピーを書いた。raxは42のまま。' },
      { title: 'push rbx', line: 1, pre: { rsp: '0x0FF0' }, regs: { rsp: '0x0FF0' }, mem: { '0x0FF0': '7' }, fly: ['reg:rbx', 'mem:0x0FF0', '7'],
        note: 'rspを8減らして0x0FF0にし、その番地にrbxの値7のコピーを書いた。' },
      { title: 'mov rax, 0', line: 2, regs: { rax: '0' }, note: 'raxを別の計算に使った。42はレジスタから消えたが、スタックの0x0FF8番地に残っている。' },
      { title: 'mov rbx, 0', line: 3, regs: { rbx: '0' }, note: 'rbxも別の計算に使った。movはスタックに触らないので、rspは動かない。' },
      { title: 'pop rbx', line: 4, regs: { rbx: '7', rsp: '0x0FF8' }, fly: ['mem:0x0FF0', 'reg:rbx', '7'],
        note: '先端の0x0FF0番地から7を読んでrbxに入れ、rspを8増やした。0x0FF0番地は未使用に戻ったが、7は消えずに残っている。' },
      { title: 'pop rax', line: 5, regs: { rax: '42', rsp: '0x1000' }, fly: ['mem:0x0FF8', 'reg:rax', '42'],
        note: '先端の0x0FF8番地から42を読んでraxに入れ、rspを8増やした。レジスタもrspも最初の状態に戻った。' },
    ],
  })

  // 3.4 call と ret
  fig('mc-call', {
    code: [{ label: 'main:' }, { a: '0x1000', t: 'mov edi, 1' }, { a: '0x1005', t: 'mov esi, 2' }, { a: '0x100A', t: 'call add' }, { a: '0x100F', t: 'imul eax, eax, 3' },
           { label: 'add:' }, { a: '0x2000', t: 'mov eax, edi' }, { a: '0x2002', t: 'add eax, esi' }, { a: '0x2004', t: 'ret' }],
    cells: ['0x7FE0', '0x7FE8', '0x7FF0'],
    init: { regs: { rip: '0x1000', rsp: '0x7FF0', edi: '—', esi: '—', eax: '—' }, mem: { '0x7FF0': 'mainのデータ' }, note: 'ripは0x1000を指している。これから実行するのはmov edi, 1。' },
    steps: [
      { title: 'mov edi, 1', line: 1, regs: { edi: '1', rip: '0x1005' }, note: '第1引数の1をediに入れた。ripは次の命令の0x1005に進んだ。' },
      { title: 'mov esi, 2', line: 2, regs: { esi: '2', rip: '0x100A' }, note: '第2引数の2をesiに入れた。これで引数の準備ができた。' },
      { title: 'call add', line: 3, pre: { rsp: '0x7FE8' }, regs: { rsp: '0x7FE8', rip: '0x2000' }, mem: { '0x7FE8': '0x100F|戻り先' }, fly: ['code:4', 'mem:0x7FE8', '0x100F'],
        note: 'callの次の命令の番地0x100Fをスタックにpushし、ripをaddの先頭0x2000に書き換えた。' },
      { title: 'mov eax, edi', line: 6, regs: { eax: '1', rip: '0x2002' }, note: 'ここからaddの中。第1引数をeaxにコピーした。' },
      { title: 'add eax, esi', line: 7, regs: { eax: '3', rip: '0x2004' }, note: 'eaxに第2引数を足して3になった。戻り値はeaxに置く約束なので、これで結果の準備ができた。' },
      { title: 'ret', line: 8, regs: { rip: '0x100F', rsp: '0x7FF0' }, fly: ['mem:0x7FE8', 'reg:rip', '0x100F'],
        note: 'スタックの先端から0x100Fをpopし、ripに入れた。実行はmainのcallの次の命令に戻る。' },
      { title: 'imul eax, eax, 3', line: 4, regs: { eax: '9', rip: '0x1012' }, note: 'mainの続き。addの戻り値3がeaxにあるので、3倍して9になった。' },
    ],
  })

  // 3.5 関数の開始処理と終了処理
  fig('mc-frame', {
    code: [{ label: 'foo:' }, { t: 'push rbp' }, { t: 'mov rbp, rsp' }, { t: 'sub rsp, 32' }, { t: 'mov DWORD PTR [rbp-4], 42' },
           { label: '（関数の本体は省略）' }, { t: 'mov rsp, rbp' }, { t: 'pop rbp' }, { t: 'ret' }],
    cells: ['0x7FC0', '0x7FC8', '0x7FD0', '0x7FD8', '0x7FE0', '0x7FE8', '0x7FF0', '0x7FF8'],
    ptrs: ['rsp', 'rbp'],
    init: { regs: { rsp: '0x7FE8', rbp: '0x7FF8' }, mem: { '0x7FE8': 'mainへの戻り先', '0x7FF0': 'mainのローカル変数', '0x7FF8': 'mainの基準' },
      note: 'mainがcall fooを実行した直後。先端にmainへの戻り先があり、rbpはまだmainのフレームの基準を指している。' },
    steps: [
      { title: 'push rbp', line: 1, pre: { rsp: '0x7FE0' }, regs: { rsp: '0x7FE0' }, mem: { '0x7FE0': '0x7FF8|保存したrbp' }, fly: ['reg:rbp', 'mem:0x7FE0', '0x7FF8'],
        note: 'mainが使っていたrbpの値0x7FF8をスタックに退避した。3.3のpushと同じ操作。' },
      { title: 'mov rbp, rsp', line: 2, regs: { rbp: '0x7FE0' }, note: 'rbpを今のrspと同じ番地にした。ここがfooのフレームの基準になり、fooが終わるまで動かない。' },
      { title: 'sub rsp, 32', line: 3, regs: { rsp: '0x7FC0' }, note: 'rspを32減らし、ローカル変数用に4マス（32バイト）を確保した。値は何も書いていない。' },
      { title: 'mov DWORD PTR [rbp-4], 42', line: 4, mem: { '0x7FD8': '42|[rbp-4]' }, note: 'rbpから4引いた番地に42を書いた。rspがこのあと動いても、rbpからの距離は変わらない。' },
      { title: 'mov rsp, rbp', line: 6, regs: { rsp: '0x7FE0' }, note: 'ここから終了処理。rspをrbpの位置に戻した。ローカル変数の4マスがまとめて未使用に戻った。' },
      { title: 'pop rbp', line: 7, regs: { rbp: '0x7FF8', rsp: '0x7FE8' }, fly: ['mem:0x7FE0', 'reg:rbp', '0x7FF8'],
        note: '退避しておいた0x7FF8をrbpに戻した。rbpは再びmainのフレームの基準を指している。' },
      { title: 'ret', line: 8, regs: { rsp: '0x7FF0' }, note: '先端からmainへの戻り先をpopして、mainへ戻った。rspもrbpも、fooを呼ぶ前の値に戻っている。' },
    ],
  })

