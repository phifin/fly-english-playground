// Exact excerpts in the published reader editions. A new edition needs its own references.
const sources = {
  'red-box-v1':[[1,'A little black nose comes out of a hole.'],[2,'Mai puts a soft scarf in the box. The cat sits on it.']],
  'last-bus-v1':[[0,'The lights at the market were off, and the number seven bus had already gone.'],[2,'Our last stop is the school on River Street. You can come with us today.']],
  'borrowed-window-v1':[[1,'Inside was a drawing of a blue cup, a book and three small pots. The note said, “My window this morning. May I borrow yours tomorrow?”'],[2,'The old view showed where a person was. The parcels showed what they had noticed.']],
  'quiet-map-v1':[[0,'At the corner of Mill Street it recorded a lower number than at the riverside market. She marked Mill Street green.'],[2,'The second edition kept the measurements but added small notes beside them: a gate that bangs, a bench away from the crowd, an exit opposite the bakery.']],
  'tideline-v1':[[1,'The carpenter pointed out that the cupboard itself had been moved. His explanation could account for a continuous line too.'],[2,'It did not settle the question: a coat blocked the relevant corner. But it showed where the counter had stood.']],
  'weight-of-a-minute-v1':[[0,'A reduction in uncertainty for some travellers had become a gift of time to everybody.'],[2,'For those who previously had to guess which dial the stationmaster trusted, one source of doubt would disappear. For the woman with the book, the bench would remain available.']],
};
// Where an explanation compares two events, include both ends of the
// comparison. Printed page numbers are used here to simplify source review.
const relatedPages = {
  'picture-0001-v1': {1:[8]},
  'picture-0004-v1': {0:[5]},
  'picture-0027-v1': {0:[10]},
  'picture-0067-v1': {1:[7]},
  'picture-0156-v1': {1:[4]},
  'picture-0231-v1': {0:[4]},
  'picture-0234-v1': {1:[7]},
  'picture-0291-v1': {0:[8]},
  'picture-0337-v1': {0:[7]},
  'picture-0342-v1': {1:[3,10]},
};
function illustratedPage(book,page){
  const source=book.pages[page];
  return source?{page,source,excerpt:source.paragraphs[0].replace(/\[\[([^\]]+)\]\]/g,'$1')}:null;
}
export function readerEvidence(book,index){
  // Illustrated pages pair a single paragraph with one recording.
  if(book.code){
    const primary=illustratedPage(book,book.checks[index]?.page);
    if(!primary)return null;
    const related=relatedPages[book.id]?.[index]??[];
    return {...primary,related:related.map(number=>illustratedPage(book,number-1))};
  }
  const reference=sources[book.id]?.[index];if(!reference)return null;
  const [page,excerpt]=reference,source=book.pages[page];
  return source?.paragraphs.some(p=>p.replace(/\[\[([^\]]+)\]\]/g,'$1').includes(excerpt))?{page,excerpt,source}:null;
}
