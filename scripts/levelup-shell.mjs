// Pick out rules needed by the static markup before React mounts.
// Rules for the controls stay in a cacheable stylesheet loaded before mount.
// Input is flat, minified CSS from esbuild (no nesting except grouping rules).
export function shellStyles(css) {
  function needed(head) {
    return head.split(',').some(s=>
      /\.lu-stage(?:\[.*?\])?(?::empty|::?(?:after|before))?$/.test(s) ||
      /\.(?:lu-section|chapter-title|section-heading|fitted-heading|opening|carousel-controls|benefit-|steps-|lead-|experience-|demo-|mm-ready|page-width)/.test(s) ||
      /#(?:benefits|progetto|demo-|contact-link|page-title|benefit-dots)/.test(s) ||
      /(?:^|\s)(?::root|body|html|#levelup|#lu-[a-z-]+)$/.test(s)
    );
  }
  // Strings, including data URLs and escaped quotes, must remain opaque.
  const tokens=/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[{}]/g;
  const stack=[{head:'',shell:'',controls:'',from:0}];
  for(const token of css.matchAll(tokens)){
    if(token[0]==='{'){
      const head=css.slice(stack.at(-1).from,token.index);
      stack.push({head,shell:'',controls:'',start:token.index+1,from:token.index+1});
    }else if(token[0]==='}'){
      const rule=stack.pop(),parent=stack.at(-1);
      const group=/^@(media|supports|container|layer)\b/.test(rule.head);
      // Keyframes, fonts and other at-rules are kept whole. The only
      // animation belonging to empty stages also needs its keyframes early.
      if(group){
        for(const target of ['shell','controls']){
          if(rule[target])parent[target]+=rule.head+'{'+rule[target]+'}';
        }
      } else if(!parent.head.startsWith('@keyframes')&&!parent.head.startsWith('@-webkit-keyframes')){
        const early=rule.head.endsWith(' lu-wait')||(!rule.head.startsWith('@')&&needed(rule.head));
        parent[early?'shell':'controls']+=rule.head+'{'+css.slice(rule.start,token.index+1);
      }
      parent.from=token.index+1;
    }
  }
  if(stack.length!==1)throw Error('Unbalanced LevelUp CSS');
  return stack[0];
}
