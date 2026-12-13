export function normalizeSearch(value) {
  return String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function oneEdit(a,b) {
  if (Math.abs(a.length-b.length)>1) return false;
  if (a===b) return true;
  if (a.length===b.length) {
    const differences=[]; for(let i=0;i<a.length;i++) if(a[i]!==b[i]) differences.push(i);
    return differences.length===1 || (differences.length===2 && differences[1]===differences[0]+1 && a[differences[0]]===b[differences[1]] && a[differences[1]]===b[differences[0]]);
  }
  if(a.length>b.length) [a,b]=[b,a];
  let i=0,j=0,edits=0;while(i<a.length && j<b.length){if(a[i]===b[j]){i++;j++;}else{edits++;j++;if(edits>1)return false;}}return true;
}
export function searchCatalogue(products, query) {
  const normalized=normalizeSearch(query);
  if(!normalized) return [...products];
  const terms=normalized.split(' ');
  return products.map((product,index)=>{
    const name=normalizeSearch(product.name), brand=normalizeSearch(product.brand), category=normalizeSearch(product.category);
    const primary=[name,brand,category].join(' '), tokens=primary.split(' '), details=normalizeSearch([product.description,product.packSize,product.size].filter(Boolean).join(' '));
    let score=name===normalized?50:name.startsWith(normalized)?25:0;
    for(const term of terms){
      if(tokens.includes(term)) score+=12;
      else if(primary.includes(term)) score+=8;
      else if(details.includes(term)) score+=3;
      else if(term.length>=4 && tokens.some(token=>token.length>=4 && oneEdit(term,token))) score+=1;
      else return null;
    }
    return {product,index,score};
  }).filter(Boolean).sort((a,b)=>b.score-a.score || a.index-b.index).map(x=>x.product);
}
