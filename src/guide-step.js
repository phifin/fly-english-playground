/** Guidance follows observable interaction state, never correctness or answer keys. */
export function guideStep({topic,kids=false,answer,activity,stage,feedback,moved=false,workshopSelected,little,memory}={}){
 const step=(id,selector,en,vi)=>({id,selector,copy:[en,vi]});
 const submit=()=>step('check','.activity-actions [data-action="submit"]',
  kids?'Choose **Try it** when you’re ready.':'You can still change your answer. Select **Check answer** when ready.',
  kids?'Con chọn xong chưa? Bấm **Thử nào** để xem kết quả nhé!':'Bạn vẫn có thể sửa câu trả lời. Khi đã sẵn sàng, bấm **Kiểm tra**.');
 if(feedback)return feedback.correct===false?step('retry','.feedback [data-action="retry"]','Read the explanation, then select **Try again**.','Đọc lời giải để tìm chỗ mình nhầm, rồi bấm **Trả lời lại**.'):step('continue','.feedback [data-action="next"]','Your response is saved. Continue to the next step.','Đã lưu câu trả lời. Bấm nút đang sáng để tiếp tục.');
 if(stage==='clue')return step('open','[data-action="ready"]','Read or listen to the clue, then choose **Let’s try**.','Đọc hoặc nghe manh mối rồi bấm **Cùng thử nhé**.');
 if(topic==='choice')return answer?submit():step('choose','.choice-grid','Read the question and pick one answer. You can change it before checking.','Đọc câu hỏi rồi chọn một đáp án. Bạn có thể đổi ý trước khi kiểm tra.');
 if(topic==='gap')return String(answer??'').trim()?submit():step('type','[data-answer="gap"]','Type a word in this space.','Gõ phần còn thiếu vào ô này.');
 if(topic==='match'){
  const index=activity.pairs.findIndex(pair=>!answer?.[pair.id]);
  return index<0?submit():step('pair-'+index,`.match-row:nth-child(${index+1}) select`,'Choose a partner for this line. Then continue to the next line.','Đọc phần cho sẵn ở dòng này. Mở danh sách và chọn phần ghép với nó.');
 }
 if(topic==='order')return moved?submit():step('move','.order-workspace button:not(:disabled)','Move a piece with an arrow. Keep arranging until you’re ready to check.','Bấm ↑ để đưa một cụm từ lên trên hoặc ↓ để chuyển xuống dưới. Xếp các cụm từ thành câu.');
 if(topic==='writing'){
  if(!answer?.text?.trim())return step('write','[data-answer="writing"]','Write a short response in your own words.','Viết một câu trả lời ngắn bằng tiếng Anh. Hãy dùng cách diễn đạt của bạn.');
  return (answer.checks?.length??0)<activity.rubric.length?step('review','.rubric input:not(:checked)','Read each point and check your own writing.','Đọc từng yêu cầu, đối chiếu với bài viết rồi đánh dấu mục đã kiểm tra.'):submit();
 }
 if(topic==='workshop')return workshopSelected?step('place','.workshop-scene','Choose a **+** to place your toy. Pick it again to move it.','Chạm vào **dấu +** để đặt đồ chơi. Muốn chuyển chỗ, chọn món đó lần nữa.'):step('pick','.workshop-tray','Pick one of these six toys. Then choose a place on the map.','Chọn một món đồ trong khay, rồi chọn chỗ đặt trên bản đồ.');
 if(topic==='memory')return memory?.open?.length===1?step('second-card','.memory-board','Now turn over another card. Look for the same picture.','Lật thêm một thẻ xem có giống hình vừa rồi không nhé!'):step('first-card','.memory-board button:not(:disabled)','Turn over one card to see its picture.','Chạm vào một thẻ để lật xem hình bên dưới.');
 if(topic==='picture-match')return step('compare','.little-round','Look at the sample, then tap its twin. You can try another picture if you like.','Nhìn tranh mẫu rồi tìm hình giống hệt ở bên dưới nhé!');
 if(topic==='picture-find')return little?.heard?step('picture','.little-choices','Now choose the picture for the word you heard.','Con vừa nghe từ gì? Chạm vào hình tương ứng nhé!'):step('listen','.little-hear','Tap the **speaker**. Listen for the word.','Chạm vào **hình chiếc loa** để nghe tên đồ vật nhé!');
 if(topic==='picture-explore'&&little?.heard)return step('next-picture','[data-action="little-next"]','Say the word together, then see the next picture.','Cùng đọc tên hình rồi xem tranh tiếp theo nhé!');
 return null;
}
