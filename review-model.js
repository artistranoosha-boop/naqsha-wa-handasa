/* Read-only presentation of authentic assessment evidence. */
(()=>{
 function text(value,fallback=''){return typeof value==='string'?value:fallback}
 function project(items,index=0){if(!Array.isArray(items)||!items.length)return null;index=Math.max(0,Math.min(items.length-1,Number.isInteger(index)?index:0));const source=items[index],history=(Array.isArray(source.history)?source.history:[]).map(h=>({answer:text(h.answer,'لا توجد إجابة مسجّلة'),correct:typeof h.correct==='boolean'?h.correct:null,visual:text(h.visual),systemAccepted:h.systemAccepted===true})),first=history[0]||{answer:text(source.last,'لا توجد إجابة مسجّلة'),correct:source.last&&source.last===source.correct?true:null,visual:''};return {index,total:items.length,prompt:text(source.prompt),correct:text(source.correct),explanation:text(source.explanation),questionVisual:text(source.questionVisual),first,history,multiple:history.length>1,note:text(source.note),route:text(source.route),firstLabel:history.length>1?'إجابتك الأولى':'إجابتك',status:first.systemAccepted?'corrected':first.correct===true?'correct':first.correct===false?'review':'saved'}}
 window.MadarReviewModel={project};
})();
