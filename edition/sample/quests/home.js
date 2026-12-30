// A choice settles the kittens. A separate conversation closes the journal.
// Old saves may have an ending but have never recorded the return to Xiaoman.
const Homecoming = {
  target(s) {
    if (!s.ending || s.reported) return null;
    if (s.place === 'town') return 'girl';
    if (s.place === 'suite') return 'corridor';
    return zones[s.place]?.spots.find(row => row[7] === 'town')?.[0] ?? null;
  },
  report(s) {
    if (!s.ending || s.reported) return [];
    return s.ending === 'roof' ? [
      '小滿|長風哥，低一低頭。還有一滴……好了。',
      '小滿踮著腳，拿袖口拭去了長風耳後的水珠。',
      '長風|怎麼，還有哪兒漏雨？',
      '小滿|窯頂好得很。方才我去摸了摸，三個小肚皮，都是暖的。',
      '小滿|倒是你，快來烤烤火。我替你看著糯米，別又叫牠把魚藏進你被窩裡。'
    ] : [
      '小滿|噓，輕些。最小的那隻才睡著。',
      '長風|你爹肯讓牠們住下了？',
      '小滿|他說就一宿。我問，明兒呢？他不理我。',
      '小滿往爐邊一指。陸鐵匠正拿銼子，一下一下地磨著四截短木頭。',
      '小滿|瞧，他嫌地上涼，給魚筐安腳呢。你說，一宿用得著這麼費事麼？'
    ];
  }
};
