// Preserve catalogue order at every breakpoint. At most four states survive
// per card, one for each possible number of occupied columns in the last row.
export function gridSpans(items, columns) {
  let states = new Map([[0, {cost:0, spans:[]}]]);
  for (const [index,item] of items.entries()) {
    const next = new Map();
    const pair = !!item.pairNext;
    const second = index > 0 && items[index-1].pairNext === item.id;
    const preferred = (columns === 2 ? item.mobileWide : item.layout === 'wide') ? 2 : 1;
    for (const [used,plan] of states) {
      for (const span of pair || second ? [1] : [preferred,3-preferred]) {
        if (used+span+(pair ? 1 : 0)>columns) continue;
        const end=(used+span)%columns;
        // A wide cover also has a square crop. Expand square art only as needed.
        const cost=plan.cost+(span===preferred ? 0 : (span===1 ? 1 : item.panorama ? 1.5 : 2) + 1/(index+1));
        if (!next.has(end) || next.get(end).cost>cost) {
          next.set(end,{cost,spans:[...plan.spans,span]});
        }
      }
    }
    states=next;
  }
  return states.get(0)?.spans || items.map(()=>1);
}

export function catalogueLayout(items) {
  const layouts=[2,3,4].map(count=>gridSpans(items,count));
  return items.map((item,i)=>layouts.map(widths=>widths[i]));
}
