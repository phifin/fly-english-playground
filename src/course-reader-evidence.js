// Exact excerpts in the published reader editions. A new edition needs its own references.
const sources = {
  'red-box-v1':[[1,'A little black nose comes out of a hole.'],[2,'Mai puts a soft scarf in the box. The cat sits on it.']],
  'last-bus-v1':[[0,'The lights at the market were off, and the number seven bus had already gone.'],[2,'Our last stop is the school on River Street. You can come with us today.']],
  'borrowed-window-v1':[[1,'Inside was a drawing of a blue cup, a book and three small pots. The note said, “My window this morning. May I borrow yours tomorrow?”'],[2,'The old view showed where a person was. The parcels showed what they had noticed.']],
  'quiet-map-v1':[[0,'At the corner of Mill Street it recorded a lower number than at the riverside market. She marked Mill Street green.'],[2,'The second edition kept the measurements but added small notes beside them: a gate that bangs, a bench away from the crowd, an exit opposite the bakery.']],
  'tideline-v1':[[1,'The carpenter pointed out that the cupboard itself had been moved. His explanation could account for a continuous line too.'],[2,'It did not settle the question: a coat blocked the relevant corner. But it showed where the counter had stood.']],
  'weight-of-a-minute-v1':[[0,'A reduction in uncertainty for some travellers had become a gift of time to everybody.'],[2,'For those who previously had to guess which dial the stationmaster trusted, one source of doubt would disappear. For the woman with the book, the bench would remain available.']],
};
export function readerEvidence(book,index){
  const reference=sources[book.id]?.[index];if(!reference)return null;
  const [page,excerpt]=reference,source=book.pages[page];
  return source?.paragraphs.some(p=>p.replace(/\[\[([^\]]+)\]\]/g,'$1').includes(excerpt))?{page,excerpt,source}:null;
}
