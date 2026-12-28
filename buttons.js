// Shared action feedback: explicit outcomes only; never delay the work.
const actionTimers=new WeakMap();
function actionFeedback(id,label,failed=false){const b=typeof id==='string'?$(id):id;if(!b)return;let old=actionTimers.get(b);if(old)clearTimeout(old);b.dataset.actionState=failed?'error':'done';b.dataset.actionLabel=(failed?'! ':'✓ ')+label;let timer=setTimeout(()=>{delete b.dataset.actionState;delete b.dataset.actionLabel;actionTimers.delete(b)},1500);actionTimers.set(b,timer);}
function actionDone(id,label='完了'){actionFeedback(id,label)}
function actionFail(id){actionFeedback(id,'失敗',true)}
function actionResult(id,ok,label){if(ok)actionDone(id,label);else actionFail(id)}
const actionIds=['menuSave','menuReset','masterSave','masterReset','masterImport','masterExport','qualityFileButton','qualityExport','qualityImport','virtualSimRun','btRun','btApply','btJson','btCsv','btCopy','btDeleteTemplate','btClearTemplate','refresh','refreshHistorical','refreshJP','refreshJPDaily','connect','saveConnection','forget','snapshotCreate','snapshotRestore','reset','csvRun','backupRun','backupRestore','csvCopy'];
for(const id of actionIds){const b=$(id);if(b)b.classList.add('actionButton')}
for(const id of ['btRun','virtualSimRun','masterSave','menuSave','btApply','qualityFileButton','refresh','refreshHistorical','refreshJP','refreshJPDaily','connect','saveConnection'])$(id)?.classList.add('actionPrimary');
// Preserve existing guards and disabled state; clear stale feedback on a new permitted click.
document.addEventListener('click',e=>{const b=e.target.closest('button.actionButton');if(!b||b.disabled)return;clearTimeout(actionTimers.get(b));delete b.dataset.actionState;delete b.dataset.actionLabel;},true);
