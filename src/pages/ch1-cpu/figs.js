  // 1.2 命令実行の基本
  fig('mc-fde', {
    code: [{ a: '0x1000', t: 'mov eax, 10' }, { a: '0x1005', t: 'mov ebx, 20' }, { a: '0x100A', t: 'add eax, ebx' }],
    init: { regs: { rip: '0x1000', eax: '不定', ebx: '不定' }, note: 'ripは0x1000を指している。eaxとebxには、前に使われた値が残っているだけで、中身は決まっていない。' },
    steps: [
      { title: 'mov eax, 10', line: 0, regs: { eax: '10', rip: '0x1005' }, note: 'eaxに10を入れた。ripは次の命令の番地0x1005に進んだ。' },
      { title: 'mov ebx, 20', line: 1, regs: { ebx: '20', rip: '0x100A' }, note: 'ebxに20を入れた。' },
      { title: 'add eax, ebx', line: 2, regs: { eax: '30', rip: '0x100C' }, note: 'eaxにebxを足し、結果の30を左側のeaxに入れた。ebxは20のまま変わらない。' },
    ],
  })

  // 1.4 ループは前の番地へのジャンプ
  fig('mc-loop', {
    code: [{ a: '0x1000', t: 'mov eax, 0' }, { a: '0x1005', t: 'add eax, 1' }, { a: '0x1008', t: 'cmp eax, 2' }, { a: '0x100B', t: 'jl 0x1005' }, { a: '0x100D', t: 'ret' }],
    init: { regs: { rip: '0x1000', eax: '不定' }, note: 'ripは0x1000を指している。' },
    steps: [
      { title: 'mov eax, 0', line: 0, regs: { eax: '0', rip: '0x1005' }, note: 'eaxを0にした。' },
      { title: 'add eax, 1', line: 1, regs: { eax: '1', rip: '0x1008' }, note: 'eaxに1を足して1になった。' },
      { title: 'cmp eax, 2', line: 2, regs: { rip: '0x100B' }, note: 'eaxの1と2を比べた。1のほうが小さい、という結果がCPUの中に記録された。eaxは変わらない。' },
      { title: 'jl 0x1005', line: 3, regs: { rip: '0x1005' }, note: '直前の比較で左側が小さかったので、ripを0x1005に書き換えた。次の命令ではなく、前の命令に戻る。' },
      { title: 'add eax, 1', line: 1, regs: { eax: '2', rip: '0x1008' }, note: '2周目。eaxに1を足して2になった。' },
      { title: 'cmp eax, 2', line: 2, regs: { rip: '0x100B' }, note: 'eaxの2と2を比べた。今度は小さくない。' },
      { title: 'jl 0x1005', line: 3, regs: { rip: '0x100D' }, note: '条件が成り立たないので飛ばない。ripは普通に次の命令の番地0x100Dへ進み、ループを抜けた。' },
    ],
  })
