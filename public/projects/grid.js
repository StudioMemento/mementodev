const square = {cols:1,rows:1}, wide = {cols:2,rows:1}, tall = {cols:1,rows:2};

// Occupancy of the current row and the row immediately below it. Always
// place the next project in the first free cell, matching CSS Grid and DOM
// order. Only keep the best plan for each remaining footprint.
export function gridSpans(items, columns) {
  const full=(1<<columns)-1;
  let states=new Map([[0,{cost:0,spans:[]}]]);
  for (const [index,item] of items.entries()) {
    const next=new Map();
    const pair=item.pairNext && items[index+1]?.id===item.pairNext;
    const second=items[index-1]?.pairNext===item.id;
    const preferred=item.layout==='tall' ? tall :
      (columns===2 ? item.mobileWide : item.layout==='wide') ? wide : square;
    const choices=pair || second ? [square] : preferred===tall ? [tall,square] : [square,wide];
    for (const [used,plan] of states) {
      const first=(used+1)&~used;
      const adjacent=!!((first<<1)&full&~used);
      if (pair && !adjacent) continue;
      for (const shape of choices) {
        if (shape===wide && !adjacent) continue;
        const below=first<<columns;
        if (shape===tall && used&below) continue;
        let end=used|first|(shape===wide ? first<<1 : shape===tall ? below : 0);
        while ((end&full)===full) end>>=columns;
        // Prefer authored crops, especially portraits. Break ties in favour
        // of retaining the compositions closest to the top of the catalogue.
        const loss=preferred===tall ? 3 : shape===square ? 1 : item.cover?.wide || item.panorama ? 1.5 : 5;
        const cost=plan.cost+(shape===preferred ? 0 : loss+1/(index+1));
        if (!next.has(end) || next.get(end).cost>cost) {
          next.set(end,{cost,spans:[...plan.spans,shape]});
        }
      }
    }
    states=next;
  }
  return states.get(0)?.spans || items.map(()=>square);
}

export function catalogueLayout(items) {
  const layouts=[2,3,4].map(count=>gridSpans(items,count));
  return items.map((item,i)=>layouts.map(shapes=>shapes[i]));
}

export function tileStyle(spans) {
  return spans.map(({cols,rows},i)=>'--s'+(i+2)+':'+cols+';--r'+(i+2)+':'+rows).join(';');
}
