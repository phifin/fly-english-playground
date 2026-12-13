// Keep the historical prompts and decisions addressable for old turns.
const changes={
 'zero-have':{3:['My bag has only two books in it. How many pens are in the bag?','0','2','Only books are inside this bag. The question asks about pens in the bag, so the answer is zero.','Trong túi chỉ có sách. Câu hỏi hỏi số bút trong túi, nên đáp án là không có chiếc nào.']},
 'it-scope':{0:['A slide deck won’t open. Test a second deck while changing just one thing.','Can you open a different deck on this laptop?','Can you open a different deck on a different laptop?','Keep the laptop fixed. Changing both the file and the laptop would leave two possible causes.','Giữ nguyên máy tính. Nếu thay cả tệp và máy, bạn sẽ không tách được hai nguyên nhân.']},
 'academic-causality':{0:['Sign-ups rose the week a poster appeared. Which sentence reports only the observation?','Sign-ups rose in the same week the poster went up.','The poster caused the rise in sign-ups.','The events occurred in the same week. We do not know their order or whether one caused the other.','Hai sự kiện xảy ra trong cùng một tuần. Ta chưa biết thứ tự hoặc quan hệ nhân quả.']}
};
export const changedTask=(u,i)=>changes[u.id]?.[i];
export const currentTask=(u,i)=>changedTask(u,i)??u.tasks[i];
export const answerFor=(q,n)=>n===3?q[5]?.[0]:q[n];
export const explanationFor=(q,n)=>n===3?q[5].slice(1):q.slice(3,5);
export function validChoice(q,n){return n===1||n===2||(n===3&&Array.isArray(q[5]));}
