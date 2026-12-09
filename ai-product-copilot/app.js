const form=document.querySelector("#brief-form"),button=document.querySelector("#generate"),results=document.querySelector("#results"),empty=document.querySelector("#empty"),errorBox=document.querySelector("#error"),mode=document.querySelector("#mode");
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function section(title,content){return '<section class="result-section"><h3>'+title+'</h3>'+content+'</section>'}
function list(items){return '<ul>'+((items||[]).map(x=>'<li>'+esc(x)+'</li>').join(""))+'</ul>'}
function render(data){
 const p=data.prd||{},e=data.evaluation||{};
 let html='<button class="copy" id="copy">Copy product plan</button>';
 html+=section("Product summary",'<h3>'+esc(p.title||"Untitled")+'</h3><p>'+esc(p.summary)+'</p><p><b>Problem:</b> '+esc(p.problem_statement)+'</p><p><b>Users:</b> '+esc(p.target_users)+'</p>');
 html+=section("Goals & non-goals",'<b>Goals</b>'+list(p.goals)+'<b>Non-goals</b>'+list(p.non_goals));
 html+=section("User stories",(p.user_stories||[]).map(s=>'<div class="story"><strong>'+esc(s.story)+'</strong><small>'+esc(s.priority)+'</small>'+list(s.acceptance_criteria)+'</div>').join(""));
 html+=section("Requirements",list(p.requirements));
 html+=section("Risks & open questions",'<b>Risks</b>'+list(p.risks)+'<b>Open questions</b>'+list(p.open_questions));
 html+=section("Success metrics",(e.metrics||[]).map(m=>'<div class="story"><strong>'+esc(m.name)+'</strong><p>'+esc(m.definition)+'</p><small>'+esc(m.target)+'</small></div>').join(""));
 html+=section("Evaluation test cases",(e.test_cases||[]).map(t=>'<div class="story"><b>Input:</b><p>'+esc(t.input)+'</p><b>Expected:</b><p>'+esc(t.expected)+'</p></div>').join(""));
 html+=section("Quality rubric",list(e.rubric));
 results.innerHTML=html;results.hidden=false;empty.hidden=true;
 document.querySelector("#copy").onclick=()=>navigator.clipboard.writeText(JSON.stringify(data,null,2));
}
form.addEventListener("submit",async event=>{
 event.preventDefault();errorBox.hidden=true;button.disabled=true;button.textContent="Building your product plan…";
 const data=Object.fromEntries(new FormData(form).entries());
 try{
  const response=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const body=await response.json();if(!response.ok)throw new Error(body.error||"Generation failed");
  render(body);mode.textContent=body.mode==="ai"?"LIVE AI OUTPUT":"DEMO OUTPUT";mode.className="step "+(body.mode==="ai"?"mode-ai":"mode-demo");
 }catch(err){errorBox.textContent=err.message;errorBox.hidden=false}
 finally{button.disabled=false;button.innerHTML='Generate product brief <span>↗</span>'}
});
